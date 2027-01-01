import 'dotenv/config';
import { existsSync } from 'node:fs';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import multer from 'multer';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import {
  checkPassphrase,
  clearGmCookie,
  isDefaultPassphrase,
  isGmRequest,
  issueGmCookie,
  requireGm,
} from './auth';
import {
  addParticipant,
  changeRoomScene,
  clearCharacterAssignments,
  clearParticipantCharacter,
  createRoom,
  endRoom,
  getActiveRoom,
  hydrateActiveRoom,
  publicParticipant,
  publicParticipants,
  publicRoom,
  refreshCharacterInRoom,
  removeParticipant,
  setParticipantCharacter,
  setRoomScene,
  type Room,
} from './rooms';
import {
  InventoryServiceError,
  createInventoryItem,
  deleteInventoryItem,
  listRoomInventory,
  transferInventoryItem,
  updateInventoryCharacterGold,
  updateInventoryItem,
  type InventoryActor,
} from './inventory';
import {
  EquipmentServiceError,
  equipInventoryItem,
  initializePendingCharacterEquipment,
  resyncAllCharacterDerivedStats,
  syncEquippedCharacterState,
  unequipInventoryItem,
} from './equipment';
import {
  copyCampaign,
  createCampaign,
  deleteCampaign,
  getCampaign,
  listCampaigns,
  updateCampaign,
} from './campaigns';
import {
  CharacterServiceError,
  createCampaignCharacter,
  deleteCampaignCharacter,
  getCampaignCharacter,
  listCampaignCharacters,
  publicCharacterSummary,
  setCampaignCharacterImage,
  updateCampaignCharacter,
  updateCharacterVitals,
  type CampaignCharacterSummary,
} from './characters';
import {
  LevelUpServiceError,
  cancelPendingLevelUp,
  completeCharacterLevelUp,
  moveCharacterDomainCard,
  setCharacterDomainCardChoice,
  triggerPartyLevelUp,
} from './levelUp';
import {
  clearLevelUpDraft,
  clearRoomLevelUpDrafts,
} from './levelUpLive';
import { CharacterValidationError } from '../src/shared/daggerheart/derive';
import type { GmCharacterListItem } from '../src/shared/types';
import {
  getParticipantContext,
  requireParticipant,
  requireParticipantOrGm,
} from './participantAuth';
import { getRoomCharacter, listRoomCharacters } from './roomCharacters';
import { registerSocketHandlers } from './socket';
import { broadcastRoomTokens } from './tokenEvents';
import { playerCharacterBody } from './playerCharacterBody';
import {
  backgroundImageUpload,
  characterImageUpload,
  createImageFilename,
  imageBufferMatchesMime,
} from './uploads';
import {
  getImage,
  ImageStorageError,
  IMAGE_CACHE_CONTROL,
  putImage,
} from './imageStorage';
import { pool } from './db/client';
import { runMigrations } from './db/migrate';
import { validateDaggerheartCatalog } from '../src/shared/daggerheart/validate';

const PORT = Number(process.env.PORT || 3001);

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if (req.path.startsWith('/api/')) {
    res.setHeader('Cache-Control', 'no-store');
  }
  next();
});

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: true, credentials: true },
});
registerSocketHandlers(io);

function asyncHandler(
  handler: (req: Request, res: Response, next: NextFunction) => Promise<void>,
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    handler(req, res, next).catch(next);
  };
}

function activeRoomForCampaign(campaignId: string) {
  const room = getActiveRoom();
  return room && !room.ended && room.campaignId === campaignId ? room : null;
}

function gmCharacterItems(
  campaignId: string,
  characters: CampaignCharacterSummary[],
): GmCharacterListItem[] {
  const room = activeRoomForCampaign(campaignId);
  const assignments = new Map<
    string,
    { participantId: string; participantName: string }
  >();

  if (room) {
    for (const participant of room.participants.values()) {
      if (participant.character) {
        assignments.set(participant.character.id, {
          participantId: participant.id,
          participantName: participant.name,
        });
      }
    }
  }

  return characters.map((character) => ({
    ...character,
    assignedTo: assignments.get(character.id) ?? null,
  }));
}

function broadcastParticipantsAndTokens(room: Room): void {
  io.to(room.id).emit('participants:update', {
    participants: publicParticipants(room),
    gmConnected: Boolean(room.gmSocketId),
  });
  broadcastRoomTokens(io, room);
}

function activeRoomForGmRequest(req: Request, res: Response): Room | null {
  const room = getActiveRoom();
  if (!room || room.id !== req.params.id || room.ended) {
    res.status(404).json({ error: 'Session not found or already ended.' });
    return null;
  }
  return room;
}

