import crypto from 'node:crypto';
import { and, asc, eq, inArray, ne, sql } from 'drizzle-orm';
import type {
  PlayerShape,
  PointerInfo,
  PublicCharacterSummary,
  PublicParticipant,
  PublicRoom,
  SceneInfo,
  SpotlightMode,
  TokenCell,
  TokenInfo,
} from '../src/shared/types';
import { gridGeometry } from '../src/shared/grid';
import { GM_TOKEN_COLORS, gmTokenShape, isPlayerShape } from '../src/shared/shapes';
import { DAGGERHEART_ADVERSARIES } from '../src/shared/adversaries/data';
import { findAdversaryById } from '../src/shared/adversaries/helpers';
import type { DaggerheartAdversary } from '../src/shared/adversaries/types';
import { db, type Transaction } from './db/client';
import {
  campaignCharacters,
  campaignTokens,
  campaigns,
  roomParticipants,
  roomScenes,
  roomTokens,
  rooms,
} from './db/schema';
import { CharacterServiceError } from './characters';

export interface ServerParticipant {
  id: string;
  tokenHash: string;
  name: string;
  color: string;
  shape: PlayerShape;
  socketId: string | null;
  joinedAt: number;
  character: PublicCharacterSummary | null;
}

export interface RoomScene extends SceneInfo {
  id: string;
  position: number;
  tokens: TokenInfo[];
}

export interface Room {
  id: string;
  campaignId: string | null;
  title: string;
  pin: string;
  scenes: RoomScene[];
  activeSceneIndex: number;
  gridVisible: boolean;
  spotlight: SpotlightMode;
  combat: boolean;
  rest: boolean;
  /** Shared GM Fear pool (0–12), stored at campaign level when linked. */
  fear: number;
  participants: Map<string, ServerParticipant>;
  pointers: Map<string, PointerInfo>;
  gmSocketId: string | null;
  createdAt: number;
  ended: boolean;
}

export interface RoomSceneInput extends SceneInfo {
  tokens?: Array<TokenInfo & { campaignTokenId?: string | null }>;
}

export interface TokenActor {
  role: 'gm' | 'player';
  participantId: string;
}

const MAX_PARTICIPANTS = 16;
const RESERVED_COLORS = new Set(['#cfd6df', '#ffffff']);

let activeRoom: Room | null = null;

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
}

function randomPin(): string {
  return crypto.randomInt(0, 1_000_000).toString().padStart(6, '0');
}

function activeScene(room: Room): RoomScene {
  const scene = room.scenes[room.activeSceneIndex];
  if (!scene) throw new Error('This session has no active scene.');
  return scene;
}

function canControlToken(room: Room, actor: TokenActor, token: TokenInfo): boolean {
  if (actor.role === 'gm') return true;
  if (room.spotlight !== 'players') return false;
  return token.kind === 'player' && token.ownerId === actor.participantId;
}

function tokenControlError(
  room: Room,
  actor: TokenActor,
  action: 'move' | 'remove',
): string {
  if (actor.role === 'player' && room.spotlight === 'gm') {
    return action === 'move'
      ? 'The GM has the spotlight. You cannot move your token right now.'
      : 'The GM has the spotlight. You cannot remove your token right now.';
  }
  return action === 'move'
    ? 'You cannot move that token.'
    : 'You cannot remove that token.';
}

function isUniqueViolation(error: unknown): boolean {
  let current: unknown = error;

  for (let depth = 0; depth < 4; depth += 1) {
    if (typeof current !== 'object' || current === null) return false;

    if (
      'code' in current &&
      (current as { code?: unknown }).code === '23505'
    ) {
      return true;
    }

    current = 'cause' in current
      ? (current as { cause?: unknown }).cause
      : undefined;
  }

  return false;
}

function mapRoomToken(row: typeof roomTokens.$inferSelect): TokenInfo {
  return {
    id: row.id,
    kind: row.kind,
    label: row.label,
    color: row.color,
    shape: row.shape,
    ownerId: row.ownerParticipantId,
    cell:
      row.cellCol === null || row.cellRow === null
        ? null
        : { col: row.cellCol, row: row.cellRow },
    hidden: row.hidden,
    adversaryId: row.adversaryId ?? null,
    adversaryHpCurrent: row.adversaryHpCurrent ?? null,
    adversaryStressCurrent: row.adversaryStressCurrent ?? null,
  };
}

function resolveAdversary(rawId: unknown): DaggerheartAdversary | null {
  if (rawId === undefined || rawId === null || rawId === '') return null;
  if (typeof rawId !== 'string') {
    throw new Error('Invalid adversary assignment.');
  }
  const adversary = findAdversaryById(DAGGERHEART_ADVERSARIES, rawId.trim());
  if (!adversary) throw new Error('Unknown SRD adversary.');
  return adversary;
}

type ParticipantCharacterRow = {
  id: string;
  name: string;
  classId: string;
  subclassId: string;
  ancestryId: string;
  communityId: string;
  imageUrl: string | null;
  source: PublicCharacterSummary['source'];
};

function mapParticipant(
  row: typeof roomParticipants.$inferSelect,
  character: ParticipantCharacterRow | null,
): ServerParticipant {
  return {
    id: row.id,
    tokenHash: row.tokenHash,
    name: row.name,
    color: row.color,
    shape: row.shape,
    socketId: null,
    joinedAt: row.joinedAt.getTime(),
    character: character ? { ...character } : null,
  };
}

