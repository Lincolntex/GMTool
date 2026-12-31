import {
  DAGGERHEART_CATALOG,
  PHASE_ONE_CATALOG,
  findAncestry,
  findClass,
  findCommunity,
  findSubclass,
} from './catalog';
import {
  equipmentNamesFromEquipped,
  suggestedEquippedItems,
  type EquipmentEffects,
} from './equipment';
import { deriveCharacterSheetStats, type RollModifier } from './effects';
import {
  MASTER_OF_THE_CRAFT_CARD_ID,
  PURPOSE_DESIGN_ANCESTRY_ID,
  PURPOSE_DESIGN_BONUS_AMOUNT,
  cloneExperiences,
  isPassiveDomainCard,
  stripExperienceBonusSource,
} from './choices';
import {
  MAX_DOMAIN_LOADOUT,
  MAX_EXPERIENCES,
  MAX_HOPE,
  MAX_HP,
  MAX_LEVEL,
  MAX_PROFICIENCY,
  MAX_STRESS,
  PANICKING_ERROR,
  PROGRESSION_TRAIT_KEYS,
  createDefaultProgression,
  derivedProficiencyFromProgression,
  normalizeProgressionValue,
  progressionStatBonuses,
  tierForLevel,
} from './progression';
import type {
  CharacterEquipment,
  CharacterExperience,
  CharacterExperienceBonus,
  CharacterFeature,
  CharacterInput,
  CharacterProgression,
  CharacterTrait,
  CharacterTraits,
  DaggerheartCatalog,
  DerivedCharacterSheet,
  EquippedItems,
  ExperienceBonusSource,
  PhaseOneCatalog,
  VitalityBenefit,
} from './types';

export const CHARACTER_TRAIT_KEYS: readonly CharacterTrait[] =
  PROGRESSION_TRAIT_KEYS;

/** The only trait distribution a newly created level-1 character may have. */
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

function normalizeTraits(
  value: unknown,
  level: number,
  allowAdvanced: boolean,
  errors: string[],
): CharacterTraits {
  const traits = emptyTraits();

  if (!isRecord(value)) {
    errors.push('Traits are required.');
    return traits;
  }

  let parsed = true;
  const minimum = -1;
  const strictCreation = !allowAdvanced && level === 1;
  const maximum = strictCreation ? 2 : 5;

  for (const trait of CHARACTER_TRAIT_KEYS) {
    const amount = value[trait];
    if (typeof amount !== 'number' || !Number.isInteger(amount)) {
      errors.push(`Trait ${trait} must be an integer.`);
      parsed = false;
      continue;
    }
    if (amount < minimum || amount > maximum) {
      errors.push(
        `Trait ${trait} must be between ${minimum} and +${maximum}.`,
      );
      parsed = false;
      continue;
    }
    traits[trait] = amount;
  }

  if (parsed && strictCreation && !isValidTraitSpread(traits)) {
    errors.push(TRAIT_SPREAD_ERROR);
  }

  return traits;
}

const EXPERIENCE_BONUS_SOURCES: readonly ExperienceBonusSource[] = [
  'purposeful-design',
  'master-of-the-craft',
];