function broadcastInventoryChanged(room: Room, reason: string): void {
  io.to(room.id).emit('inventory:changed', { reason });
}

function inventoryActorFromContext(
  participant: { character: { id: string } | null } | null,
  gmReader: boolean,
): InventoryActor {
  return gmReader
    ? { gm: true, characterId: null }
    : { gm: false, characterId: participant?.character?.id ?? null };
}

app.get(
  '/api/health',
  asyncHandler(async (_req, res) => {
    try {
      await pool.query('select 1');
      res.json({ ok: true });
    } catch {
      res.status(503).json({ ok: false });
    }
  }),
);

app.post('/api/gm/login', (req, res) => {
  const passphrase =
    typeof req.body?.passphrase === 'string' ? req.body.passphrase : '';
  if (!checkPassphrase(passphrase)) {
    res.status(401).json({ error: 'Incorrect GM passphrase.' });
    return;
  }
  issueGmCookie(res);
  res.json({ ok: true });
});

app.get('/api/gm/session', (req, res) => {
  res.json({
    authenticated: isGmRequest(req),
    defaultPassphrase: isDefaultPassphrase(),
  });
});

app.post('/api/gm/logout', (_req, res) => {
  clearGmCookie(res);
  res.json({ ok: true });
});

app.get('/api/rooms/active', requireGm, (_req, res) => {
  const room = getActiveRoom();
  if (!room) {
    res.json({ room: null });
    return;
  }
  res.json({ room: publicRoom(room, { includeAdversaryState: true }), pin: room.pin });
});

app.post(
  '/api/rooms/:id/scene',
  requireGm,
  asyncHandler(async (req, res) => {
    const room = getActiveRoom();
    if (!room || room.id !== req.params.id || room.ended) {
      res.status(404).json({ error: 'Session not found or already ended.' });
      return;
    }

    if (req.body?.index !== undefined) {
      try {
        await setRoomScene(room, Number(req.body.index));
      } catch (error) {
        res.status(400).json({
          error: error instanceof Error ? error.message : 'Invalid scene.',
        });
        return;
      }
    } else {
      const direction = String(req.body?.direction || '');
      if (direction !== 'next' && direction !== 'prev') {
        res.status(400).json({
          error: 'Scene direction must be "next" or "prev".',
        });
        return;
      }
      await changeRoomScene(room, direction);
    }

    room.pointers.clear();
    io.to(room.id).emit('scene:changed', publicRoom(room));
    io.to(`${room.id}:gm`).emit(
      'gm:scene:changed',
      publicRoom(room, { includeAdversaryState: true }),
    );
    res.json({ room: publicRoom(room, { includeAdversaryState: true }) });
  }),
);

async function storeUploadedImage(file: Express.Multer.File): Promise<string> {
  if (!imageBufferMatchesMime(file.buffer, file.mimetype)) {
    throw new Error('Image file content does not match its type.');
  }
  const filename = createImageFilename(file.mimetype);
  await putImage(filename, file.buffer, file.mimetype);
  return `/uploads/${filename}`;
}

app.post('/api/uploads', requireGm, (req, res, next) => {
  backgroundImageUpload.single('image')(req, res, (error) => {
    if (error) {
      next(error);
      return;
    }
    const file = req.file;
    if (!file) {
      res.status(400).json({ error: 'An image is required.' });
      return;
    }
    void storeUploadedImage(file)
      .then((url) => res.status(201).json({ url }))
      .catch(next);
  });
});

function uploadCharacterImageRoute(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  characterImageUpload.single('image')(req, res, (error) => {
    if (error) {
      if (
        error instanceof multer.MulterError &&
        error.code === 'LIMIT_FILE_SIZE'
      ) {
        res.status(400).json({
          error: 'Character image must be 5 MB or smaller.',
        });
        return;
      }
      next(error);
      return;
    }
    const file = req.file;
    if (!file) {
      res.status(400).json({ error: 'An image is required.' });
      return;
    }
    void storeUploadedImage(file)
      .then((url) => res.status(201).json({ url }))
      .catch(next);
  });
}

app.post('/api/character-images', requireGm, uploadCharacterImageRoute);

app.post(
  '/api/rooms/:id/character-images',
  requireParticipant,
  uploadCharacterImageRoute,
);

app.get(
  '/api/campaigns',
  requireGm,
  asyncHandler(async (_req, res) => {
    res.json({ campaigns: await listCampaigns() });
  }),
);

