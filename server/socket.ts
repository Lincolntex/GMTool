import crypto from 'node:crypto';
import type { Server, Socket } from 'socket.io';
import { isGmFromCookieHeader } from './auth';
import {
  createGmToken,
  deleteToken,
  findParticipantBySocket,
  findParticipantByToken,
  getActiveRoom,
  placeToken,
  publicRoom,
  publicParticipants,
  renameToken,
  setCombatActive,
  setGridVisible,
  setRestActive,
  setRoomFear,
  setSpotlightMode,
  setTokenAdversary,
  setTokenHidden,
  unplaceToken,
  updateAdversaryVital,
  type Room,
  type TokenActor,
} from './rooms';
import type { PointerInfo, SocketAck, SpotlightMode } from '../src/shared/types';
import { broadcastRoomTokens } from './tokenEvents';
import {
  getLevelUpDraft,
  sanitizeLevelUpDraft,
  setLevelUpDraft,
} from './levelUpLive';

interface JoinPayload {
  roomId?: unknown;
  role?: unknown;
  participantToken?: unknown;
}

interface PointPayload {
  x?: unknown;
  y?: unknown;
}

interface TokenCreatePayload {
  kind?: unknown;
  name?: unknown;
  adversaryId?: unknown;
}

interface TokenAdversaryPayload {
  tokenId?: unknown;
  adversaryId?: unknown;
}

interface TokenAdversaryVitalPayload {
  tokenId?: unknown;
  stat?: unknown;
  current?: unknown;
}

interface FearSetPayload {
  fear?: unknown;
}

interface TokenPlacePayload {
  tokenId?: unknown;
  col?: unknown;
  row?: unknown;
}

interface TokenUnplacePayload {
  tokenId?: unknown;
}

interface TokenRenamePayload {
  tokenId?: unknown;
  name?: unknown;
}

interface TokenDeletePayload {
  tokenId?: unknown;
}

interface TokenHidePayload {
  tokenId?: unknown;
  hidden?: unknown;
}

interface GridTogglePayload {
  visible?: unknown;
}

interface SpotlightSetPayload {
  spotlight?: unknown;
}

interface CombatSetPayload {
  active?: unknown;
}

interface RestSetPayload {
  active?: unknown;
}

interface LevelUpPayload {
  characterId?: unknown;
  draft?: unknown;
}

type Ack = (response: SocketAck) => void;

function reply(ack: unknown, response: SocketAck): void {
  if (typeof ack === 'function') ack(response);
}

function handleAck(
  ack: Ack | undefined,
  fallback: string,
  task: () => Promise<SocketAck>,
): void {
  void task().then(
    (response) => reply(ack, response),
    (error: unknown) =>
      reply(ack, {
        ok: false,
        error: error instanceof Error ? error.message : fallback,
      }),
  );
}

function tokenActor(socket: Socket, room: Room): TokenActor | null {
  if (socket.data.role === 'gm') {
    return { role: 'gm', participantId: 'gm' };
  }
  const participant = findParticipantBySocket(room, socket.id);
  if (!participant) return null;
  return { role: 'player', participantId: participant.id };
}

function canAccessLevelUp(
  socket: Socket,
  room: Room,
  characterId: string,
): boolean {
  if (socket.data.role === 'gm') return true;
  const participant = findParticipantBySocket(room, socket.id);
  return Boolean(participant?.character?.id === characterId);
}

function sendRoomError(socket: Socket, message: string): void {
  socket.emit('room:error', message);
}

function currentRoom(socket: Socket): Room | null {
  const room = getActiveRoom();
  if (!room || room.ended || socket.data.roomId !== room.id) return null;
  return room;
}

function pointerIdentity(socket: Socket, room: Room): PointerInfo | null {
  if (socket.data.role === 'gm') {
    return {
      participantId: 'gm',
      name: 'GM',
      color: '#cfd6df',
      shape: 'triangle-down',
      x: 0,
      y: 0,
    };
  }

  const participant = findParticipantBySocket(room, socket.id);
  if (!participant) return null;
  return {
    participantId: participant.id,
    name: participant.name,
    color: participant.color,
    shape: participant.shape,
    x: 0,
    y: 0,
  };
}

function readPoint(payload: PointPayload): { x: number; y: number } | null {
  const x = Number(payload?.x);
  const y = Number(payload?.y);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  if (x < 0 || x > 1 || y < 0 || y > 1) return null;
  return { x, y };
}

function broadcastPresence(io: Server, room: Room): void {
  io.to(room.id).emit('participants:update', {
    participants: publicParticipants(room),
    gmConnected: Boolean(room.gmSocketId),
  });
}

