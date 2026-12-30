import type { CampaignCharacter } from '../src/shared/daggerheart/types';
import type { CharacterListItem } from '../src/shared/types';
import {
  CharacterServiceError,
  getCampaignCharacter,
  listCampaignCharacters,
} from './characters';
import type { Room } from './rooms';

export async function listRoomCharacters(
  room: Room,
  includeNonSelectable: boolean,
): Promise<CharacterListItem[]> {
  if (!room.campaignId) return [];

  const characters = await listCampaignCharacters(room.campaignId);
  const visible = includeNonSelectable
    ? characters
    : characters.filter((character) => character.selectable);

  const assignments = new Map<
    string,
    { participantId: string; participantName: string }
  >();
  for (const participant of room.participants.values()) {
    if (participant.character) {
      assignments.set(participant.character.id, {
        participantId: participant.id,
        participantName: participant.name,
      });
    }
  }

  return visible.map((character) => ({
    id: character.id,
    name: character.name,
    classId: character.classId,
    subclassId: character.subclassId,
    ancestryId: character.ancestryId,
    communityId: character.communityId,
    imageUrl: character.imageUrl,
    source: character.source,
    level: character.level,
    proficiency: character.proficiency,
    pendingLevelUps: character.pendingLevelUps ?? [],
    assignedTo: assignments.get(character.id) ?? null,
  }));
}

export async function getRoomCharacter(
  room: Room,
  characterId: string,
): Promise<CampaignCharacter | null> {
  if (!room.campaignId) return null;

  try {
    return await getCampaignCharacter(room.campaignId, characterId);
  } catch (error) {
    if (error instanceof CharacterServiceError && error.status === 403) {
      return null;
    }
    throw error;
  }
}