app.get(
  '/api/campaigns/:id',
  requireGm,
  asyncHandler(async (req, res) => {
    const campaign = await getCampaign(req.params.id);
    if (!campaign) {
      res.status(404).json({ error: 'Campaign not found.' });
      return;
    }
    res.json({ campaign });
  }),
);

app.post(
  '/api/campaigns',
  requireGm,
  asyncHandler(async (req, res) => {
    try {
      const campaign = await createCampaign(req.body);
      res.status(201).json({ campaign });
    } catch (error) {
      res.status(400).json({
        error:
          error instanceof Error
            ? error.message
            : 'Could not create campaign.',
      });
    }
  }),
);

app.put(
  '/api/campaigns/:id',
  requireGm,
  asyncHandler(async (req, res) => {
    try {
      const campaign = await updateCampaign(req.params.id, req.body);
      if (!campaign) {
        res.status(404).json({ error: 'Campaign not found.' });
        return;
      }
      res.json({ campaign });
    } catch (error) {
      res.status(400).json({
        error:
          error instanceof Error
            ? error.message
            : 'Could not update campaign.',
      });
    }
  }),
);

app.delete(
  '/api/campaigns/:id',
  requireGm,
  asyncHandler(async (req, res) => {
    if (!(await deleteCampaign(req.params.id))) {
      res.status(404).json({ error: 'Campaign not found.' });
      return;
    }
    res.json({ ok: true });
  }),
);

app.post(
  '/api/campaigns/:id/copy',
  requireGm,
  asyncHandler(async (req, res) => {
    const campaign = await copyCampaign(req.params.id);
    if (!campaign) {
      res.status(404).json({ error: 'Campaign not found.' });
      return;
    }
    res.status(201).json({ campaign });
  }),
);

app.post(
  '/api/campaigns/:id/launch',
  requireGm,
  asyncHandler(async (req, res) => {
    const campaign = await getCampaign(req.params.id);
    if (!campaign) {
      res.status(404).json({ error: 'Campaign not found.' });
      return;
    }
    const firstScene = campaign.scenes[0];
    if (!firstScene) {
      res.status(400).json({ error: 'This campaign has no scenes to launch.' });
      return;
    }

    const previous = getActiveRoom();
    const room = await createRoom({
      title: campaign.name,
      campaignId: campaign.id,
      scenes: campaign.scenes.map((scene) => ({
        title: scene.title,
        background: scene.background,
        grid: scene.grid,
        tokens: scene.tokens.map((token) => ({
          ...token,
          campaignTokenId: token.id,
        })),
      })),
    });

    if (previous) {
      previous.ended = true;
      io.to(previous.id).emit('session:ended');
      io.socketsLeave(previous.id);
      io.socketsLeave(`${previous.id}:gm`);
    }

    res.status(201).json({
      room: publicRoom(room, { includeAdversaryState: true }),
      pin: room.pin,
    });
  }),
);

app.get(
  '/api/campaigns/:id/characters',
  requireGm,
  asyncHandler(async (req, res) => {
    const characters = await listCampaignCharacters(req.params.id);
    res.json({ characters: gmCharacterItems(req.params.id, characters) });
  }),
);

app.post(
  '/api/campaigns/:id/characters',
  requireGm,
  asyncHandler(async (req, res) => {
    const selectable =
      typeof req.body?.selectable === 'boolean' ? req.body.selectable : true;

    const character = await createCampaignCharacter(
      req.params.id,
      req.body,
      'gm',
      selectable,
    );

    const room = activeRoomForCampaign(req.params.id);
    if (room) {
      io.to(room.id).emit('characters:changed', {
        characterId: character.id,
        reason: 'created',
      });
    }

    res.status(201).json({ character });
  }),
);

app.get(
  '/api/campaigns/:id/characters/:characterId',
  requireGm,
  asyncHandler(async (req, res) => {
    const character = await getCampaignCharacter(
      req.params.id,
      req.params.characterId,
    );
    if (!character) {
      res.status(404).json({ error: 'Character not found.' });
      return;
    }
    res.json({ character });
  }),
);

app.put(
  '/api/campaigns/:id/characters/:characterId',
  requireGm,
  asyncHandler(async (req, res) => {
    const character = await updateCampaignCharacter(
      req.params.id,
      req.params.characterId,
      req.body,
      {
        selectable:
          typeof req.body?.selectable === 'boolean'
            ? req.body.selectable
            : undefined,
      },
    );
    if (!character) {
      res.status(404).json({ error: 'Character not found.' });
      return;
    }

    const room = activeRoomForCampaign(req.params.id);
    if (room) {
      const changed = await refreshCharacterInRoom(
        room,
        publicCharacterSummary(character),
      );

      if (changed > 0) {
        io.to(room.id).emit('participants:update', {
          participants: publicParticipants(room),
          gmConnected: Boolean(room.gmSocketId),
        });
        broadcastRoomTokens(io, room);
      }

      io.to(room.id).emit('characters:changed', {
        characterId: character.id,
        reason: 'updated',
      });
    }

    res.json({ character });
  }),
);

