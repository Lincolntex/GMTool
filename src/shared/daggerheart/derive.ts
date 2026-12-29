import {
  DAGGERHEART_CATALOG,
  PHASE_ONE_CATALOG,
  findAncestry,
  findClass,
  findCommunity,
  findSubclass,
  proficiencyForLevel,
} from './catalog';
import {
  deriveEquippedCharacterStats,
  equipmentNamesFromEquipped,
  suggestedEquippedItems,
} from './equipment';
import type {
  CharacterExperience,
  CharacterFeature,
  CharacterInput,
  CharacterTrait,
  CharacterTraits,
  DaggerheartCatalog,
  DerivedCharacterSheet,
  EquippedItems,
  PhaseOneCatalog,
} from './types';

export const CHARACTER_TRAIT_KEYS: readonly CharacterTrait[] = [
  'agility',
  'strength',
  'finesse',
  'instinct',
  'presence',
  'knowledge',
];

/** The only trait distribution a saved character may have. */
export const CHARACTER_TRAIT_SPREAD: readonly number[] = [2, 1, 1, 0, 0, -1];

export const TRAIT_SPREAD_ERROR =
  'Assign one trait +2, two traits +1, two traits +0, and one trait -1.';

export function isValidTraitSpread(traits: CharacterTraits): boolean {
  const values = CHARACTER_TRAIT_KEYS.map((trait) => traits[trait]).sort(
    (left, right) => right - left,
  );
  return values.every((value, index) => value === CHARACTER_TRAIT_SPREAD[index]);
}

const CHARACTER_IMAGE_URL_PATTERN =
  /^\/uploads\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg|webp)$/i;

const PHASE_ONE_STRESS_MAX = 6;
const PHASE_ONE_HOPE_MAX = 6;
const PHASE_ONE_HOPE_START = 2;
const PHASE_ONE_EXPERIENCE_MODIFIER = 2;

export class CharacterValidationError extends Error {
  readonly errors: string[];

  constructor(errors: string[]) {
    super(errors.join(' '));
    this.name = 'CharacterValidationError';
    this.errors = errors;
  }
}