function normalizeExperiences(
  value: unknown,
  ancestryId: string,
  level: number,
  allowAdvanced: boolean,
  errors: string[],
): CharacterExperience[] {
  if (value === undefined) return [];

  if (!Array.isArray(value)) {
    errors.push('Experiences must be a list.');
    return [];
  }

  const strictCreation = !allowAdvanced && level === 1;
  const maxExperiences = strictCreation ? 2 : MAX_EXPERIENCES;
  if (value.length > maxExperiences) {
    errors.push(
      maxExperiences === 2
        ? 'A character can have at most two experiences.'
        : `A character can have at most ${maxExperiences} experiences.`,
    );
  }

  const experiences: CharacterExperience[] = [];
  const seen = new Set<string>();

  for (const [index, entry] of value
    .slice(0, maxExperiences)
    .entries()) {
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

    let baseModifier = PHASE_ONE_EXPERIENCE_MODIFIER;
    if (strictCreation) {
      if (entry.modifier !== PHASE_ONE_EXPERIENCE_MODIFIER) {
        errors.push('Experience modifiers are fixed at +2 for level-1 characters.');
      }
    } else {
      const modifier = entry.modifier;
      if (
        typeof modifier !== 'number' ||
        !Number.isInteger(modifier) ||
        modifier < 2 ||
        modifier > 5
      ) {
        errors.push('Experience modifiers must be whole numbers from +2 to +5.');
        baseModifier = 2;
      } else {
        baseModifier = modifier;
      }
    }

    const bonuses: CharacterExperienceBonus[] = [];
    if (entry.bonuses !== undefined) {
      if (!Array.isArray(entry.bonuses)) {
        errors.push(`Experience ${index + 1} bonuses must be a list.`);
      } else {
        for (const rawBonus of entry.bonuses) {
          if (!isRecord(rawBonus)) {
            errors.push('Experience bonuses must be objects.');
            continue;
          }
          const source = rawBonus.source;
          const amount = rawBonus.amount;
          if (
            typeof source !== 'string' ||
            !EXPERIENCE_BONUS_SOURCES.includes(source as ExperienceBonusSource)
          ) {
            errors.push('Experience bonus source is invalid.');
            continue;
          }
          const bonusSource = source as ExperienceBonusSource;
          if (
            typeof amount !== 'number' ||
            !Number.isInteger(amount) ||
            amount < 1 ||
            amount > 3
          ) {
            errors.push('Experience bonus amounts must be whole numbers from +1 to +3.');
            continue;
          }
          if (bonusSource === 'purposeful-design' && amount !== PURPOSE_DESIGN_BONUS_AMOUNT) {
            errors.push('Purposeful Design always grants a +1 bonus.');
            continue;
          }
          if (bonusSource === 'master-of-the-craft' && amount !== 2 && amount !== 3) {
            errors.push('Master of the Craft grants +2 to two Experiences or +3 to one.');
            continue;
          }
          if (bonuses.some((bonus) => bonus.source === bonusSource)) {
            errors.push('Each Experience can only have one bonus from the same source.');
            continue;
          }
          bonuses.push({ source: bonusSource, amount });
        }
      }
    }

    experiences.push({
      name,
      modifier: baseModifier,
      ...(bonuses.length > 0 ? { bonuses } : {}),
    });
  }

  if (ancestryId === PURPOSE_DESIGN_ANCESTRY_ID) {
    const purposefulCount = experiences.reduce(
      (count, experience) =>
        count +
        (experience.bonuses ?? []).filter(
          (bonus) => bonus.source === 'purposeful-design',
        ).length,
      0,
    );
    if (purposefulCount !== 1) {
      errors.push(
        "Choose one Experience to gain Clank's Purposeful Design +1 bonus.",
      );
    }
  } else {
    for (const experience of experiences) {
      const filtered = (experience.bonuses ?? []).filter(
        (bonus) => bonus.source !== 'purposeful-design',
      );
      if (filtered.length !== (experience.bonuses ?? []).length) {
        delete experience.bonuses;
        if (filtered.length > 0) experience.bonuses = filtered;
      }
    }
  }

  const masterBonuses = experiences.flatMap((experience) =>
    (experience.bonuses ?? []).filter(
      (bonus) => bonus.source === 'master-of-the-craft',
    ),
  );
  if (masterBonuses.length > 0) {
    const validMaster =
      (masterBonuses.length === 1 && masterBonuses[0]?.amount === 3) ||
      (masterBonuses.length === 2 &&
        masterBonuses.every((bonus) => bonus.amount === 2));
    if (!validMaster) {
      errors.push(
        'Master of the Craft must grant +3 to one Experience or +2 to two Experiences.',
      );
    }
  }

  return experiences;
}

interface NormalizedDomainCards {
  domainCardIds: string[];
  domainLoadoutIds: string[];
  domainVaultIds: string[];
}