app.delete(
  '/api/campaigns/:id/characters/:characterId',
  requireGm,
  asyncHandler(async (req, res) => {
    const character = await deleteCampaignCharacter(
      req.params.id,
      req.params.characterId,
    );
    if (!character) {
      res.status(404).json({ error: 'Character not found.' });
      return;
    }

    const room = activeRoomForCampaign(req.params.id);
    if (room) {
      const changed = await clearCharacterAssignments(room, character.id);

      if (changed > 0) {
        io.to(room.id).emit('participants:update', {
          participants: publicParticipants(room),
          gmConnected: Boolean(room.gmSocketId),
        });
        broadcastRoomTokens(io, room);
      }

      io.to(room.id).emit('characters:changed', {
        characterId: character.id,
        reason: 'deleted',
      });
    }

    res.json({ ok: true });
  }),
);

app.get(
  '/api/rooms/:id/characters',
  requireParticipantOrGm,
  asyncHandler(async (req, res) => {
    const { room, participant, gmReader } = getParticipantContext(req);
    const characters = await listRoomCharacters(room, gmReader);
    res.json({
      characters,
      participant: participant ? publicParticipant(participant) : null,
    });
  }),
);

app.post(
  '/api/rooms/:id/characters',
  requireParticipant,
  asyncHandler(async (req, res) => {
    const { room } = getParticipantContext(req);
    if (!room.campaignId) {
      res.status(400).json({
        error: 'This session is not linked to a campaign.',
      });
      return;
    }

    const character = await createCampaignCharacter(
      room.campaignId,
      playerCharacterBody(req.body),
      'player',
      true,
    );

    io.to(room.id).emit('characters:changed', {
      characterId: character.id,
      reason: 'created',
    });

    res.status(201).json({ character });
  }),
);

app.get(
  '/api/rooms/:id/characters/:characterId',
  requireParticipantOrGm,
  asyncHandler(async (req, res) => {
    const { room, participant, gmReader } = getParticipantContext(req);
    const character = await getRoomCharacter(room, req.params.characterId);

    if (!character) {
      res.status(404).json({ error: 'Character not found.' });
      return;
    }

    if (
      !gmReader &&
      !character.selectable &&
      participant?.character?.id !== character.id
    ) {
      res.status(404).json({ error: 'Character not found.' });
      return;
    }

    res.json({
      character,
      participant: participant ? publicParticipant(participant) : null,
    });
  }),
);

app.put(
  '/api/rooms/:id/characters/:characterId/image',
  requireParticipant,
  asyncHandler(async (req, res) => {
    const { room, participant } = getParticipantContext(req);
    if (!participant) {
      res.status(401).json({
        error: 'Join the session before choosing a character.',
      });
      return;
    }

    const existing = await getRoomCharacter(room, req.params.characterId);
    if (!existing) {
      res.status(404).json({ error: 'Character not found.' });
      return;
    }
    if (participant.character?.id !== existing.id) {
      res.status(403).json({
        error: 'That character is not assigned to you.',
      });
      return;
    }

    let character;
    try {
      character = await setCampaignCharacterImage(
        existing.campaignId,
        existing.id,
        req.body?.imageUrl,
      );
    } catch (error) {
      if (error instanceof CharacterServiceError) {
        res.status(error.status).json({ error: error.message });
        return;
      }
      throw error;
    }

    if (!character) {
      res.status(404).json({ error: 'Character not found.' });
      return;
    }

    const changed = await refreshCharacterInRoom(
      room,
      publicCharacterSummary(character),
    );
    if (changed > 0) {
      broadcastParticipantsAndTokens(room);
    }

    io.to(room.id).emit('characters:changed', {
      characterId: character.id,
      reason: 'image-updated',
    });

    res.json({ character });
  }),
);

