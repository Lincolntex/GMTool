import type { NextFunction, Request, Response } from 'express';
import { isGmRequest } from './auth';
import {
  findParticipantByToken,
  getActiveRoom,
  type Room,
  type ServerParticipant,
} from './rooms';

export interface ParticipantContext {
  room: Room;
  participant: ServerParticipant | null;
  gmReader: boolean;
}

type ContextRequest = Request & {
  participantContext?: ParticipantContext;
};

export function getParticipantContext(req: Request): ParticipantContext {
  const context = (req as ContextRequest).participantContext;
  if (!context) {
    throw new Error('Participant context is missing.');
  }
  return context;
}

function loadRoom(req: Request, res: Response): Room | null {
  const room = getActiveRoom();
  if (!room || room.id !== req.params.id) {
    res.status(404).json({ error: 'Session not found or already ended.' });
    return null;
  }
  if (room.ended) {
    res.status(409).json({ error: 'This session has ended.' });
    return null;
  }
  return room;
}

function participantFromRequest(
  req: Request,
  room: Room,
): ServerParticipant | null {
  const token = req.header('x-participant-token') ?? undefined;
  return findParticipantByToken(room, token);
}

export function requireParticipant(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const room = loadRoom(req, res);
  if (!room) return;

  const participant = participantFromRequest(req, room);
  if (!participant) {
    res.status(401).json({
      error: 'Join the session before choosing a character.',
    });
    return;
  }

  (req as ContextRequest).participantContext = {
    room,
    participant,
    gmReader: false,
  };
  next();
}

export function requireParticipantOrGm(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const room = loadRoom(req, res);
  if (!room) return;

  // A valid participant token is the most specific identity. This lets a GM
  // who joined the table (or is testing in the same browser) see the player
  // view and its selectable-only rules.
  const participant = participantFromRequest(req, room);
  if (participant) {
    (req as ContextRequest).participantContext = {
      room,
      participant,
      gmReader: false,
    };
    next();
    return;
  }

  if (isGmRequest(req)) {
    (req as ContextRequest).participantContext = {
      room,
      participant: null,
      gmReader: true,
    };
    next();
    return;
  }

  res.status(401).json({
    error: 'Join the session before choosing a character.',
  });
}