function mapCharacterSummary(
  row: typeof campaignCharacters.$inferSelect,
): PublicCharacterSummary {
  return {
    id: row.id,
    name: row.name,
    classId: row.classId,
    subclassId: row.subclassId,
    ancestryId: row.ancestryId,
    communityId: row.communityId,
    imageUrl: row.imageUrl,
    source: row.source,
  };
}

async function lockRoom(tx: Transaction, roomId: string): Promise<void> {
  const [row] = await tx
    .select({ id: rooms.id })
    .from(rooms)
    .where(and(eq(rooms.id, roomId), eq(rooms.status, 'active')))
    .for('update');

  if (!row) throw new Error('Session not found or already ended.');
}

async function nextTokenPosition(
  tx: Transaction,
  sceneId: string,
): Promise<number> {
  const [row] = await tx
    .select({
      max: sql<number>`coalesce(max(${roomTokens.position}), -1)::int`,
    })
    .from(roomTokens)
    .where(eq(roomTokens.sceneId, sceneId));

  return Number(row?.max ?? -1) + 1;
}

async function loadRoomAggregate(
  row: typeof rooms.$inferSelect,
): Promise<Room> {
  const sceneRows = await db
    .select()
    .from(roomScenes)
    .where(eq(roomScenes.roomId, row.id))
    .orderBy(asc(roomScenes.position));

  const sceneIds = sceneRows.map((scene) => scene.id);
  const tokenRows =
    sceneIds.length > 0
      ? await db
          .select()
          .from(roomTokens)
          .where(inArray(roomTokens.sceneId, sceneIds))
          .orderBy(asc(roomTokens.position))
      : [];

  const participantRows = await db
    .select({
      participant: roomParticipants,
      character: {
        id: campaignCharacters.id,
        name: campaignCharacters.name,
        classId: campaignCharacters.classId,
        subclassId: campaignCharacters.subclassId,
        ancestryId: campaignCharacters.ancestryId,
        communityId: campaignCharacters.communityId,
        imageUrl: campaignCharacters.imageUrl,
        source: campaignCharacters.source,
      },
    })
    .from(roomParticipants)
    .leftJoin(
      campaignCharacters,
      eq(roomParticipants.characterId, campaignCharacters.id),
    )
    .where(eq(roomParticipants.roomId, row.id))
    .orderBy(asc(roomParticipants.joinedAt));

  const tokensByScene = new Map<string, TokenInfo[]>();
  for (const token of tokenRows) {
    const list = tokensByScene.get(token.sceneId) ?? [];
    list.push(mapRoomToken(token));
    tokensByScene.set(token.sceneId, list);
  }

  const scenes = sceneRows.map((scene) => ({
    id: scene.id,
    position: scene.position,
    title: scene.title,
    background: scene.background,
    grid: scene.grid,
    tokens: tokensByScene.get(scene.id) ?? [],
  }));

  let fear = 0;
  if (row.campaignId) {
    const [campaignRow] = await db
      .select({ fear: campaigns.fear })
      .from(campaigns)
      .where(eq(campaigns.id, row.campaignId))
      .limit(1);
    fear = campaignRow?.fear ?? 0;
  }

  const participants = new Map<string, ServerParticipant>();
  for (const { participant, character } of participantRows) {
    participants.set(
      participant.id,
      mapParticipant(participant, character),
    );
  }

  return {
    id: row.id,
    campaignId: row.campaignId,
    title: row.title,
    pin: row.pin,
    scenes,
    activeSceneIndex:
      scenes.length === 0
        ? 0
        : Math.min(Math.max(0, row.activeSceneIndex), scenes.length - 1),
    gridVisible: row.gridVisible,
    spotlight: row.spotlight,
    combat: row.combat,
    rest: row.rest,
    fear,
    participants,
    pointers: new Map(),
    gmSocketId: null,
    createdAt: row.createdAt.getTime(),
    ended: row.status === 'ended',
  };
}

export async function hydrateActiveRoom(): Promise<void> {
  const [row] = await db
    .select()
    .from(rooms)
    .where(eq(rooms.status, 'active'))
    .limit(1);

  activeRoom = row ? await loadRoomAggregate(row) : null;
}

export function getActiveRoom(): Room | null {
  return activeRoom;
}

