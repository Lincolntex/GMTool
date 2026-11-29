const PARTICIPANT_PREFIX = 'gmtool:participant:';
const LAST_CHARACTER_PREFIX = 'gmtool:last-character:';

export function participantTokenKey(roomId: string): string {
  return `${PARTICIPANT_PREFIX}${roomId}`;
}

export function getParticipantToken(roomId: string): string | null {
  return sessionStorage.getItem(participantTokenKey(roomId));
}

export function setParticipantToken(roomId: string, token: string): void {
  sessionStorage.setItem(participantTokenKey(roomId), token);
}

export function clearParticipantToken(roomId: string): void {
  sessionStorage.removeItem(participantTokenKey(roomId));
}

export function lastCharacterKey(roomId: string): string {
  return `${LAST_CHARACTER_PREFIX}${roomId}`;
}

export function getLastCharacterId(roomId: string): string | null {
  return localStorage.getItem(lastCharacterKey(roomId));
}

export function setLastCharacterId(roomId: string, characterId: string): void {
  localStorage.setItem(lastCharacterKey(roomId), characterId);
}
