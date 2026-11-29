import { useEffect, useState } from 'react';
import type { CampaignCharacter } from '../../shared/daggerheart/types';
import type { Role } from '../../shared/types';
import { ApiError, api } from './api';
import { participantApi } from './participantApi';
import { getParticipantToken } from './storage';

export interface RoomCharacterState {
  character: CampaignCharacter | null;
  loading: boolean;
  error: string | null;
}

const IDLE: RoomCharacterState = {
  character: null,
  loading: false,
  error: null,
};

/**
 * Loads one character sheet for a live room.
 *
 * A player reads through their participant token; a GM reads through the GM
 * cookie. `refreshKey` is bumped when the room broadcasts `characters:changed`,
 * and `active` re-runs the fetch when a drawer opens.
 */
export function useRoomCharacter(
  roomId: string,
  characterId: string | null,
  role: Role,
  refreshKey = 0,
  active = true,
): RoomCharacterState {
  const [state, setState] = useState<RoomCharacterState>(IDLE);

  useEffect(() => {
    if (!active || !characterId) {
      setState(IDLE);
      return;
    }

    let cancelled = false;
    setState((previous) => ({
      character:
        previous.character?.id === characterId ? previous.character : null,
      loading: true,
      error: null,
    }));

    const path = `/api/rooms/${roomId}/characters/${characterId}`;
    const token = role === 'player' ? getParticipantToken(roomId) : null;
    const request = token
      ? participantApi<{ character: CampaignCharacter }>(token, path)
      : api<{ character: CampaignCharacter }>(path);

    request
      .then((response) => {
        if (cancelled) return;
        setState({
          character: response.character,
          loading: false,
          error: null,
        });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setState({
          character: null,
          loading: false,
          error:
            error instanceof ApiError
              ? error.message
              : 'Could not load the character sheet.',
        });
      });

    return () => {
      cancelled = true;
    };
  }, [roomId, characterId, role, refreshKey, active]);

  return state;
}