app.put(
  '/api/rooms/:id/characters/:characterId/vitals',
  requireParticipantOrGm,
  asyncHandler(async (req, res) => {
    const { room, participant, gmReader } = getParticipantContext(req);
    const character = await getRoomCharacter(room, req.params.characterId);
    if (!character) {
      res.status(404).json({ error: 'Character not found.' });
      return;
    }

    if (!gmReader && participant?.character?.id !== character.id) {
      res.status(403).json({
        error: "You can only update your own character's stats.",
      });
      return;
    }

    let updated;
    try {
      updated = await updateCharacterVitals(
        character.campaignId,
        character.id,
        req.body?.stat,
        req.body?.current,
      );
    } catch (error) {
      if (error instanceof CharacterServiceError) {
        res.status(error.status).json({ error: error.message });
        return;
      }
      throw error;
    }

    if (!updated) {
      res.status(404).json({ error: 'Character not found.' });
      return;
    }

    io.to(room.id).emit('characters:changed', {
      characterId: updated.id,
      reason: 'vitals-updated',
    });

    res.json({ character: updated });
  }),
);

app.post(
  '/api/rooms/:id/level-up',
  requireGm,
  asyncHandler(async (req, res) => {
    const room = activeRoomForGmRequest(req, res);
    if (!room) return;
    if (!room.campaignId) {
      res.status(400).json({
        error: 'This session is not linked to a campaign.',
      });
      return;
    }
    try {
      const result = await triggerPartyLevelUp(room.campaignId);
      io.to(room.id).emit('characters:changed', {
        reason: 'party-level-up',
      });
      res.json({ updated: result.updated, characters: result.characters });
    } catch (error) {
      if (error instanceof LevelUpServiceError) {
        res.status(error.status).json({ error: error.message });
        return;
      }
      throw error;
    }
  }),
);

app.delete(
  '/api/rooms/:id/characters/:characterId/level-up',
  requireGm,
  asyncHandler(async (req, res) => {
    const room = activeRoomForGmRequest(req, res);
    if (!room) return;
    if (!room.campaignId) {
      res.status(400).json({
        error: 'This session is not linked to a campaign.',
      });
      return;
    }
    const character = await getRoomCharacter(room, req.params.characterId);
    if (!character) {
      res.status(404).json({ error: 'Character not found.' });
      return;
    }
    try {
      const updated = await cancelPendingLevelUp(
        room.campaignId,
        character.id,
      );
      if (!updated) {
        res.status(404).json({ error: 'Character not found.' });
        return;
      }
      clearLevelUpDraft(room.id, updated.id);
      io.to(room.id).emit('level-up:cleared', { characterId: updated.id });
      io.to(room.id).emit('characters:changed', {
        characterId: updated.id,
        reason: 'level-up-cancelled',
      });
      res.json({ character: updated });
    } catch (error) {
      if (error instanceof LevelUpServiceError) {
        res.status(error.status).json({
          error: error.message,
          errors: error.errors,
        });
        return;
      }
      throw error;
    }
  }),
);

app.post(
  '/api/rooms/:id/characters/:characterId/level-up',
  requireParticipantOrGm,
  asyncHandler(async (req, res) => {
    const { room, participant, gmReader } = getParticipantContext(req);
    const character = await getRoomCharacter(room, req.params.characterId);
    if (!character) {
      res.status(404).json({ error: 'Character not found.' });
      return;
    }
    if (!gmReader && participant?.character?.id !== character.id) {
      res.status(403).json({
        error: "You can only complete your own character's level-up.",
      });
      return;
    }
    if (!room.campaignId) {
      res.status(400).json({
        error: 'This session is not linked to a campaign.',
      });
      return;
    }
    try {
      const updated = await completeCharacterLevelUp(
        room.campaignId,
        character.id,
        req.body,
        gmReader ? 'gm' : 'player',
      );
      if (!updated) {
        res.status(404).json({ error: 'Character not found.' });
        return;
      }
      clearLevelUpDraft(room.id, updated.id);
      io.to(room.id).emit('level-up:cleared', { characterId: updated.id });
      io.to(room.id).emit('characters:changed', {
        characterId: updated.id,
        reason: 'level-up-completed',
      });
      res.json({ character: updated });
    } catch (error) {
      if (error instanceof LevelUpServiceError) {
        res.status(error.status).json({
          error: error.message,
          errors: error.errors,
        });
        return;
      }
      throw error;
    }
  }),
);