export async function createRoom(input: {
  title: string;
  scenes: RoomSceneInput[];
  campaignId?: string | null;
}): Promise<Room> {
  if (input.scenes.length === 0) {
    throw new Error('A room needs at least one scene.');
  }

  const previous = activeRoom;
  const roomId = crypto.randomUUID();
  const pin = randomPin();
  const now = new Date();

  const sceneRows = input.scenes.map((scene, index) => ({
    id: crypto.randomUUID(),
    roomId,
    position: index,
    title: scene.title,
    background: scene.background,
    grid: scene.grid ? { ...scene.grid } : null,
  }));

  const tokenRows = input.scenes.flatMap((scene, sceneIndex) =>
    (scene.tokens ?? []).map((token, index) => ({
      id: crypto.randomUUID(),
      sceneId: sceneRows[sceneIndex]!.id,
      position: index,
      kind: token.kind,
      label: token.label,
      color: token.color,
      shape: token.shape,
      ownerParticipantId: null,
      cellCol: token.cell?.col ?? null,
      cellRow: token.cell?.row ?? null,
      hidden: token.hidden,
      campaignTokenId: token.campaignTokenId ?? null,
      adversaryId: token.adversaryId ?? null,
      adversaryHpCurrent: token.adversaryId
        ? token.adversaryHpCurrent ?? null
        : null,
      adversaryStressCurrent: token.adversaryId
        ? token.adversaryStressCurrent ?? null
        : null,
    })),
  );

  await db.transaction(async (tx) => {
    await tx
      .update(rooms)
      .set({ status: 'ended', endedAt: now })
      .where(eq(rooms.status, 'active'));

    await tx.insert(rooms).values({
      id: roomId,
      campaignId: input.campaignId ?? null,
      title: input.title,
      pin,
      status: 'active',
      activeSceneIndex: 0,
      gridVisible: false,
      spotlight: 'players',
      combat: false,
      rest: false,
      createdAt: now,
      endedAt: null,
    });

    if (sceneRows.length > 0) {
      await tx.insert(roomScenes).values(sceneRows);
    }
    if (tokenRows.length > 0) {
      await tx.insert(roomTokens).values(tokenRows);
    }
  });

  if (previous) previous.ended = true;
  await hydrateActiveRoom();

  if (!activeRoom || activeRoom.id !== roomId) {
    throw new Error('Session could not be loaded after launch.');
  }
  return activeRoom;
}

async function switchScene(room: Room, index: number): Promise<void> {
  if (!Number.isInteger(index) || index < 0 || index >= room.scenes.length) {
    throw new Error('Invalid scene index.');
  }

  const scene = room.scenes[index];
  if (!scene) throw new Error('Invalid scene index.');

  const inserted: TokenInfo[] = [];

  await db.transaction(async (tx) => {
    await lockRoom(tx, room.id);
    await tx
      .update(rooms)
      .set({ activeSceneIndex: index })
      .where(eq(rooms.id, room.id));

    const existingRows = await tx
      .select({ ownerId: roomTokens.ownerParticipantId })
      .from(roomTokens)
      .where(
        and(
          eq(roomTokens.sceneId, scene.id),
          eq(roomTokens.kind, 'player'),
        ),
      );

    const existingOwners = new Set(
      existingRows
        .map((row) => row.ownerId)
        .filter((ownerId): ownerId is string => Boolean(ownerId)),
    );

    let position = await nextTokenPosition(tx, scene.id);
    const rows: Array<typeof roomTokens.$inferInsert> = [];

    for (const participant of room.participants.values()) {
      if (existingOwners.has(participant.id)) continue;

      const token: TokenInfo = {
        id: crypto.randomUUID(),
        kind: 'player',
        label: participant.character?.name ?? participant.name,
        color: participant.color,
        shape: participant.shape,
        ownerId: participant.id,
        cell: null,
        hidden: false,
      };

      inserted.push(token);
      rows.push({
        id: token.id,
        sceneId: scene.id,
        position: position++,
        kind: 'player',
        label: token.label,
        color: token.color,
        shape: token.shape,
        ownerParticipantId: participant.id,
        cellCol: null,
        cellRow: null,
        hidden: false,
      });
    }

    if (rows.length > 0) {
      await tx.insert(roomTokens).values(rows);
    }
  });

  room.activeSceneIndex = index;
  scene.tokens.push(...inserted);
}

export async function changeRoomScene(
  room: Room,
  direction: 'prev' | 'next',
): Promise<void> {
  const next =
    direction === 'next' ? room.activeSceneIndex + 1 : room.activeSceneIndex - 1;
  const index = Math.min(room.scenes.length - 1, Math.max(0, next));
  await switchScene(room, index);
}

export async function setRoomScene(room: Room, index: number): Promise<void> {
  await switchScene(room, index);
}

export async function endRoom(id: string): Promise<Room | null> {
  const ended = await db
    .update(rooms)
    .set({ status: 'ended', endedAt: new Date() })
    .where(and(eq(rooms.id, id), eq(rooms.status, 'active')))
    .returning({ id: rooms.id });

  if (ended.length === 0) return null;

  const room = activeRoom && activeRoom.id === id ? activeRoom : null;
  if (room) {
    room.ended = true;
    activeRoom = null;
  }
  return room;
}