function emitRoomState(
  socket: Socket,
  room: Room,
  options: { pin?: string; participantId?: string } = {},
): void {
  socket.emit('room:state', {
    room: publicRoom(room, {
      includeAdversaryState: socket.data.role === 'gm',
    }),
    pointers: Object.fromEntries(room.pointers),
    ...(options.pin ? { pin: options.pin } : {}),
    ...(options.participantId ? { participantId: options.participantId } : {}),
  });
}

export function registerSocketHandlers(io: Server): void {
  io.on('connection', (socket) => {
    socket.on('room:join', (payload: JoinPayload) => {
      const room = getActiveRoom();
      const roomId = typeof payload?.roomId === 'string' ? payload.roomId : '';
      if (!room || room.id !== roomId || room.ended) {
        sendRoomError(socket, 'Session not found or already ended.');
        return;
      }

      if (payload?.role === 'gm') {
        if (!isGmFromCookieHeader(socket.handshake.headers.cookie)) {
          sendRoomError(socket, 'GM login required.');
          return;
        }

        room.gmSocketId = socket.id;
        socket.data.roomId = room.id;
        socket.data.role = 'gm';
        socket.data.participantId = 'gm';
        void socket.join(room.id);
        void socket.join(`${room.id}:gm`);
        emitRoomState(socket, room, { pin: room.pin });
        broadcastPresence(io, room);
        return;
      }

      const participantToken =
        typeof payload?.participantToken === 'string'
          ? payload.participantToken
          : undefined;
      const participant = findParticipantByToken(room, participantToken);
      if (!participant) {
        sendRoomError(
          socket,
          'Your session identity is no longer valid. Rejoin from the link.',
        );
        return;
      }

      participant.socketId = socket.id;
      socket.data.roomId = room.id;
      socket.data.role = 'player';
      socket.data.participantId = participant.id;
      void socket.join(room.id);
      emitRoomState(socket, room, { participantId: participant.id });
      broadcastPresence(io, room);
    });

    socket.on('token:create', (payload: TokenCreatePayload, ack?: Ack) => {
      handleAck(ack, 'Could not add token.', async () => {
        const room = currentRoom(socket);
        if (!room) {
          return { ok: false, error: 'Session not found or already ended.' };
        }
        if (socket.data.role !== 'gm') {
          return { ok: false, error: 'Only the GM can add tokens.' };
        }

        const kind = payload?.kind;
        if (kind !== 'enemy' && kind !== 'npc') {
          return { ok: false, error: 'Unknown token type.' };
        }

        const token = await createGmToken(
          room,
          kind,
          payload?.name,
          payload?.adversaryId,
        );
        broadcastRoomTokens(io, room);
        return { ok: true, token };
      });
    });

    socket.on('token:adversary', (payload: TokenAdversaryPayload, ack?: Ack) => {
      handleAck(ack, 'Could not assign adversary.', async () => {
        const room = currentRoom(socket);
        const actor = room ? tokenActor(socket, room) : null;
        if (!room || !actor) {
          return { ok: false, error: 'Session not found or already ended.' };
        }
        const tokenId =
          typeof payload?.tokenId === 'string' ? payload.tokenId : '';
        const token = await setTokenAdversary(
          room,
          actor,
          tokenId,
          payload?.adversaryId,
        );
        broadcastRoomTokens(io, room);
        return { ok: true, token };
      });
    });

    socket.on(
      'token:adversary-vital',
      (payload: TokenAdversaryVitalPayload, ack?: Ack) => {
        handleAck(ack, 'Could not update adversary stat.', async () => {
          const room = currentRoom(socket);
          const actor = room ? tokenActor(socket, room) : null;
          if (!room || !actor) {
            return { ok: false, error: 'Session not found or already ended.' };
          }
          const tokenId =
            typeof payload?.tokenId === 'string' ? payload.tokenId : '';
          const token = await updateAdversaryVital(
            room,
            actor,
            tokenId,
            payload?.stat,
            payload?.current,
          );
          broadcastRoomTokens(io, room);
          return { ok: true, token };
        });
      },
    );

    socket.on('token:place', (payload: TokenPlacePayload, ack?: Ack) => {
      handleAck(ack, 'Could not move token.', async () => {
        const room = currentRoom(socket);
        const actor = room ? tokenActor(socket, room) : null;
        if (!room || !actor) {
          return { ok: false, error: 'Session not found or already ended.' };
        }

        const tokenId =
          typeof payload?.tokenId === 'string' ? payload.tokenId : '';
        const col = Number(payload?.col);
        const row = Number(payload?.row);

        await placeToken(room, actor, tokenId, { col, row });
        broadcastRoomTokens(io, room);
        return { ok: true };
      });
    });

    socket.on('token:unplace', (payload: TokenUnplacePayload, ack?: Ack) => {
      handleAck(ack, 'Could not remove token.', async () => {
        const room = currentRoom(socket);
        const actor = room ? tokenActor(socket, room) : null;
        if (!room || !actor) {
          return { ok: false, error: 'Session not found or already ended.' };
        }

        const tokenId =
          typeof payload?.tokenId === 'string' ? payload.tokenId : '';
        await unplaceToken(room, actor, tokenId);
        broadcastRoomTokens(io, room);
        return { ok: true };
      });
    });

    socket.on('token:rename', (payload: TokenRenamePayload, ack?: Ack) => {
      handleAck(ack, 'Could not rename token.', async () => {
        const room = currentRoom(socket);
        const actor = room ? tokenActor(socket, room) : null;
        if (!room || !actor) {
          return { ok: false, error: 'Session not found or already ended.' };
        }

        const tokenId =
          typeof payload?.tokenId === 'string' ? payload.tokenId : '';
        const token = await renameToken(room, actor, tokenId, payload?.name);
        broadcastRoomTokens(io, room);
        return { ok: true, token };
      });
    });

    socket.on('token:delete', (payload: TokenDeletePayload, ack?: Ack) => {
      handleAck(ack, 'Could not delete token.', async () => {
        const room = currentRoom(socket);
        const actor = room ? tokenActor(socket, room) : null;
        if (!room || !actor) {
          return { ok: false, error: 'Session not found or already ended.' };
        }

        const tokenId =
          typeof payload?.tokenId === 'string' ? payload.tokenId : '';
        await deleteToken(room, actor, tokenId);
        broadcastRoomTokens(io, room);
        return { ok: true };
      });
    });

    socket.on('token:hide', (payload: TokenHidePayload, ack?: Ack) => {
      handleAck(ack, 'Could not change token visibility.', async () => {
        const room = currentRoom(socket);
        const actor = room ? tokenActor(socket, room) : null;
        if (!room || !actor) {
          return { ok: false, error: 'Session not found or already ended.' };
        }

        const tokenId =
          typeof payload?.tokenId === 'string' ? payload.tokenId : '';
        const token = await setTokenHidden(
          room,
          actor,
          tokenId,
          payload?.hidden,
        );
        broadcastRoomTokens(io, room);
        return { ok: true, token };
      });
    });

    socket.on('grid:toggle', (payload: GridTogglePayload, ack?: Ack) => {
      handleAck(ack, 'Could not change the grid.', async () => {
        const room = currentRoom(socket);
        if (!room) {
          return { ok: false, error: 'Session not found or already ended.' };
        }
        if (socket.data.role !== 'gm') {
          return { ok: false, error: 'Only the GM can change the grid.' };
        }

        const visible = Boolean(payload?.visible);
        await setGridVisible(room, visible);
        io.to(room.id).emit('grid:changed', { visible });
        return { ok: true };
      });
    });

    socket.on('spotlight:set', (payload: SpotlightSetPayload, ack?: Ack) => {
      handleAck(ack, 'Could not change the spotlight.', async () => {
        const room = currentRoom(socket);
        if (!room) {
          return { ok: false, error: 'Session not found or already ended.' };
        }
        if (socket.data.role !== 'gm') {
          return { ok: false, error: 'Only the GM can change the spotlight.' };
        }

        const spotlight: unknown = payload?.spotlight;
        if (spotlight !== 'players' && spotlight !== 'gm') {
          return { ok: false, error: 'Invalid spotlight mode.' };
        }

        await setSpotlightMode(room, spotlight as SpotlightMode);
        io.to(room.id).emit('spotlight:changed', { spotlight });
        return { ok: true };
      });
    });

    socket.on('combat:set', (payload: CombatSetPayload, ack?: Ack) => {
      handleAck(ack, 'Could not change combat state.', async () => {
        const room = currentRoom(socket);
        if (!room) {
          return { ok: false, error: 'Session not found or already ended.' };
        }
        if (socket.data.role !== 'gm') {
          return { ok: false, error: 'Only the GM can change combat state.' };
        }

        const active: unknown = payload?.active;
        if (typeof active !== 'boolean') {
          return { ok: false, error: 'Invalid combat state.' };
        }

        await setCombatActive(room, active);
        io.to(room.id).emit('combat:changed', { active });
        return { ok: true };
      });
    });

    socket.on('fear:set', (payload: FearSetPayload, ack?: Ack) => {
      handleAck(ack, 'Could not update Fear.', async () => {
        const room = currentRoom(socket);
        if (!room) {
          return { ok: false, error: 'Session not found or already ended.' };
        }
        if (socket.data.role !== 'gm') {
          return { ok: false, error: 'Only the GM can change Fear.' };
        }
        const fear = await setRoomFear(room, payload?.fear);
        io.to(room.id).emit('fear:changed', { fear });
        return { ok: true };
      });
    });

    socket.on('rest:set', (payload: RestSetPayload, ack?: Ack) => {
      handleAck(ack, 'Could not change rest state.', async () => {
        const room = currentRoom(socket);
        if (!room) {
          return { ok: false, error: 'Session not found or already ended.' };
        }
        if (socket.data.role !== 'gm') {
          return { ok: false, error: 'Only the GM can change rest state.' };
        }

        const active: unknown = payload?.active;
        if (typeof active !== 'boolean') {
          return { ok: false, error: 'Invalid rest state.' };
        }

        await setRestActive(room, active);
        io.to(room.id).emit('rest:changed', { active });
        return { ok: true };
      });
    });

    socket.on('level-up:join', (payload: LevelUpPayload, ack?: Ack) => {
      const room = currentRoom(socket);
      if (!room) {
        reply(ack, { ok: false, error: 'Session not found or already ended.' });
        return;
      }
      const characterId =
        typeof payload?.characterId === 'string' ? payload.characterId : '';
      if (!characterId || !canAccessLevelUp(socket, room, characterId)) {
        reply(ack, { ok: false, error: 'You cannot view that level-up.' });
        return;
      }
      const state = getLevelUpDraft(room.id, characterId);
      socket.emit('level-up:state', { characterId, state });
      reply(ack, { ok: true });
    });

    socket.on('level-up:update', (payload: LevelUpPayload, ack?: Ack) => {
      const room = currentRoom(socket);
      if (!room) {
        reply(ack, { ok: false, error: 'Session not found or already ended.' });
        return;
      }
      const characterId =
        typeof payload?.characterId === 'string' ? payload.characterId : '';
      if (!characterId || !canAccessLevelUp(socket, room, characterId)) {
        reply(ack, { ok: false, error: 'You cannot edit that level-up.' });
        return;
      }
      const draft = sanitizeLevelUpDraft(payload?.draft);
      if (!draft) {
        reply(ack, { ok: false, error: 'Invalid level-up draft.' });
        return;
      }
      const state = setLevelUpDraft(
        room.id,
        characterId,
        draft,
        socket.data.role === 'gm' ? 'gm' : 'player',
      );
      socket.to(room.id).emit('level-up:updated', { characterId, state });
      reply(ack, { ok: true });
    });

    socket.on('pointer:move', (payload: PointPayload) => {
      const room = currentRoom(socket);
      if (!room) return;
      const point = readPoint(payload);
      const identity = pointerIdentity(socket, room);
      if (!point || !identity) return;

      const pointer: PointerInfo = { ...identity, ...point };
      room.pointers.set(pointer.participantId, pointer);
      io.to(room.id).emit('pointer:update', pointer);
    });

    socket.on('pointer:end', () => {
      const room = currentRoom(socket);
      if (!room) return;
      const identity = pointerIdentity(socket, room);
      if (!identity) return;
      room.pointers.delete(identity.participantId);
      io.to(room.id).emit('pointer:end', { participantId: identity.participantId });
    });

    socket.on('pointer:ping', (payload: PointPayload) => {
      const room = currentRoom(socket);
      if (!room) return;
      const point = readPoint(payload);
      const identity = pointerIdentity(socket, room);
      if (!point || !identity) return;

      io.to(room.id).emit('pointer:ping', {
        ...identity,
        ...point,
        id: crypto.randomUUID(),
      });
    });

    socket.on('disconnect', () => {
      const room = currentRoom(socket);
      if (!room) return;

      if (room.gmSocketId === socket.id) {
        room.gmSocketId = null;
        room.pointers.delete('gm');
        io.to(room.id).emit('pointer:end', { participantId: 'gm' });
        broadcastPresence(io, room);
        return;
      }

      const participant = findParticipantBySocket(room, socket.id);
      if (!participant) return;

      participant.socketId = null;
      room.pointers.delete(participant.id);
      io.to(room.id).emit('pointer:end', { participantId: participant.id });
      broadcastPresence(io, room);
    });
  });
}
