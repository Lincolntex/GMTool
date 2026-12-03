import type { Role } from '../../shared/types';

const NOTES_PREFIX = 'gmtool:session-notes:v1';

/**
 * Notes are local to this browser for now. GM notes are keyed by room, and
 * player notes by room and participant so players on the same browser do not
 * share a note field.
 */
export function sessionNotesKey(
  role: Role,
  roomId: string,
  participantId: string | null,
): string {
  if (role === 'gm') return `${NOTES_PREFIX}:gm:${roomId}`;
  return `${NOTES_PREFIX}:player:${roomId}:${participantId ?? 'local'}`;
}

export function readSessionNotes(key: string): string {
  try {
    return window.localStorage.getItem(key) ?? '';
  } catch {
    return '';
  }
}

export function writeSessionNotes(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable in private mode; notes stay in memory.
  }
}