function normalizeDomainCards(
  value: Record<string, unknown>,
  level: number,
  allowAdvanced: boolean,
  classRecord: DaggerheartCatalog['classes'][number] | undefined,
  progression: CharacterProgression,
  catalog: DaggerheartCatalog,
  enabled: PhaseOneCatalog,
  errors: string[],
  maxDomainLoadout: number,
): NormalizedDomainCards {
  let loadoutValue = value.domainLoadoutIds;
  let vaultValue = value.domainVaultIds;
  if (loadoutValue === undefined && vaultValue === undefined) {
    loadoutValue = value.domainCardIds;
    vaultValue = [];
  }

  if (!Array.isArray(loadoutValue)) {
    errors.push('Choose two domain cards.');
    return { domainCardIds: [], domainLoadoutIds: [], domainVaultIds: [] };
  }
  if (!Array.isArray(vaultValue)) {
    errors.push('Domain vault cards must be a list.');
    return { domainCardIds: [], domainLoadoutIds: [], domainVaultIds: [] };
  }

  const loadout: string[] = [];
  const vault: string[] = [];
  const all: string[] = [];

  for (const [label, source, target] of [
    ['Domain card ids', loadoutValue, loadout],
    ['Vault card ids', vaultValue, vault],
  ] as const) {
    for (const entry of source) {
      if (typeof entry !== 'string' || entry.trim() === '') {
        errors.push(`${label} must be strings.`);
        continue;
      }
      if (all.includes(entry)) {
        errors.push('Choose two different domain cards.');
        continue;
      }
      target.push(entry);
      all.push(entry);
    }
  }

  const strictCreation = !allowAdvanced && level === 1;
  if (strictCreation) {
    if (all.length !== 2) {
      errors.push('Choose exactly two domain cards.');
    }
    if (vault.length > 0) {
      errors.push('Level-1 characters start with both domain cards in their loadout.');
    }
  } else if (all.length < 2) {
    errors.push('A character must have at least two domain cards.');
  }
  if (loadout.length > maxDomainLoadout) {
    errors.push(`A loadout can have at most ${maxDomainLoadout} domain cards.`);
  }

  for (const cardId of all) {
    const card = catalog.cards.find((entry) => entry.id === cardId);
    if (!card) {
      errors.push('Choose a valid domain card.');
      continue;
    }
    if (!enabled.cardIds.includes(card.id)) {
      errors.push(`${card.name} is not available in phase one.`);
      continue;
    }
    if (strictCreation) {
      if (card.level !== 1) {
        errors.push(`${card.name} is not a level-1 card.`);
      }
    } else if (!allowAdvanced && card.level > level) {
      errors.push(`${card.name} is above your level.`);
    }
    const fromClass = Boolean(classRecord?.domains.includes(card.domainId));
    const fromMulticlass = Boolean(
      progression.multiclass &&
        card.domainId === progression.multiclass.domainId,
    );
    if (classRecord && !fromClass && !fromMulticlass) {
      errors.push(
        `${card.name} does not belong to the chosen class's domains.`,
      );
    } else if (
      loadout.includes(card.id) &&
      isPassiveDomainCard(card.id)
    ) {
      errors.push(
        `${card.name} is a passive domain card and cannot be placed in your loadout.`,
      );
    } else if (
      classRecord &&
      !fromClass &&
      fromMulticlass &&
      card.level > Math.ceil(level / 2)
    ) {
      errors.push(
        `${card.name} is above level ${Math.ceil(level / 2)} for your multiclass domain.`,
      );
    }
  }

  return {
    domainCardIds: all,
    domainLoadoutIds: loadout,
    domainVaultIds: vault,
  };
}

