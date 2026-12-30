import type {
  LevelUpDraft,
  SharedLevelUpDraft,
} from '../src/shared/daggerheart/levelUpDraft';
import type { AdvancementKind } from '../src/shared/daggerheart/types';

const drafts = new Map<string, SharedLevelUpDraft>();

function draftKey(roomId: string, characterId: string): string {
  return `${roomId}:${characterId}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Accepts the untrusted collaborative draft payload and keeps the known
 * fields with safe defaults. The client remains responsible for validation
 * before submitting the completed level-up.
 */
export function sanitizeLevelUpDraft(raw: unknown): LevelUpDraft | null {
  if (!isRecord(raw)) return null;
  const level = Number(raw.level);
  const step = Number(raw.step);
  if (
    !Number.isInteger(level) ||
    level < 2 ||
    level > 10 ||
    ![0, 1, 2, 3].includes(step)
  ) {
    return null;
  }
  const activeRaw = isRecord(raw.activeOption)
    ? raw.activeOption
    : null;
  const activeOption =
    activeRaw &&
    typeof activeRaw.kind === 'string' &&
    [2, 3, 4].includes(Number(activeRaw.tier))
      ? {
          kind: activeRaw.kind as AdvancementKind,
          tier: Number(activeRaw.tier) as 2 | 3 | 4,
        }
      : null;
  const domainRaw = isRecord(raw.domainDraft) ? raw.domainDraft : {};
  const multiclassRaw = isRecord(raw.multiclassDraft)
    ? raw.multiclassDraft
    : {};
  const stringArray = (value: unknown): string[] =>
    Array.isArray(value)
      ? value.filter((entry): entry is string => typeof entry === 'string')
      : [];
  return {
    level,
    step: step as LevelUpDraft['step'],
    newExperienceName:
      typeof raw.newExperienceName === 'string'
        ? raw.newExperienceName.slice(0, 60)
        : '',
    advancements: Array.isArray(raw.advancements)
      ? raw.advancements
          .filter(isRecord)
          .slice(0, 2)
          .map((choice) => choice as unknown as LevelUpDraft['advancements'][number])
      : [],
    activeOption,
    traitDraft: stringArray(raw.traitDraft).slice(0, 2) as LevelUpDraft['traitDraft'],
    experienceDraft: stringArray(raw.experienceDraft).slice(0, 2),
    domainDraft: {
      cardId:
        typeof domainRaw.cardId === 'string' ? domainRaw.cardId : '',
      location: domainRaw.location === 'loadout' ? 'loadout' : 'vault',
    },
    multiclassDraft: {
      classId:
        typeof multiclassRaw.classId === 'string'
          ? multiclassRaw.classId
          : '',
      domainId:
        typeof multiclassRaw.domainId === 'string'
          ? multiclassRaw.domainId
          : '',
      subclassId:
        typeof multiclassRaw.subclassId === 'string'
          ? multiclassRaw.subclassId
          : '',
    },
    acquiredCardId:
      typeof raw.acquiredCardId === 'string' ? raw.acquiredCardId : '',
    acquiredCardLocation:
      raw.acquiredCardLocation === 'vault' ? 'vault' : 'loadout',
    movedToVaultCardIds: stringArray(raw.movedToVaultCardIds).slice(0, 10),
    exchangeEnabled: Boolean(raw.exchangeEnabled),
    exchangeRemovedId:
      typeof raw.exchangeRemovedId === 'string'
        ? raw.exchangeRemovedId
        : '',
    exchangeAddedId:
      typeof raw.exchangeAddedId === 'string' ? raw.exchangeAddedId : '',
  };
}

export function getLevelUpDraft(
  roomId: string,
  characterId: string,
): SharedLevelUpDraft | null {
  return drafts.get(draftKey(roomId, characterId)) ?? null;
}

export function setLevelUpDraft(
  roomId: string,
  characterId: string,
  draft: LevelUpDraft,
  updatedBy: 'player' | 'gm',
): SharedLevelUpDraft {
  const key = draftKey(roomId, characterId);
  const previous = drafts.get(key);
  const state: SharedLevelUpDraft = {
    ...draft,
    revision: (previous?.revision ?? 0) + 1,
    updatedAt: Date.now(),
    updatedBy,
  };
  drafts.set(key, state);
  return state;
}

export function clearLevelUpDraft(roomId: string, characterId: string): void {
  drafts.delete(draftKey(roomId, characterId));
}

export function clearRoomLevelUpDrafts(roomId: string): void {
  const prefix = `${roomId}:`;
  for (const key of [...drafts.keys()]) {
    if (key.startsWith(prefix)) drafts.delete(key);
  }
}
