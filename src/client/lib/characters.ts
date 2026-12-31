import {
  CHARACTER_TRAIT_KEYS,
  CHARACTER_TRAIT_SPREAD,
  CharacterValidationError,
  DAGGERHEART_CATALOG,
  PHASE_ONE_CATALOG,
  cloneProgression,
  cloneExperiences,
  createDefaultProgression,
  deriveCharacterSheet,
  isValidTraitSpread,
  validateCharacterInput,
} from '../../shared/daggerheart';
import type {
  CampaignCharacter,
  CharacterEquipment,
  CharacterExperience,
  CharacterInput,
  CharacterProgression,
  CharacterTraits,
  DaggerheartAncestry,
  DaggerheartClass,
  DaggerheartCommunity,
  DaggerheartDomainCard,
  DerivedCharacterSheet,
} from '../../shared/daggerheart/types';

export interface CharacterDraft {
  name: string;
  pronouns: string;
  classId: string;
  subclassId: string;
  ancestryId: string;
  communityId: string;
  level: number;
  proficiency: number;
  traits: CharacterTraits;
  experiences: CharacterExperience[];
  equipment: CharacterEquipment;
  domainCardIds: string[];
  domainLoadoutIds: string[];
  domainVaultIds: string[];
  progression: CharacterProgression;
  imageUrl: string | null;
  selectable: boolean;
}

export interface DraftValidation {
  errors: string[];
  input?: CharacterInput;
  sheet?: DerivedCharacterSheet;
}

export function enabledClasses(): DaggerheartClass[] {
  return DAGGERHEART_CATALOG.classes.filter((entry) =>
    PHASE_ONE_CATALOG.classIds.includes(entry.id),
  );
}

export function enabledAncestries(): DaggerheartAncestry[] {
  return DAGGERHEART_CATALOG.ancestries.filter((entry) =>
    PHASE_ONE_CATALOG.ancestryIds.includes(entry.id),
  );
}

export function enabledCommunities(): DaggerheartCommunity[] {
  return DAGGERHEART_CATALOG.communities.filter((entry) =>
    PHASE_ONE_CATALOG.communityIds.includes(entry.id),
  );
}

export function classDomainCards(classId: string): DaggerheartDomainCard[] {
  const classRecord = DAGGERHEART_CATALOG.classes.find(
    (entry) => entry.id === classId,
  );
  if (!classRecord) return [];

  return DAGGERHEART_CATALOG.cards.filter(
    (card) =>
      PHASE_ONE_CATALOG.cardIds.includes(card.id) &&
      card.level === 1 &&
      classRecord.domains.includes(card.domainId),
  );
}

export function defaultDomainCards(classId: string): string[] {
  const cards = classDomainCards(classId);
  const classRecord = DAGGERHEART_CATALOG.classes.find(
    (entry) => entry.id === classId,
  );
  if (!classRecord) return [];

  return classRecord.domains
    .map((domainId) => cards.find((card) => card.domainId === domainId)?.id)
    .filter((id): id is string => Boolean(id));
}

export function createEmptyCharacterDraft(): CharacterDraft {
  const classRecord = enabledClasses()[0];
  const ancestry = enabledAncestries()[0];
  const community = enabledCommunities()[0];

  if (!classRecord || !ancestry || !community) {
    throw new Error('The phase-one character catalog is incomplete.');
  }

  const domainCardIds = defaultDomainCards(classRecord.id);
  return {
    name: '',
    pronouns: '',
    classId: classRecord.id,
    subclassId: classRecord.subclassIds[0],
    ancestryId: ancestry.id,
    communityId: community.id,
    level: 1,
    proficiency: 1,
    traits: { ...classRecord.suggestedTraits },
    experiences: [
      { name: '', modifier: 2 },
      { name: '', modifier: 2 },
    ],
    equipment: { ...classRecord.suggestedEquipment },
    domainCardIds,
    domainLoadoutIds: [...domainCardIds],
    domainVaultIds: [],
    progression: createDefaultProgression(),
    imageUrl: null,
    selectable: true,
  };
}

export function characterToDraft(character: CampaignCharacter): CharacterDraft {
  return {
    name: character.name,
    pronouns: character.pronouns ?? '',
    classId: character.classId,
    subclassId: character.subclassId,
    ancestryId: character.ancestryId,
    communityId: character.communityId,
    level: character.level,
    proficiency: character.proficiency,
    traits: editableTraits(character),
    experiences: cloneExperiences(character.experiences),
    equipment: { ...character.equipment },
    domainCardIds: [...character.domainCardIds],
    domainLoadoutIds: [...character.domainLoadoutIds],
    domainVaultIds: [...character.domainVaultIds],
    progression: cloneProgression(character.progression),
    imageUrl: character.imageUrl,
    selectable: character.selectable,
  };
}