app.put(
  '/api/rooms/:id/characters/:characterId/domain-cards',
  requireParticipantOrGm,
  asyncHandler(async (req, res) => {
    const { room, participant, gmReader } = getParticipantContext(req);
    const character = await getRoomCharacter(room, req.params.characterId);
    if (!character) {
      res.status(404).json({ error: 'Character not found.' });
      return;
    }
    if (!gmReader && participant?.character?.id !== character.id) {
      res.status(403).json({
        error: "You can only manage your own character's domain cards.",
      });
      return;
    }
    try {
      const updated = await moveCharacterDomainCard(
        room,
        character.id,
        req.body,
        {
          gm: gmReader,
          characterId: participant?.character?.id ?? null,
        },
      );
      if (!updated) {
        res.status(404).json({ error: 'Character not found.' });
        return;
      }
      io.to(room.id).emit('characters:changed', {
        characterId: updated.id,
        reason: 'domain-cards-updated',
      });
      res.json({ character: updated });
    } catch (error) {
      if (error instanceof LevelUpServiceError) {
        res.status(error.status).json({
          error: error.message,
          errors: error.errors,
        });
        return;
      }
      throw error;
    }
  }),
);

app.put(
  '/api/rooms/:id/characters/:characterId/domain-card-choices',
  requireParticipantOrGm,
  asyncHandler(async (req, res) => {
    const { room, participant, gmReader } = getParticipantContext(req);
    const character = await getRoomCharacter(room, req.params.characterId);
    if (!character) {
      res.status(404).json({ error: 'Character not found.' });
      return;
    }
    if (!gmReader && participant?.character?.id !== character.id) {
      res.status(403).json({
        error: "You can only manage your own character's domain card choices.",
      });
      return;
    }
    try {
      const updated = await setCharacterDomainCardChoice(
        room,
        character.id,
        req.body,
        {
          gm: gmReader,
          characterId: participant?.character?.id ?? null,
        },
      );
      if (!updated) {
        res.status(404).json({ error: 'Character not found.' });
        return;
      }
      io.to(room.id).emit('characters:changed', {
        characterId: updated.id,
        reason: 'domain-card-choice-updated',
      });
      res.json({ character: updated });
    } catch (error) {
      if (error instanceof LevelUpServiceError) {
        res.status(error.status).json({
          error: error.message,
          errors: error.errors,
        });
        return;
      }
      throw error;
    }
  }),
);

app.get(
  '/api/rooms/:id/inventory',
  requireParticipantOrGm,
  asyncHandler(async (req, res) => {
    const { room, participant, gmReader } = getParticipantContext(req);
    const inventory = await listRoomInventory(
      room,
      inventoryActorFromContext(participant, gmReader),
    );
    res.json({ inventory });
  }),
);

app.put(
  '/api/rooms/:id/inventory/characters/:characterId/gold',
  requireParticipantOrGm,
  asyncHandler(async (req, res) => {
    const { room, participant, gmReader } = getParticipantContext(req);
    const gold = await updateInventoryCharacterGold(
      room,
      req.params.characterId,
      req.body?.stat,
      req.body?.current,
      inventoryActorFromContext(participant, gmReader),
    );
    broadcastInventoryChanged(room, 'gold-updated');
    res.json({ gold });
  }),
);

app.post(
  '/api/rooms/:id/inventory/items',
  requireGm,
  asyncHandler(async (req, res) => {
    const room = activeRoomForGmRequest(req, res);
    if (!room) return;
    const item = await createInventoryItem(room, req.body, {
      gm: true,
      characterId: null,
    });
    broadcastInventoryChanged(room, 'created');
    res.status(201).json({ item });
  }),
);

app.put(
  '/api/rooms/:id/inventory/items/:itemId',
  requireGm,
  asyncHandler(async (req, res) => {
    const room = activeRoomForGmRequest(req, res);
    if (!room) return;
    const item = await updateInventoryItem(
      room,
      req.params.itemId,
      req.body,
      { gm: true, characterId: null },
    );
    if (item.equippedSlot && item.characterId) {
      await syncEquippedCharacterState(item.characterId);
      io.to(room.id).emit('characters:changed', {
        characterId: item.characterId,
        reason: 'equipment-updated',
      });
    }
    broadcastInventoryChanged(room, 'updated');
    res.json({ item });
  }),
);

app.post(
  '/api/rooms/:id/inventory/items/:itemId/equip',
  requireParticipantOrGm,
  asyncHandler(async (req, res) => {
    const { room, participant, gmReader } = getParticipantContext(req);
    const item = await equipInventoryItem(
      room,
      req.params.itemId,
      inventoryActorFromContext(participant, gmReader),
    );
    broadcastInventoryChanged(room, 'equipped');
    if (item.characterId) {
      io.to(room.id).emit('characters:changed', {
        characterId: item.characterId,
        reason: 'equipment-updated',
      });
    }
    res.json({ item });
  }),
);