export async function addParticipant(
  room: Room,
  name: string,
  color: string,
  shape: unknown,
): Promise<{ participant: ServerParticipant; token: string }> {
  const cleanName = name.trim().slice(0, 24);
  if (!cleanName) throw new Error('Display name is required.');
  if (!/^#[0-9a-f]{6}$/i.test(color)) throw new Error('Invalid marker color.');
  const normalizedColor = color.toLowerCase();
  if (RESERVED_COLORS.has(normalizedColor)) {
    throw new Error('That color is reserved for the GM.');
  }
  if (!isPlayerShape(shape)) throw new Error('Choose a valid token shape.');
  if (room.participants.size >= MAX_PARTICIPANTS) {
    throw new Error('This session is full.');
  }

  for (const existing of room.participants.values()) {
    if (existing.color.toLowerCase() === normalizedColor) {
      throw new Error('That color is already in use. Choose another.');
    }
    if (existing.shape === shape) {
      throw new Error('That token shape is already in use. Choose another.');
    }
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const participant: ServerParticipant = {
    id: crypto.randomUUID(),
    tokenHash: hashToken(rawToken),
    name: cleanName,
    color: normalizedColor,
    shape,
    socketId: null,
    joinedAt: Date.now(),
    character: null,
  };

  const scene = activeScene(room);
  const playerToken: TokenInfo = {
    id: crypto.randomUUID(),
    kind: 'player',
    label: participant.name,
    color: participant.color,
    shape: participant.shape,
    ownerId: participant.id,
    cell: null,
    hidden: false,
  };

  // Reserve the marker in memory before awaiting the insert so two concurrent
  // joins cannot claim the same color or shape.
  room.participants.set(participant.id, participant);

  try {
    await db.transaction(async (tx) => {
      await lockRoom(tx, room.id);
      await tx.insert(roomParticipants).values({
        id: participant.id,
        roomId: room.id,
        tokenHash: participant.tokenHash,
        name: participant.name,
        color: participant.color,
        shape: participant.shape,
        joinedAt: new Date(participant.joinedAt),
      });

      const position = await nextTokenPosition(tx, scene.id);
      await tx.insert(roomTokens).values({
        id: playerToken.id,
        sceneId: scene.id,
        position,
        kind: 'player',
        label: playerToken.label,
        color: playerToken.color,
        shape: playerToken.shape,
        ownerParticipantId: participant.id,
        cellCol: null,
        cellRow: null,
        hidden: false,
      });
    });
  } catch (error) {
    room.participants.delete(participant.id);
    throw error;
  }

  scene.tokens.push(playerToken);
  return { participant, token: rawToken };
}

export async function removeParticipant(
  room: Room,
  participantId: string,
): Promise<ServerParticipant> {
  const participant = room.participants.get(participantId);
  if (!participant) throw new Error('That player is no longer in the session.');

  await db.transaction(async (tx) => {
    await lockRoom(tx, room.id);
    await tx
      .delete(roomTokens)
      .where(eq(roomTokens.ownerParticipantId, participantId));
    const deleted = await tx
      .delete(roomParticipants)
      .where(
        and(
          eq(roomParticipants.id, participantId),
          eq(roomParticipants.roomId, room.id),
        ),
      )
      .returning({ id: roomParticipants.id });

    if (deleted.length === 0) {
      throw new Error('That player is no longer in the session.');
    }
  });

  room.participants.delete(participantId);
  for (const scene of room.scenes) {
    scene.tokens = scene.tokens.filter(
      (token) => token.ownerId !== participantId,
    );
  }
  room.pointers.delete(participantId);

  return participant;
}

export async function setParticipantCharacter(
  room: Room,
  participantId: string,
  characterId: string,
): Promise<{ participant: ServerParticipant; character: PublicCharacterSummary }> {
  const participant = room.participants.get(participantId);
  if (!participant) {
    throw new CharacterServiceError(404, 'Player not found in this session.');
  }
  if (!room.campaignId) {
    throw new CharacterServiceError(
      400,
      'This session is not linked to a campaign.',
    );
  }

  const [row] = await db
    .select()
    .from(campaignCharacters)
    .where(eq(campaignCharacters.id, characterId))
    .limit(1);

  if (!row) {
    throw new CharacterServiceError(404, 'Character not found.');
  }
  if (row.campaignId !== room.campaignId) {
    throw new CharacterServiceError(
      403,
      'That character belongs to a different campaign.',
    );
  }
  if (!row.selectable) {
    throw new CharacterServiceError(409, 'That character is not selectable.');
  }

  try {
    await db.transaction(async (tx) => {
      await lockRoom(tx, room.id);

      const updated = await tx
        .update(roomParticipants)
        .set({ characterId })
        .where(
          and(
            eq(roomParticipants.id, participantId),
            eq(roomParticipants.roomId, room.id),
          ),
        )
        .returning({ id: roomParticipants.id });

      if (updated.length === 0) {
        throw new CharacterServiceError(
          404,
          'Player not found in this session.',
        );
      }

      await tx
        .update(roomTokens)
        .set({ label: row.name })
        .where(eq(roomTokens.ownerParticipantId, participantId));
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new CharacterServiceError(
        409,
        'That character is already selected by another player.',
      );
    }
    throw error;
  }

  const character = mapCharacterSummary(row);
  participant.character = character;
  for (const scene of room.scenes) {
    for (const token of scene.tokens) {
      if (token.ownerId === participant.id) {
        token.label = character.name;
      }
    }
  }

  return { participant, character };
}

export async function clearParticipantCharacter(
  room: Room,
  participantId: string,
): Promise<ServerParticipant> {
  const participant = room.participants.get(participantId);
  if (!participant) {
    throw new CharacterServiceError(404, 'Player not found in this session.');
  }

  await db.transaction(async (tx) => {
    await lockRoom(tx, room.id);

    const updated = await tx
      .update(roomParticipants)
      .set({ characterId: null })
      .where(
        and(
          eq(roomParticipants.id, participantId),
          eq(roomParticipants.roomId, room.id),
        ),
      )
      .returning({ id: roomParticipants.id });

    if (updated.length === 0) {
      throw new CharacterServiceError(
        404,
        'Player not found in this session.',
      );
    }

    await tx
      .update(roomTokens)
      .set({ label: participant.name })
      .where(eq(roomTokens.ownerParticipantId, participantId));
  });

  participant.character = null;
  for (const scene of room.scenes) {
    for (const token of scene.tokens) {
      if (token.ownerId === participant.id) {
        token.label = participant.name;
      }
    }
  }

  return participant;
}

export function findParticipantByToken(
  room: Room,
  token: string | undefined,
): ServerParticipant | null {
  if (!token) return null;
  const tokenHash = hashToken(token);
  for (const participant of room.participants.values()) {
    if (safeEqual(participant.tokenHash, tokenHash)) return participant;
  }
  return null;
}

export function findParticipantBySocket(
  room: Room,
  socketId: string,
): ServerParticipant | null {
  for (const participant of room.participants.values()) {
    if (participant.socketId === socketId) return participant;
  }
  return null;
}

export function publicParticipant(
  participant: ServerParticipant,
): PublicParticipant {
  return {
    id: participant.id,
    name: participant.name,
    color: participant.color,
    shape: participant.shape,
    connected: Boolean(participant.socketId),
    character: participant.character,
  };
}

export function publicParticipants(room: Room): PublicParticipant[] {
  return [...room.participants.values()]
    .sort((a, b) => a.joinedAt - b.joinedAt)
    .map(publicParticipant);
}

export function publicTokens(
  room: Room,
  options: { includeAdversaryState?: boolean } = {},
): TokenInfo[] {
  return activeScene(room).tokens.map((token) => {
    const base: TokenInfo = {
      id: token.id,
      kind: token.kind,
      label: token.label,
      color: token.color,
      shape: token.shape,
      ownerId: token.ownerId,
      cell: token.cell ? { ...token.cell } : null,
      hidden: token.hidden,
    };
    if (!options.includeAdversaryState) return base;
    return {
      ...base,
      adversaryId: token.adversaryId ?? null,
      adversaryHpCurrent: token.adversaryHpCurrent ?? null,
      adversaryStressCurrent: token.adversaryStressCurrent ?? null,
    };
  });
}

/**
 * Refreshes the assigned character summary and token labels for a character
 * that changed. Returns the number of affected participants.
 */
export async function refreshCharacterInRoom(
  room: Room,
  character: PublicCharacterSummary,
): Promise<number> {
  const assigned = [...room.participants.values()].filter(
    (participant) => participant.character?.id === character.id,
  );
  if (assigned.length === 0) return 0;

  const participantIds = assigned.map((participant) => participant.id);
  await db
    .update(roomTokens)
    .set({ label: character.name })
    .where(inArray(roomTokens.ownerParticipantId, participantIds));

  for (const participant of assigned) {
    participant.character = { ...character };
    for (const scene of room.scenes) {
      for (const token of scene.tokens) {
        if (token.ownerId === participant.id) {
          token.label = character.name;
        }
      }
    }
  }

  return assigned.length;
}

/**
 * Clears deleted-character assignments for the active room and resets token
 * labels to the player names. The database FK also nulls character ids.
 */
export async function clearCharacterAssignments(
  room: Room,
  characterId: string,
): Promise<number> {
  const assigned = [...room.participants.values()].filter(
    (participant) => participant.character?.id === characterId,
  );
  if (assigned.length === 0) return 0;

  await db.transaction(async (tx) => {
    await tx
      .update(roomParticipants)
      .set({ characterId: null })
      .where(
        and(
          eq(roomParticipants.roomId, room.id),
          eq(roomParticipants.characterId, characterId),
        ),
      );

    for (const participant of assigned) {
      await tx
        .update(roomTokens)
        .set({ label: participant.name })
        .where(eq(roomTokens.ownerParticipantId, participant.id));
    }
  });

  for (const participant of assigned) {
    participant.character = null;
    for (const scene of room.scenes) {
      for (const token of scene.tokens) {
        if (token.ownerId === participant.id) {
          token.label = participant.name;
        }
      }
    }
  }

  return assigned.length;
}

export async function createGmToken(
  room: Room,
  kind: 'enemy' | 'npc',
  name?: unknown,
  rawAdversaryId?: unknown,
): Promise<TokenInfo> {
  const scene = activeScene(room);
  if (!scene.grid) {
    throw new Error('Add a grid to this scene before placing tokens.');
  }
  const adversary = resolveAdversary(rawAdversaryId);

  const count =
    scene.tokens.filter((token) => token.kind === kind).length + 1;
  const cleanedName =
    typeof name === 'string' ? name.trim().slice(0, 24) : '';
  const fallbackName = `${kind === 'enemy' ? 'Enemy' : 'NPC'} ${count}`;

  const token: TokenInfo = {
    id: crypto.randomUUID(),
    kind,
    label:
      cleanedName ||
      (adversary ? adversary.name.slice(0, 24) : fallbackName),
    color: GM_TOKEN_COLORS[kind],
    shape: gmTokenShape(kind),
    ownerId: null,
    cell: null,
    hidden: false,
    adversaryId: adversary?.id ?? null,
    adversaryHpCurrent: adversary?.hp ?? null,
    adversaryStressCurrent: adversary?.stress ?? null,
  };

  await db.transaction(async (tx) => {
    await lockRoom(tx, room.id);
    const position = await nextTokenPosition(tx, scene.id);
    await tx.insert(roomTokens).values({
      id: token.id,
      sceneId: scene.id,
      position,
      kind: token.kind,
      label: token.label,
      color: token.color,
      shape: token.shape,
      ownerParticipantId: null,
      cellCol: null,
      cellRow: null,
      hidden: false,
      campaignTokenId: null,
      adversaryId: token.adversaryId ?? null,
      adversaryHpCurrent: token.adversaryHpCurrent ?? null,
      adversaryStressCurrent: token.adversaryStressCurrent ?? null,
    });
  });

  scene.tokens.push(token);
  return token;
}

export async function setTokenAdversary(
  room: Room,
  actor: TokenActor,
  tokenId: string,
  rawAdversaryId: unknown,
): Promise<TokenInfo> {
  if (actor.role !== 'gm') {
    throw new Error('Only the GM can assign adversaries to tokens.');
  }
  const scene = activeScene(room);
  const token = scene.tokens.find((candidate) => candidate.id === tokenId);
  if (!token) throw new Error('Token not found on this scene.');
  if (token.kind === 'player') {
    throw new Error('Player tokens cannot be linked to adversaries.');
  }
  const adversary = resolveAdversary(rawAdversaryId);
  const preserveState =
    Boolean(adversary) &&
    token.adversaryId === adversary!.id &&
    token.adversaryHpCurrent !== null &&
    token.adversaryHpCurrent !== undefined;
  const nextHp = adversary
    ? preserveState
      ? token.adversaryHpCurrent ?? adversary.hp
      : adversary.hp
    : null;
  const nextStress = adversary
    ? preserveState
      ? token.adversaryStressCurrent ?? adversary.stress
      : adversary.stress
    : null;
  const nextAdversaryId = adversary?.id ?? null;

  await db.transaction(async (tx) => {
    const [row] = await tx
      .select()
      .from(roomTokens)
      .where(eq(roomTokens.id, tokenId))
      .for('update');
    if (!row || row.sceneId !== scene.id) {
      throw new Error('Token not found on this scene.');
    }
    await tx
      .update(roomTokens)
      .set({
        adversaryId: nextAdversaryId,
        adversaryHpCurrent: nextHp,
        adversaryStressCurrent: nextStress,
      })
      .where(eq(roomTokens.id, tokenId));
    if (row.campaignTokenId) {
      await tx
        .update(campaignTokens)
        .set({
          adversaryId: nextAdversaryId,
          adversaryHpCurrent: nextHp,
          adversaryStressCurrent: nextStress,
        })
        .where(eq(campaignTokens.id, row.campaignTokenId));
    }
  });

  token.adversaryId = nextAdversaryId;
  token.adversaryHpCurrent = nextHp;
  token.adversaryStressCurrent = nextStress;
  return token;
}

export async function updateAdversaryVital(
  room: Room,
  actor: TokenActor,
  tokenId: string,
  stat: unknown,
  current: unknown,
): Promise<TokenInfo> {
  if (actor.role !== 'gm') {
    throw new Error('Only the GM can update adversary stats.');
  }
  if (stat !== 'hp' && stat !== 'stress') {
    throw new Error('Invalid adversary stat.');
  }
  const scene = activeScene(room);
  const token = scene.tokens.find((candidate) => candidate.id === tokenId);
  if (!token) throw new Error('Token not found on this scene.');
  if (!token.adversaryId) {
    throw new Error('This token has no assigned adversary.');
  }
  const adversary = findAdversaryById(
    DAGGERHEART_ADVERSARIES,
    token.adversaryId,
  );
  if (!adversary) {
    throw new Error('Unknown SRD adversary.');
  }
  if (stat === 'stress' && adversary.stress === null) {
    throw new Error('This adversary does not track Stress.');
  }
  const max = stat === 'hp' ? adversary.hp : (adversary.stress ?? 0);
  const value = typeof current === 'number' ? current : Number.NaN;
  if (!Number.isInteger(value) || value < 0 || value > max) {
    throw new Error(
      `Adversary ${stat === 'hp' ? 'HP' : 'Stress'} must be a whole number between 0 and ${max}.`,
    );
  }
  let nextHp = token.adversaryHpCurrent ?? adversary.hp;
  let nextStress = token.adversaryStressCurrent ?? adversary.stress;
  if (stat === 'hp') nextHp = value;
  else nextStress = value;

  await db.transaction(async (tx) => {
    const [row] = await tx
      .select()
      .from(roomTokens)
      .where(eq(roomTokens.id, tokenId))
      .for('update');
    if (!row || row.sceneId !== scene.id) {
      throw new Error('Token not found on this scene.');
    }
    await tx
      .update(roomTokens)
      .set({
        adversaryHpCurrent: nextHp,
        adversaryStressCurrent: nextStress,
      })
      .where(eq(roomTokens.id, tokenId));
    if (row.campaignTokenId) {
      await tx
        .update(campaignTokens)
        .set({
          adversaryHpCurrent: nextHp,
          adversaryStressCurrent: nextStress,
        })
        .where(eq(campaignTokens.id, row.campaignTokenId));
    }
  });

  token.adversaryHpCurrent = nextHp;
  token.adversaryStressCurrent = nextStress;
  return token;
}

export async function placeToken(
  room: Room,
  actor: TokenActor,
  tokenId: string,
  cell: TokenCell,
): Promise<TokenInfo> {
  const scene = activeScene(room);
  const token = scene.tokens.find((candidate) => candidate.id === tokenId);
  if (!token) throw new Error('Token not found on this scene.');
  if (!canControlToken(room, actor, token)) {
    throw new Error(tokenControlError(room, actor, 'move'));
  }
  if (!scene.grid) {
    throw new Error('Add a grid to this scene before placing tokens.');
  }

  const geometry = gridGeometry(scene.grid, scene.grid.aspect ?? 16 / 9);
  if (!geometry) throw new Error('This scene has no valid grid.');

  if (!Number.isInteger(cell.col) || !Number.isInteger(cell.row)) {
    throw new Error('Invalid square.');
  }
  if (
    cell.col < 0 ||
    cell.col >= geometry.fullColumns ||
    cell.row < 0 ||
    cell.row >= geometry.fullRows
  ) {
    throw new Error('That square is outside the grid.');
  }

  try {
    await db.transaction(async (tx) => {
      await lockRoom(tx, room.id);
      const [row] = await tx
        .select()
        .from(roomTokens)
        .where(eq(roomTokens.id, tokenId))
        .for('update');

      if (!row || row.sceneId !== scene.id) {
        throw new Error('Token not found on this scene.');
      }

      const conditions = [
        eq(roomTokens.sceneId, scene.id),
        eq(roomTokens.cellCol, cell.col),
        eq(roomTokens.cellRow, cell.row),
        ne(roomTokens.id, tokenId),
      ];
      if (row.kind === 'player') {
        conditions.push(eq(roomTokens.hidden, false));
      }

      const [occupied] = await tx
        .select({ id: roomTokens.id })
        .from(roomTokens)
        .where(and(...conditions))
        .limit(1);

      if (occupied) throw new Error('That square is already occupied.');

      await tx
        .update(roomTokens)
        .set({ cellCol: cell.col, cellRow: cell.row })
        .where(eq(roomTokens.id, tokenId));
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new Error('That square is already occupied.');
    }
    throw error;
  }

  token.cell = { col: cell.col, row: cell.row };
  return token;
}

export async function unplaceToken(
  room: Room,
  actor: TokenActor,
  tokenId: string,
): Promise<TokenInfo> {
  const scene = activeScene(room);
  const token = scene.tokens.find((candidate) => candidate.id === tokenId);
  if (!token) throw new Error('Token not found on this scene.');
  if (!canControlToken(room, actor, token)) {
    throw new Error(tokenControlError(room, actor, 'remove'));
  }

  await db
    .update(roomTokens)
    .set({ cellCol: null, cellRow: null })
    .where(eq(roomTokens.id, tokenId));

  token.cell = null;
  return token;
}

export async function renameToken(
  room: Room,
  actor: TokenActor,
  tokenId: string,
  name: unknown,
): Promise<TokenInfo> {
  if (actor.role !== 'gm') throw new Error('Only the GM can rename tokens.');

  const scene = activeScene(room);
  const token = scene.tokens.find((candidate) => candidate.id === tokenId);
  if (!token) throw new Error('Token not found on this scene.');

  const cleanedName = typeof name === 'string' ? name.trim().slice(0, 24) : '';
  if (!cleanedName) throw new Error('Token name is required.');

  await db
    .update(roomTokens)
    .set({ label: cleanedName })
    .where(eq(roomTokens.id, tokenId));

  token.label = cleanedName;
  return token;
}

export async function deleteToken(
  room: Room,
  actor: TokenActor,
  tokenId: string,
): Promise<TokenInfo> {
  if (actor.role !== 'gm') throw new Error('Only the GM can delete tokens.');

  const scene = activeScene(room);
  const index = scene.tokens.findIndex((candidate) => candidate.id === tokenId);
  if (index === -1) throw new Error('Token not found on this scene.');

  await db.delete(roomTokens).where(eq(roomTokens.id, tokenId));
  const [removed] = scene.tokens.splice(index, 1);
  return removed!;
}

function findFreeCellForPlayer(
  scene: RoomScene,
  from: TokenCell,
  movingId: string,
): TokenCell | null {
  const geometry = gridGeometry(scene.grid, scene.grid?.aspect ?? 16 / 9);
  if (!geometry) return null;
  const { fullColumns, fullRows } = geometry;

  function isFree(col: number, row: number): boolean {
    if (col < 0 || col >= fullColumns || row < 0 || row >= fullRows) {
      return false;
    }
    return !scene.tokens.some(
      (token) =>
        token.id !== movingId &&
        token.cell?.col === col &&
        token.cell?.row === row &&
        !token.hidden,
    );
  }

  const maxRadius = Math.max(fullColumns, fullRows);
  for (let radius = 1; radius <= maxRadius; radius += 1) {
    for (let dy = -radius; dy <= radius; dy += 1) {
      for (let dx = -radius; dx <= radius; dx += 1) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== radius) continue;
        const col = from.col + dx;
        const row = from.row + dy;
        if (isFree(col, row)) return { col, row };
      }
    }
  }
  return null;
}

export async function setTokenHidden(
  room: Room,
  actor: TokenActor,
  tokenId: string,
  hidden: unknown,
): Promise<TokenInfo> {
  if (actor.role !== 'gm') throw new Error('Only the GM can hide tokens.');

  const scene = activeScene(room);
  const token = scene.tokens.find((candidate) => candidate.id === tokenId);
  if (!token) throw new Error('Token not found on this scene.');
  if (token.kind === 'player') {
    throw new Error('Player tokens cannot be hidden.');
  }

  const nextHidden = Boolean(hidden);
  const moves: Array<{ id: string; cell: TokenCell | null }> = [];

  try {
    await db.transaction(async (tx) => {
      await lockRoom(tx, room.id);
      const [row] = await tx
        .select()
        .from(roomTokens)
        .where(eq(roomTokens.id, tokenId))
        .for('update');

      if (!row || row.sceneId !== scene.id) {
        throw new Error('Token not found on this scene.');
      }

      if (row.hidden && !nextHidden && row.cellCol !== null && row.cellRow !== null) {
        const revealedCell = { col: row.cellCol, row: row.cellRow };
        const tokenRows = await tx
          .select()
          .from(roomTokens)
          .where(eq(roomTokens.sceneId, scene.id))
          .orderBy(asc(roomTokens.position));

        const workingTokens = tokenRows.map(mapRoomToken);
        const workingScene: RoomScene = { ...scene, tokens: workingTokens };
        const occupants = workingTokens.filter(
          (candidate) =>
            candidate.kind === 'player' &&
            candidate.cell?.col === revealedCell.col &&
            candidate.cell?.row === revealedCell.row,
        );

        for (const occupant of occupants) {
          const freeCell = findFreeCellForPlayer(
            workingScene,
            revealedCell,
            occupant.id,
          );
          occupant.cell = freeCell;
          moves.push({ id: occupant.id, cell: freeCell });
          await tx
            .update(roomTokens)
            .set({
              cellCol: freeCell?.col ?? null,
              cellRow: freeCell?.row ?? null,
            })
            .where(eq(roomTokens.id, occupant.id));
        }
      }

      await tx
        .update(roomTokens)
        .set({ hidden: nextHidden })
        .where(eq(roomTokens.id, tokenId));
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new Error('Could not reveal that token because the square is occupied.');
    }
    throw error;
  }

  token.hidden = nextHidden;
  for (const move of moves) {
    const cached = scene.tokens.find((candidate) => candidate.id === move.id);
    if (cached) cached.cell = move.cell;
  }
  return token;
}

export async function setGridVisible(room: Room, visible: boolean): Promise<void> {
  await db.update(rooms).set({ gridVisible: visible }).where(eq(rooms.id, room.id));
  room.gridVisible = visible;
}

export async function setSpotlightMode(
  room: Room,
  spotlight: SpotlightMode,
): Promise<void> {
  const previous = room.spotlight;
  room.spotlight = spotlight;
  try {
    await db.update(rooms).set({ spotlight }).where(eq(rooms.id, room.id));
  } catch (error) {
    room.spotlight = previous;
    throw error;
  }
}

export async function setCombatActive(
  room: Room,
  combat: boolean,
): Promise<void> {
  const previous = room.combat;
  room.combat = combat;
  try {
    await db.update(rooms).set({ combat }).where(eq(rooms.id, room.id));
  } catch (error) {
    room.combat = previous;
    throw error;
  }
}

export async function setRestActive(
  room: Room,
  rest: boolean,
): Promise<void> {
  const previous = room.rest;
  room.rest = rest;
  try {
    await db.update(rooms).set({ rest }).where(eq(rooms.id, room.id));
  } catch (error) {
    room.rest = previous;
    throw error;
  }
}

export function publicRoom(
  room: Room,
  options: { includeAdversaryState?: boolean } = {},
): PublicRoom {
  const scene = activeScene(room);
  const sceneInfo: SceneInfo = {
    title: scene.title,
    background: scene.background,
    grid: scene.grid ? { ...scene.grid } : null,
  };

  return {
    id: room.id,
    title: room.title,
    scene: sceneInfo,
    sceneList: room.scenes.map((entry) => ({
      title: entry.title,
      hasGrid: Boolean(entry.grid),
    })),
    sceneCount: room.scenes.length,
    activeSceneIndex: room.activeSceneIndex,
    gridVisible: room.gridVisible,
    spotlight: room.spotlight,
    combat: room.combat,
    rest: room.rest,
    fear: room.fear,
    tokens: publicTokens(room, options),
    participants: publicParticipants(room),
    gmConnected: Boolean(room.gmSocketId),
    createdAt: room.createdAt,
  };
}

export async function setRoomFear(room: Room, fear: unknown): Promise<number> {
  const value = typeof fear === 'number' ? fear : Number.NaN;
  if (!Number.isInteger(value) || value < 0 || value > 12) {
    throw new Error('Fear must be a whole number between 0 and 12.');
  }
  if (room.campaignId) {
    await db
      .update(campaigns)
      .set({ fear: value, updatedAt: new Date() })
      .where(eq(campaigns.id, room.campaignId));
  }
  room.fear = value;
  return value;
}