export function isCharacterValidationError(
  error: unknown,
): error is CharacterValidationError {
  return error instanceof CharacterValidationError;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function emptyTraits(): CharacterTraits {
  return {
    agility: 0,
    strength: 0,
    finesse: 0,
    instinct: 0,
    presence: 0,
    knowledge: 0,
  };
}

function normalizeTraits(value: unknown, errors: string[]): CharacterTraits {
  const traits = emptyTraits();

  if (!isRecord(value)) {
    errors.push('Traits are required.');
    return traits;
  }

  let parsed = true;

  for (const trait of CHARACTER_TRAIT_KEYS) {
    const amount = value[trait];
    if (typeof amount !== 'number' || !Number.isInteger(amount)) {
      errors.push(`Trait ${trait} must be an integer.`);
      parsed = false;
      continue;
    }
    if (amount < -1 || amount > 2) {
      errors.push(`Trait ${trait} must be between -1 and +2.`);
      parsed = false;
      continue;
    }
    traits[trait] = amount;
  }

  if (parsed && !isValidTraitSpread(traits)) {
    errors.push(TRAIT_SPREAD_ERROR);
  }

  return traits;
}

function normalizeExperiences(
  value: unknown,
  errors: string[],
): CharacterExperience[] {
  if (value === undefined) return [];

  if (!Array.isArray(value)) {
    errors.push('Experiences must be a list.');
    return [];
  }

  if (value.length > 2) {
    errors.push('A character can have at most two experiences.');
  }

  const experiences: CharacterExperience[] = [];
  const seen = new Set<string>();

  for (const [index, entry] of value.slice(0, 2).entries()) {
    if (!isRecord(entry)) {
      errors.push(`Experience ${index + 1} must be an object.`);
      continue;
    }

    const name = typeof entry.name === 'string' ? entry.name.trim() : '';
    if (name.length < 1 || name.length > 60) {
      errors.push(`Experience ${index + 1} must have a name of 1 to 60 characters.`);
    } else if (seen.has(name.toLowerCase())) {
      errors.push('Experience names must be different.');
    } else {
      seen.add(name.toLowerCase());
    }

    if (entry.modifier !== PHASE_ONE_EXPERIENCE_MODIFIER) {
      errors.push('Experience modifiers are fixed at +2 in phase one.');
    }

    experiences.push({ name, modifier: PHASE_ONE_EXPERIENCE_MODIFIER });
  }

  return experiences;
}

function normalizeDomainCardIds(value: unknown, errors: string[]): string[] {
  if (!Array.isArray(value)) {
    errors.push('Choose two domain cards.');
    return [];
  }

  const ids: string[] = [];
  for (const entry of value) {
    if (typeof entry !== 'string' || entry.trim() === '') {
      errors.push('Domain card ids must be strings.');
      continue;
    }
    if (ids.includes(entry)) {
      errors.push('Choose two different domain cards.');
      continue;
    }
    ids.push(entry);
  }

  if (ids.length !== 2) {
    errors.push('Choose exactly two domain cards.');
  }

  return ids;
}

/** Exported so image-only updates can validate without a full character input. */
export function isValidCharacterImageUrl(value: unknown): boolean {
  return typeof value === 'string' && CHARACTER_IMAGE_URL_PATTERN.test(value);
}

function normalizeImageUrl(value: unknown, errors: string[]): string | null {
  if (value === undefined || value === null || value === '') return null;

  if (
    typeof value !== 'string' ||
    !CHARACTER_IMAGE_URL_PATTERN.test(value)
  ) {
    errors.push('Character image must be an uploaded PNG, JPEG, or WebP file.');
    return null;
  }

  return value;
}

function normalizeId(
  value: unknown,
  label: string,
  errors: string[],
): string {
  if (typeof value !== 'string' || value.trim() === '') {
    errors.push(`${label} is required.`);
    return '';
  }
  return value;
}

/**
 * Validates and normalizes untrusted character input against the enabled
 * catalog. Throws `CharacterValidationError` with every problem it found.
 */
export function validateCharacterInput(
  value: unknown,
  catalog: DaggerheartCatalog = DAGGERHEART_CATALOG,
  enabled: PhaseOneCatalog = PHASE_ONE_CATALOG,
): CharacterInput {
  if (!isRecord(value)) {
    throw new CharacterValidationError(['Character data must be an object.']);
  }

  const errors: string[] = [];

  const name = typeof value.name === 'string' ? value.name.trim() : '';
  if (name.length < 1 || name.length > 60) {
    errors.push('Name must be between 1 and 60 characters.');
  }

  let pronouns: string | null = null;
  if (value.pronouns !== undefined && value.pronouns !== null) {
    if (typeof value.pronouns !== 'string') {
      errors.push('Pronouns must be text.');
    } else {
      const trimmed = value.pronouns.trim();
      if (trimmed.length > 40) {
        errors.push('Pronouns must be 40 characters or fewer.');
      }
      pronouns = trimmed.length > 0 ? trimmed : null;
    }
  }

  const level = value.level === undefined ? 1 : value.level;
  if (level !== 1) {
    errors.push('Level must be 1 in phase one.');
  }

  const traits = normalizeTraits(value.traits, errors);
  const experiences = normalizeExperiences(value.experiences, errors);
  const domainCardIds = normalizeDomainCardIds(value.domainCardIds, errors);
  const imageUrl = normalizeImageUrl(value.imageUrl, errors);

  const classId = normalizeId(value.classId, 'Class', errors);
  const subclassId = normalizeId(value.subclassId, 'Subclass', errors);
  const ancestryId = normalizeId(value.ancestryId, 'Ancestry', errors);
  const communityId = normalizeId(value.communityId, 'Community', errors);

  const classRecord = catalog.classes.find((entry) => entry.id === classId);
  if (!classRecord) {
    errors.push('Choose a valid class.');
  } else if (!enabled.classIds.includes(classRecord.id)) {
    errors.push('That class is not available in phase one.');
  }

  const subclassRecord = catalog.subclasses.find(
    (entry) => entry.id === subclassId,
  );
  if (!subclassRecord) {
    errors.push('Choose a valid subclass.');
  } else if (classRecord && subclassRecord.classId !== classRecord.id) {
    errors.push('The subclass must belong to the chosen class.');
  } else if (classRecord && !classRecord.subclassIds.includes(subclassRecord.id)) {
    errors.push('That subclass is not available for the chosen class.');
  }

  const ancestryRecord = catalog.ancestries.find(
    (entry) => entry.id === ancestryId,
  );
  if (!ancestryRecord) {
    errors.push('Choose a valid ancestry.');
  } else if (!enabled.ancestryIds.includes(ancestryRecord.id)) {
    errors.push('That ancestry is not available in phase one.');
  }

  const communityRecord = catalog.communities.find(
    (entry) => entry.id === communityId,
  );
  if (!communityRecord) {
    errors.push('Choose a valid community.');
  } else if (!enabled.communityIds.includes(communityRecord.id)) {
    errors.push('That community is not available in phase one.');
  }

  for (const cardId of domainCardIds) {
    const card = catalog.cards.find((entry) => entry.id === cardId);
    if (!card) {
      errors.push('Choose a valid domain card.');
      continue;
    }
    if (!enabled.cardIds.includes(card.id)) {
      errors.push(`${card.name} is not available in phase one.`);
      continue;
    }
    if (card.level !== 1) {
      errors.push(`${card.name} is not a level-1 card.`);
    }
    if (classRecord && !classRecord.domains.includes(card.domainId)) {
      errors.push(
        `${card.name} does not belong to the chosen class's domains.`,
      );
    }
  }

  if (errors.length > 0) {
    throw new CharacterValidationError(errors);
  }

  if (
    !classRecord ||
    !subclassRecord ||
    !ancestryRecord ||
    !communityRecord
  ) {
    throw new CharacterValidationError(['Character data is incomplete.']);
  }

  return {
    name,
    pronouns,
    classId: classRecord.id,
    subclassId: subclassRecord.id,
    ancestryId: ancestryRecord.id,
    communityId: communityRecord.id,
    level: 1,
    traits,
    experiences,
    domainCardIds,
    imageUrl,
  };
}

/**
 * Builds the phase-one sheet from a validated character input.
 *
 * Phase one applies class starting numbers and the class's suggested armor.
 * Ancestry, community, armor, and card feature text is shown on the sheet but
 * their situational rules are not automated yet.
 */
export function deriveCharacterSheet(
  input: CharacterInput,
  equippedOverride?: EquippedItems,
): DerivedCharacterSheet {
  const classRecord = findClass(input.classId);
  if (!classRecord) {
    throw new Error(`Unknown class id: ${input.classId}`);
  }

  const ancestry = findAncestry(input.ancestryId);
  if (!ancestry) {
    throw new Error(`Unknown ancestry id: ${input.ancestryId}`);
  }

  const community = findCommunity(input.communityId);
  if (!community) {
    throw new Error(`Unknown community id: ${input.communityId}`);
  }

  const subclass = findSubclass(input.subclassId);
  if (!subclass) {
    throw new Error(`Unknown subclass id: ${input.subclassId}`);
  }

  const suggestedEquipment = { ...classRecord.suggestedEquipment };
  const equipped =
    equippedOverride ?? suggestedEquippedItems(suggestedEquipment);
  const equippedStats = deriveEquippedCharacterStats({
    startingEvasion: classRecord.startingEvasion,
    level: input.level,
    baseTraits: input.traits,
    equipped,
  });
  const armorName = equipped.armor?.name ?? 'No armor equipped';

  const features: CharacterFeature[] = [
    {
      name: classRecord.hopeFeature.name,
      source: `Class: ${classRecord.name}`,
      summary: classRecord.hopeFeature.summary,
    },
    ...classRecord.classFeatures.map((feature) => ({
      name: feature.name,
      source: `Class: ${classRecord.name}`,
      summary: feature.summary,
    })),
    ...ancestry.features.map((feature) => ({
      name: feature.name,
      source: `Ancestry: ${ancestry.name}`,
      summary: feature.summary,
    })),
    ...community.features.map((feature) => ({
      name: feature.name,
      source: `Community: ${community.name}`,
      summary: feature.summary,
    })),
  ];

  return {
    ruleset: classRecord.ruleset,
    level: input.level,
    evasion: equippedStats.evasion,
    damageThresholds: equippedStats.damageThresholds,
    proficiency: proficiencyForLevel(input.level),
    hp: { current: classRecord.startingHp, max: classRecord.startingHp },
    stress: { current: 0, max: PHASE_ONE_STRESS_MAX },
    hope: {
      current: PHASE_ONE_HOPE_START,
      max: PHASE_ONE_HOPE_MAX,
    },
    armor: {
      current: equippedStats.armorScore,
      max: equippedStats.armorScore,
      name: armorName,
    },
    traits: { ...input.traits },
    experiences: input.experiences.map((experience) => ({ ...experience })),
    equipment: equippedOverride
      ? equipmentNamesFromEquipped(equipped)
      : suggestedEquipment,
    domainCardIds: [...input.domainCardIds],
    features,
  };
}