function normalizeEquipment(
  value: unknown,
  allowAdvanced: boolean,
  classRecord: DaggerheartCatalog['classes'][number] | undefined,
  catalog: DaggerheartCatalog,
  errors: string[],
): CharacterEquipment | undefined {
  if (value === undefined || value === null) {
    if (!allowAdvanced && classRecord) {
      return { ...classRecord.suggestedEquipment };
    }
    return undefined;
  }
  if (!isRecord(value)) {
    errors.push('Starting equipment must be an object.');
    return undefined;
  }
  const primaryWeapon =
    typeof value.primaryWeapon === 'string' ? value.primaryWeapon.trim() : '';
  const secondaryRaw = value.secondaryWeapon;
  const secondaryWeapon =
    typeof secondaryRaw === 'string' && secondaryRaw.trim().length > 0
      ? secondaryRaw.trim()
      : null;
  if (
    secondaryRaw !== null &&
    secondaryRaw !== undefined &&
    typeof secondaryRaw !== 'string'
  ) {
    errors.push('Secondary weapon must be a weapon name or null.');
  }
  const armor = typeof value.armor === 'string' ? value.armor.trim() : '';

  if (allowAdvanced) {
    return { primaryWeapon, secondaryWeapon, armor };
  }

  const primary = catalog.weapons.find(
    (weapon) => weapon.name === primaryWeapon,
  );
  if (!primary) {
    errors.push('Choose a valid starting primary weapon.');
  } else {
    if (primary.category !== 'primary') {
      errors.push('The starting primary weapon must be a primary weapon.');
    }
    if (primary.tier !== 1) {
      errors.push('Starting equipment must come from Tier 1.');
    }
    if (primary.burden === 'two-handed') {
      if (secondaryWeapon) {
        errors.push(
          'A two-handed primary weapon cannot be paired with a secondary weapon.',
        );
      }
    } else if (!secondaryWeapon) {
      errors.push(
        'Choose a secondary weapon to pair with your one-handed primary weapon.',
      );
    }
  }

  if (secondaryWeapon) {
    const secondary = catalog.weapons.find(
      (weapon) => weapon.name === secondaryWeapon,
    );
    if (!secondary) {
      errors.push('Choose a valid starting secondary weapon.');
    } else {
      if (secondary.category !== 'secondary') {
        errors.push('The starting secondary weapon must be a secondary weapon.');
      }
      if (secondary.tier !== 1) {
        errors.push('Starting equipment must come from Tier 1.');
      }
      if (secondary.burden !== 'one-handed') {
        errors.push('The starting secondary weapon must be one-handed.');
      }
    }
  }

  const armorRecord = catalog.armor.find((entry) => entry.name === armor);
  if (!armorRecord) {
    errors.push('Choose a valid starting armor.');
  } else if (armorRecord.tier !== 1) {
    errors.push('Starting equipment must come from Tier 1.');
  }

  return {
    primaryWeapon,
    secondaryWeapon:
      primary?.burden === 'two-handed' ? null : secondaryWeapon,
    armor,
  };
}

function normalizeLevel(value: unknown, errors: string[]): number {
  if (value === undefined) return 1;
  if (
    typeof value !== 'number' ||
    !Number.isInteger(value) ||
    value < 1 ||
    value > MAX_LEVEL
  ) {
    errors.push(`Level must be a whole number from 1 to ${MAX_LEVEL}.`);
    return 1;
  }
  return value;
}