/**
 * Traits loaded for editing must be swap-able into the required level-1
 * spread. Higher-level characters keep their advancement-adjusted traits.
 */
function editableTraits(character: CampaignCharacter): CharacterTraits {
  if (
    character.level > 1 ||
    character.progression.records.length > 0 ||
    isValidTraitSpread(character.traits)
  ) {
    return { ...character.traits };
  }

  const classRecord = characterClass(character);
  if (classRecord && isValidTraitSpread(classRecord.suggestedTraits)) {
    return { ...classRecord.suggestedTraits };
  }

  return CHARACTER_TRAIT_KEYS.reduce(
    (traits, trait, index) => ({
      ...traits,
      [trait]: CHARACTER_TRAIT_SPREAD[index],
    }),
    {} as CharacterTraits,
  );
}

export function draftToInput(draft: CharacterDraft): CharacterInput {
  return {
    name: draft.name.trim(),
    pronouns: draft.pronouns.trim() || null,
    classId: draft.classId,
    subclassId: draft.subclassId,
    ancestryId: draft.ancestryId,
    communityId: draft.communityId,
    level: draft.level,
    proficiency: draft.proficiency,
    traits: { ...draft.traits },
    experiences: draft.experiences.map((entry) => ({
      name: entry.name.trim(),
      modifier: entry.modifier,
      ...(entry.bonuses && entry.bonuses.length > 0
        ? { bonuses: entry.bonuses.map((bonus) => ({ ...bonus })) }
        : {}),
    })),
    domainCardIds: [...draft.domainCardIds],
    equipment: { ...draft.equipment },
    domainLoadoutIds: [...draft.domainLoadoutIds],
    domainVaultIds: [...draft.domainVaultIds],
    progression: cloneProgression(draft.progression),
    imageUrl: draft.imageUrl,
  };
}

/** Converts a stored character back to a complete update payload. */
export function characterToInput(character: CampaignCharacter): CharacterInput {
  return {
    name: character.name,
    pronouns: character.pronouns,
    classId: character.classId,
    subclassId: character.subclassId,
    ancestryId: character.ancestryId,
    communityId: character.communityId,
    level: character.level,
    proficiency: character.proficiency,
    traits: { ...character.traits },
    experiences: cloneExperiences(character.experiences),
    domainCardIds: [...character.domainCardIds],
    equipment: { ...character.equipment },
    domainLoadoutIds: [...character.domainLoadoutIds],
    domainVaultIds: [...character.domainVaultIds],
    progression: cloneProgression(character.progression),
    imageUrl: character.imageUrl,
  };
}

export function validateDraft(
  draft: CharacterDraft,
  options: { allowAdvanced?: boolean } = {},
): DraftValidation {
  try {
    const input = validateCharacterInput(
      draftToInput(draft),
      undefined,
      undefined,
      options,
    );
    return {
      errors: [],
      input,
      sheet: deriveCharacterSheet(input),
    };
  } catch (error) {
    if (error instanceof CharacterValidationError) {
      return { errors: error.errors };
    }
    return {
      errors: [error instanceof Error ? error.message : 'Invalid character.'],
    };
  }
}

export function characterClass(
  character: { classId: string },
): DaggerheartClass | undefined {
  return DAGGERHEART_CATALOG.classes.find(
    (entry) => entry.id === character.classId,
  );
}

export function characterSubclass(character: { subclassId: string }) {
  return DAGGERHEART_CATALOG.subclasses.find(
    (entry) => entry.id === character.subclassId,
  );
}

export function characterAncestry(character: { ancestryId: string }) {
  return DAGGERHEART_CATALOG.ancestries.find(
    (entry) => entry.id === character.ancestryId,
  );
}

export function characterCommunity(character: { communityId: string }) {
  return DAGGERHEART_CATALOG.communities.find(
    (entry) => entry.id === character.communityId,
  );
}

export function characterSummaryLine(character: {
  classId: string;
  subclassId: string;
  ancestryId: string;
  communityId: string;
}): string {
  return [
    characterClass(character)?.name,
    characterSubclass(character)?.name,
    characterAncestry(character)?.name,
    characterCommunity(character)?.name,
  ]
    .filter(Boolean)
    .join(' · ');
}