app.post(
  '/api/rooms/:id/inventory/items/:itemId/unequip',
  requireParticipantOrGm,
  asyncHandler(async (req, res) => {
    const { room, participant, gmReader } = getParticipantContext(req);
    const item = await unequipInventoryItem(
      room,
      req.params.itemId,
      inventoryActorFromContext(participant, gmReader),
    );
    broadcastInventoryChanged(room, 'unequipped');
    if (item.characterId) {
      io.to(room.id).emit('characters:changed', {
        characterId: item.characterId,
        reason: 'equipment-updated',
      });
    }
    res.json({ item });
  }),
);

app.delete(
  '/api/rooms/:id/inventory/items/:itemId',
  requireParticipantOrGm,
  asyncHandler(async (req, res) => {
    const { room, participant, gmReader } = getParticipantContext(req);
    const item = await deleteInventoryItem(
      room,
      req.params.itemId,
      inventoryActorFromContext(participant, gmReader),
    );
    broadcastInventoryChanged(room, 'deleted');
    res.json({ ok: true, item });
  }),
);

app.post(
  '/api/rooms/:id/inventory/items/:itemId/transfer',
  requireParticipantOrGm,
  asyncHandler(async (req, res) => {
    const { room, participant, gmReader } = getParticipantContext(req);
    const item = await transferInventoryItem(
      room,
      req.params.itemId,
      req.body,
      inventoryActorFromContext(participant, gmReader),
    );
    broadcastInventoryChanged(room, 'transferred');
    res.json({ item });
  }),
);

app.put(
  '/api/rooms/:id/character',
  requireParticipant,
  asyncHandler(async (req, res) => {
    const { room, participant } = getParticipantContext(req);
    if (!participant) {
      res.status(401).json({
        error: 'Join the session before choosing a character.',
      });
      return;
    }

    const raw = req.body?.characterId;
    const previousCharacterId = participant.character?.id ?? null;

    if (raw === null || raw === undefined || raw === '') {
      const updated = await clearParticipantCharacter(room, participant.id);
      broadcastParticipantsAndTokens(room);

      if (previousCharacterId) {
        io.to(room.id).emit('characters:changed', {
          characterId: previousCharacterId,
          reason: 'updated',
        });
      }

      res.json({ participant: publicParticipant(updated), character: null });
      return;
    }

    if (typeof raw !== 'string') {
      res.status(400).json({ error: 'Choose a valid character.' });
      return;
    }

    const { participant: updated, character } = await setParticipantCharacter(
      room,
      participant.id,
      raw,
    );

    broadcastParticipantsAndTokens(room);

    if (previousCharacterId && previousCharacterId !== character.id) {
      io.to(room.id).emit('characters:changed', {
        characterId: previousCharacterId,
        reason: 'updated',
      });
    }
    io.to(room.id).emit('characters:changed', {
      characterId: character.id,
      reason: 'updated',
    });

    res.json({ participant: publicParticipant(updated), character });
  }),
);

app.delete(
  '/api/rooms/:id/character',
  requireParticipant,
  asyncHandler(async (req, res) => {
    const { room, participant } = getParticipantContext(req);
    if (!participant) {
      res.status(401).json({
        error: 'Join the session before choosing a character.',
      });
      return;
    }

    const previousCharacterId = participant.character?.id ?? null;
    const updated = await clearParticipantCharacter(room, participant.id);
    broadcastParticipantsAndTokens(room);

    if (previousCharacterId) {
      io.to(room.id).emit('characters:changed', {
        characterId: previousCharacterId,
        reason: 'updated',
      });
    }

    res.json({ ok: true, participant: publicParticipant(updated) });
  }),
);

app.get('/api/rooms/:id', (req, res) => {
  const room = getActiveRoom();
  if (!room || room.id !== req.params.id || room.ended) {
    res.status(404).json({ error: 'Session not found or already ended.' });
    return;
  }
  res.json({ room: publicRoom(room) });
});

app.post(
  '/api/rooms/:id/join',
  asyncHandler(async (req, res) => {
    const room = getActiveRoom();
    if (!room || room.id !== req.params.id || room.ended) {
      res.status(404).json({ error: 'Session not found or already ended.' });
      return;
    }

    const pin = String(req.body?.pin || '').trim();
    if (pin !== room.pin) {
      res.status(401).json({ error: 'Incorrect PIN.' });
      return;
    }

    try {
      const name = String(req.body?.name || '');
      const color = String(req.body?.color || '');
      const shape = req.body?.shape;
      const { token } = await addParticipant(room, name, color, shape);
      broadcastRoomTokens(io, room);
      res.json({ participantToken: token, room: publicRoom(room) });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Could not join.',
      });
    }
  }),
);