function normalizeProficiency(
  value: unknown,
  level: number,
  progression: CharacterProgression,
  allowAdvanced: boolean,
  errors: string[],
): number {
  if (value === undefined) {
    if (!allowAdvanced) return 1;
    return Math.min(
      MAX_PROFICIENCY,
      Math.max(1, derivedProficiencyFromProgression(level, progression)),
    );
  }
  if (
    typeof value !== 'number' ||
    !Number.isInteger(value) ||
    value < 1 ||
    value > MAX_PROFICIENCY
  ) {
    errors.push(`Proficiency must be a whole number from 1 to ${MAX_PROFICIENCY}.`);
    return 1;
  }
  if (!allowAdvanced && value !== 1) {
    errors.push('New characters start with Proficiency 1.');
    return 1;
  }
  return value;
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
  options: { allowAdvanced?: boolean; maxDomainLoadout?: number } = {},
): CharacterInput {
  if (!isRecord(value)) {
    throw new CharacterValidationError(['Character data must be an object.']);
  }

  const allowAdvanced = options.allowAdvanced ?? false;
  const maxDomainLoadout = Math.max(
    0,
    options.maxDomainLoadout ?? MAX_DOMAIN_LOADOUT,
  );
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

  const parsedLevel = normalizeLevel(value.level, errors);
  const level = allowAdvanced ? parsedLevel : 1;
  if (!allowAdvanced && parsedLevel !== 1) {
    errors.push('New characters must start at level 1.');
  }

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

  const progression = normalizeProgressionValue(
    value.progression,
    (message) => errors.push(message),
  );
  if (!allowAdvanced) {
    if (
      progression.records.length > 0 ||
      progression.pendingLevelUps.length > 0 ||
      progression.traitMarks.length > 0 ||
      progression.subclassRank !== 'foundation' ||
      progression.multiclass !== null ||
      (progression.vitalityBenefits?.length ?? 0) > 0
    ) {
      errors.push('New characters must start at level 1 with foundation progression.');
    }
    progression.records = [];
    progression.pendingLevelUps = [];
    progression.traitMarks = [];
    progression.subclassRank = 'foundation';
    progression.multiclass = null;
    progression.vitalityBenefits = [];
  } else if (
    progression.multiclass &&
    progression.multiclass.classId === classRecord?.id
  ) {
    errors.push('Multiclass class must be different from the primary class.');
  }

  const traits = normalizeTraits(value.traits, level, allowAdvanced, errors);
  const experiences = normalizeExperiences(
    value.experiences,
    ancestryId,
    level,
    allowAdvanced,
    errors,
  );
  const proficiency = normalizeProficiency(
    value.proficiency,
    level,
    progression,
    allowAdvanced,
    errors,
  );
  const equipment = normalizeEquipment(
    value.equipment,
    allowAdvanced,
    classRecord,
    catalog,
    errors,
  );
  const cards = normalizeDomainCards(
    value,
    level,
    allowAdvanced,
    classRecord,
    progression,
    catalog,
    enabled,
    errors,
    maxDomainLoadout,
  );
  const ownedCardIds = new Set(cards.domainCardIds);
  const cleanedExperiences = experiences.map((experience) => {
    const filtered = (experience.bonuses ?? []).filter(
      (bonus) =>
        bonus.source !== 'master-of-the-craft' ||
        ownedCardIds.has(MASTER_OF_THE_CRAFT_CARD_ID),
    );
    const { bonuses: _bonuses, ...rest } = experience;
    return filtered.length > 0 ? { ...rest, bonuses: filtered } : rest;
  });
  const imageUrl = normalizeImageUrl(value.imageUrl, errors);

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
    level,
    traits,
    experiences: cleanedExperiences,
    domainCardIds: cards.domainCardIds,
    equipment,
    domainLoadoutIds: cards.domainLoadoutIds,
    domainVaultIds: cards.domainVaultIds,
    progression,
    proficiency,
    imageUrl,
  };
}

/**
 * Builds the character sheet from a validated character input.
 *
 * Class starting numbers, equipped armor, equipment feature modifiers, and
 * level-up progression are applied automatically. Situational ancestry,
 * community, subclass, and card rules remain text prompts for the table.
 */
export interface DerivedCharacterSheetDetails extends DerivedCharacterSheet {
  effects: EquipmentEffects;
  effectiveTraits: CharacterTraits;
  spellcastTrait: CharacterTrait | null;
  rollModifiers: RollModifier[];
}

export function deriveCharacterSheet(
  input: CharacterInput,
  equippedOverride?: EquippedItems,
  options: { stressCurrent?: number } = {},
): DerivedCharacterSheetDetails {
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

  const progression = input.progression ?? createDefaultProgression();
  const domainLoadoutIds =
    input.domainLoadoutIds ?? [...input.domainCardIds];
  const domainVaultIds = input.domainVaultIds ?? [];
  const domainCardIds = Array.from(
    new Set([...domainLoadoutIds, ...domainVaultIds]),
  );

  const suggestedEquipment = input.equipment
    ? { ...input.equipment }
    : { ...classRecord.suggestedEquipment };
  const equipped =
    equippedOverride ?? suggestedEquippedItems(suggestedEquipment);
  const bonuses = progressionStatBonuses(progression, input.level);
  const proficiency = Math.min(
    MAX_PROFICIENCY,
    Math.max(
      1,
      input.proficiency ??
        derivedProficiencyFromProgression(input.level, progression),
    ),
  );
  const sheetStats = deriveCharacterSheetStats({
    startingEvasion: classRecord.startingEvasion,
    level: input.level,
    proficiency,
    baseTraits: input.traits,
    equipped,
    evasionBonus: bonuses.evasionBonus,
    subclassId: input.subclassId,
    ancestryId: input.ancestryId,
    subclassRank: progression.subclassRank,
    multiclassSubclassId: progression.multiclass?.subclassId ?? null,
    domainLoadoutIds,
    ownedDomainCardIds: domainCardIds,
    experiences: input.experiences,
    vitalityBenefits: progression.vitalityBenefits ?? [],
    stressCurrent: options.stressCurrent,
  });
  const armorName = equipped.armor?.name ?? 'No armor equipped';

  const features: CharacterFeature[] = [
    {
      name: classRecord.hopeFeature.name,
      source: `Class: ${classRecord.name}`,
      summary: classRecord.hopeFeature.summary,
      itemId: classRecord.id,
    },
    ...classRecord.classFeatures.map((feature) => ({
      name: feature.name,
      source: `Class: ${classRecord.name}`,
      summary: feature.summary,
      itemId: classRecord.id,
    })),
    ...subclass.foundationFeatures.map((feature) => ({
      name: feature.name,
      source: `Subclass: ${subclass.name}`,
      summary: feature.summary,
      itemId: subclass.id,
    })),
  ];
  if (progression.subclassRank !== 'foundation') {
    features.push(
      ...subclass.specializationFeatures.map((feature) => ({
        name: feature.name,
        source: `Subclass Specialization: ${subclass.name}`,
        summary: feature.summary,
        itemId: subclass.id,
      })),
    );
  }
  if (progression.subclassRank === 'mastery') {
    features.push(
      ...subclass.masteryFeatures.map((feature) => ({
        name: feature.name,
        source: `Subclass Mastery: ${subclass.name}`,
        summary: feature.summary,
        itemId: subclass.id,
      })),
    );
  }
  if (progression.multiclass) {
    const mcClass = findClass(progression.multiclass.classId);
    const mcSubclass = findSubclass(progression.multiclass.subclassId);
    if (mcClass) {
      features.push(
        ...mcClass.classFeatures.map((feature) => ({
          name: feature.name,
          source: `Multiclass: ${mcClass.name}`,
          summary: feature.summary,
          itemId: mcClass.id,
        })),
      );
    }
    if (mcSubclass) {
      features.push(
        ...mcSubclass.foundationFeatures.map((feature) => ({
          name: feature.name,
          source: `Multiclass Subclass: ${mcSubclass.name}`,
          summary: feature.summary,
          itemId: mcSubclass.id,
        })),
      );
    }
  }
  features.push(
    ...ancestry.features.map((feature) => ({
      name: feature.name,
      source: `Ancestry: ${ancestry.name}`,
      summary: feature.summary,
      itemId: ancestry.id,
    })),
    ...community.features.map((feature) => ({
      name: feature.name,
      source: `Community: ${community.name}`,
      summary: feature.summary,
      itemId: community.id,
    })),
  );

  const hpMax = Math.min(
    MAX_HP,
    classRecord.startingHp + bonuses.hpBonus + sheetStats.hpBonus,
  );
  const stressMax = Math.min(
    MAX_STRESS,
    6 + bonuses.stressBonus + sheetStats.stressBonus,
  );
  const stressCurrent = Math.min(
    stressMax,
    Math.max(0, options.stressCurrent ?? 0),
  );

  return {
    ruleset: classRecord.ruleset,
    level: input.level,
    tier: tierForLevel(input.level),
    evasion: sheetStats.evasion,
    damageThresholds: sheetStats.damageThresholds,
    proficiency,
    hp: { current: hpMax, max: hpMax },
    stress: { current: stressCurrent, max: stressMax },
    hope: {
      current: 2,
      max: MAX_HOPE,
    },
    armor: {
      current: sheetStats.armorScore,
      max: sheetStats.armorScore,
      name: armorName,
    },
    traits: { ...input.traits },
    experiences: cloneExperiences(input.experiences),
    equipment: equippedOverride
      ? equipmentNamesFromEquipped(equipped)
      : suggestedEquipment,
    domainCardIds,
    domainLoadoutIds,
    domainVaultIds,
    progression,
    pendingLevelUps: [...progression.pendingLevelUps],
    features,
    effects: sheetStats.effects,
    effectiveTraits: sheetStats.effectiveTraits,
    spellcastTrait: sheetStats.spellcastTrait,
    rollModifiers: sheetStats.rollModifiers,
  };
}