app.delete(
  '/api/rooms/:id/participants/:participantId',
  requireGm,
  asyncHandler(async (req, res) => {
    const room = getActiveRoom();
    if (!room || room.id !== req.params.id || room.ended) {
      res.status(404).json({ error: 'Session not found or already ended.' });
      return;
    }

    try {
      const participant = await removeParticipant(
        room,
        req.params.participantId,
      );
      const target = participant.socketId
        ? io.sockets.sockets.get(participant.socketId)
        : undefined;

      if (target) {
        target.leave(room.id);
        target.emit('participant:kicked', {
          participantId: participant.id,
          name: participant.name,
        });
        setTimeout(() => target.disconnect(true), 200);
      }

      io.to(room.id).emit('participants:update', {
        participants: publicParticipants(room),
        gmConnected: Boolean(room.gmSocketId),
      });
      broadcastRoomTokens(io, room);
      io.to(room.id).emit('pointer:end', { participantId: participant.id });

      res.json({
        ok: true,
        room: publicRoom(room, { includeAdversaryState: true }),
      });
    } catch (error) {
      res.status(400).json({
        error:
          error instanceof Error
            ? error.message
            : 'Could not remove that player.',
      });
    }
  }),
);

app.post(
  '/api/rooms/:id/end',
  requireGm,
  asyncHandler(async (req, res) => {
    const room = await endRoom(req.params.id);
    if (!room) {
      res.status(404).json({ error: 'Session not found or already ended.' });
      return;
    }
    clearRoomLevelUpDrafts(room.id);
    io.to(room.id).emit('session:ended');
    io.socketsLeave(room.id);
    io.socketsLeave(`${room.id}:gm`);
    res.json({ ok: true });
  }),
);

app.get(
  '/uploads/:filename',
  asyncHandler(async (req, res) => {
    const filename = String(req.params.filename ?? '');
    const image = await getImage(filename);
    if (!image) {
      res.status(404).end();
      return;
    }
    res.setHeader('Content-Type', image.contentType);
    res.setHeader('Cache-Control', IMAGE_CACHE_CONTROL);
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    if (image.contentLength !== undefined) {
      res.setHeader('Content-Length', String(image.contentLength));
    }
    image.body.on('error', (error) => {
      console.error('Image stream failed.', error);
      if (!res.headersSent) {
        res.status(502).end();
      } else {
        res.destroy();
      }
    });
    image.body.pipe(res);
  }),
);

const clientDist = path.resolve('dist/client');
if (existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req: Request, res: Response, next: NextFunction) => {
    if (
      req.path.startsWith('/api') ||
      req.path.startsWith('/uploads') ||
      req.path.startsWith('/socket.io')
    ) {
      next();
      return;
    }
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use(
  (error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (error instanceof CharacterValidationError) {
      res.status(422).json({
        error: error.errors[0] ?? 'Invalid character data.',
        errors: error.errors,
      });
      return;
    }
    if (error instanceof CharacterServiceError) {
      res.status(error.status).json({ error: error.message });
      return;
    }
    if (error instanceof InventoryServiceError) {
      res.status(error.status).json({ error: error.message });
      return;
    }
    if (error instanceof EquipmentServiceError) {
      res.status(error.status).json({ error: error.message });
      return;
    }
    if (error instanceof LevelUpServiceError) {
      res.status(error.status).json({
        error: error.message,
        errors: error.errors,
      });
      return;
    }
    if (error instanceof ImageStorageError) {
      if (error.cause) console.error('Image storage error.', error.cause);
      res.status(error.status).json({ error: error.message });
      return;
    }
    if (error instanceof multer.MulterError) {
      res.status(400).json({ error: error.message });
      return;
    }
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: 'Unexpected server error.' });
  },
);

async function start(): Promise<void> {
  validateDaggerheartCatalog();
  await runMigrations();
  await initializePendingCharacterEquipment();
  await resyncAllCharacterDerivedStats();
  await hydrateActiveRoom();

  httpServer.listen(PORT, () => {
    console.log(`GMTool alpha server listening on http://localhost:${PORT}`);
    if (isDefaultPassphrase()) {
      console.warn(
        'Using the default GM passphrase "gm-alpha". Set GM_PASSPHRASE in .env.',
      );
    }
  });
}

let shuttingDown = false;

async function shutdown(signal: string): Promise<void> {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`Received ${signal}. Shutting down.`);

  const forceExit = setTimeout(() => {
    console.error('Shutdown timed out.');
    process.exit(1);
  }, 5000);
  forceExit.unref();

  io.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));

void start().catch(async (error: unknown) => {
  console.error('GMTool alpha failed to start.', error);
  await pool.end();
  process.exitCode = 1;
});
