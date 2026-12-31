import { findCard, findClass, findSubclass } from './catalog';
import {
  MASTER_OF_THE_CRAFT_CARD_ID,
  VITALITY_BENEFIT_OPTIONS,
  VITALITY_CARD_ID,
  cloneExperiences,
  isPassiveDomainCard,
  stripExperienceBonusSource,
} from './choices';
import type {
  AdvancementChoice,
  AdvancementKind,
  CharacterExperience,
  CharacterMulticlass,
  CharacterProgression,
  CharacterTier,
  CharacterTrait,
  CharacterTraits,
  SubclassRank,
} from './types';

export const MAX_LEVEL = 10;
export const MAX_PROFICIENCY = 6;
export const MAX_HP = 12;
export const MAX_STRESS = 12;
export const MAX_ARMOR = 12;
export const MAX_HOPE = 6;
export const MAX_EXPERIENCES = 5;
export const MAX_DOMAIN_LOADOUT = 5;
export const MAX_ADVANCEMENTS_PER_LEVEL = 2;
export const MAX_TRAIT_ADVANCEMENTS_PER_TRAIT = 3;
export const MAX_TRAIT_VALUE = 5;
export const MIN_TRAIT_VALUE = -1;
export const PANICKING_ERROR = 'Panicking! Stress: Clear stress points';

export const PROGRESSION_TRAIT_KEYS: readonly CharacterTrait[] = [
  'agility',
  'strength',
  'finesse',
  'instinct',
  'presence',
  'knowledge',
];

export const ADVANCEMENT_KINDS: readonly AdvancementKind[] = [
  'traits',
  'hp',
  'stress',
  'experiences',
  'domain',
  'evasion',
  'subclass',
  'proficiency',
  'multiclass',
];

export const ADVANCEMENT_LABELS: Record<AdvancementKind, string> = {
  traits: 'Increase two unmarked traits',
  hp: 'Add one Hit Point slot',
  stress: 'Add one Stress slot',
  experiences: 'Increase two Experiences',
  domain: 'Take an additional domain card',
  evasion: 'Increase Evasion',
  subclass: 'Take an upgraded subclass card',
  proficiency: 'Increase Proficiency (both picks)',
  multiclass: 'Multiclass (both picks)',
};

export type AdvancementSlotTier = 2 | 3 | 4;

export const ADVANCEMENT_SLOT_LIMITS: Record<
  AdvancementSlotTier,
  Record<AdvancementKind, number>
> = {
  2: {
    traits: 3,
    hp: 2,
    stress: 2,
    experiences: 1,
    domain: 1,
    evasion: 1,
    subclass: 0,
    proficiency: 0,
    multiclass: 0,
  },
  3: {
    traits: 3,
    hp: 2,
    stress: 2,
    experiences: 1,
    domain: 1,
    evasion: 1,
    subclass: 1,
    proficiency: 1,
    multiclass: 1,
  },
  4: {
    traits: 3,
    hp: 2,
    stress: 2,
    experiences: 1,
    domain: 1,
    evasion: 1,
    subclass: 1,
    proficiency: 1,
    multiclass: 1,
  },
};

export function tierForLevel(level: number): CharacterTier {
  if (level >= 8) return 4;
  if (level >= 5) return 3;
  if (level >= 2) return 2;
  return 1;
}

export function tierLevels(tier: CharacterTier): string {
  switch (tier) {
    case 1:
      return 'Level 1';
    case 2:
      return 'Levels 2–4';
    case 3:
      return 'Levels 5–7';
    case 4:
      return 'Levels 8–10';
  }
}

export function baseProficiencyForLevel(level: number): number {
  return (
    1 +
    (level >= 2 ? 1 : 0) +
    (level >= 5 ? 1 : 0) +
    (level >= 8 ? 1 : 0)
  );
}

export function tierAchievementForLevel(level: number): {
  newExperience: boolean;
  proficiency: boolean;
  clearTraitMarks: boolean;
} {
  return {
    newExperience: level === 2 || level === 5 || level === 8,
    proficiency: level === 2 || level === 5 || level === 8,
    clearTraitMarks: level === 5 || level === 8,
  };
}

export function createDefaultProgression(): CharacterProgression {
  return {
    version: 1,
    traitMarks: [],
    records: [],
    subclassRank: 'foundation',
    multiclass: null,
    pendingLevelUps: [],
    vitalityBenefits: [],
  };
}

export function cloneProgression(
  progression: CharacterProgression,
): CharacterProgression {
  return {
    version: 1,
    traitMarks: [...progression.traitMarks],
    records: progression.records.map((record) => ({
      ...record,
      advancements: record.advancements.map((choice) => ({
        ...choice,
        traits: choice.traits ? [...choice.traits] : undefined,
        experienceNames: choice.experienceNames
          ? [...choice.experienceNames]
          : undefined,
        multiclass: choice.multiclass ? { ...choice.multiclass } : undefined,
      })),
      movedToVaultCardIds: [...record.movedToVaultCardIds],
      exchange: record.exchange ? { ...record.exchange } : null,
    })),
    subclassRank: progression.subclassRank,
    multiclass: progression.multiclass
      ? { ...progression.multiclass }
      : null,
    pendingLevelUps: [...progression.pendingLevelUps],
    vitalityBenefits: [...(progression.vitalityBenefits ?? [])],
  };
}

export function advancementCost(kind: AdvancementKind): 1 | 2 {
  return kind === 'proficiency' || kind === 'multiclass' ? 2 : 1;
}

export function advancementKindAllowedInTier(
  kind: AdvancementKind,
  tier: number,
): boolean {
  if (tier !== 2 && tier !== 3 && tier !== 4) return false;
  return ADVANCEMENT_SLOT_LIMITS[tier][kind] > 0;
}

function completedRecordsForLevel(
  progression: CharacterProgression,
  levelCap?: number,
): CharacterProgression['records'] {
  return levelCap === undefined
    ? progression.records
    : progression.records.filter((record) => record.level <= levelCap);
}

export function countAdvancementKind(
  progression: CharacterProgression,
  kind: AdvancementKind,
  levelCap?: number,
): number {
  return completedRecordsForLevel(progression, levelCap).reduce(
    (count, record) =>
      count +
      record.advancements.filter((choice) => choice.kind === kind).length,
    0,
  );
}

export function traitAdvancementCounts(
  progression: CharacterProgression,
  levelCap?: number,
): CharacterTraits {
  const counts: CharacterTraits = {
    agility: 0,
    strength: 0,
    finesse: 0,
    instinct: 0,
    presence: 0,
    knowledge: 0,
  };
  for (const record of completedRecordsForLevel(progression, levelCap)) {
    for (const choice of record.advancements) {
      if (choice.kind !== 'traits' || !choice.traits) continue;
      for (const trait of choice.traits) {
        counts[trait] += 1;
      }
    }
  }
  return counts;
}

export function progressionStatBonuses(
  progression: CharacterProgression,
  levelCap?: number,
): {
  hpBonus: number;
  stressBonus: number;
  evasionBonus: number;
  proficiencyBonus: number;
} {
  return {
    hpBonus: countAdvancementKind(progression, 'hp', levelCap),
    stressBonus: countAdvancementKind(progression, 'stress', levelCap),
    evasionBonus: countAdvancementKind(progression, 'evasion', levelCap),
    proficiencyBonus: countAdvancementKind(
      progression,
      'proficiency',
      levelCap,
    ),
  };
}

export function derivedProficiency(
  level: number,
  proficiency: number,
): number {
  return Math.max(1, Math.min(MAX_PROFICIENCY, Math.floor(proficiency)));
}

export function derivedProficiencyFromProgression(
  level: number,
  progression: CharacterProgression,
): number {
  return Math.min(
    MAX_PROFICIENCY,
    baseProficiencyForLevel(level) +
      countAdvancementKind(progression, 'proficiency', level),
  );
}

export function effectiveTraitMarksForLevel(
  progression: CharacterProgression,
  targetLevel: number,
): CharacterTrait[] {
  if (targetLevel === 5 || targetLevel === 8) return [];
  return [...progression.traitMarks];
}

export function advancementSlotUsage(
  progression: CharacterProgression,
  beforeLevel?: number,
): Record<string, number> {
  const usage: Record<string, number> = {};
  for (const record of progression.records) {
    if (beforeLevel !== undefined && record.level >= beforeLevel) continue;
    for (const choice of record.advancements) {
      const key = `${choice.tier}:${choice.kind}`;
      usage[key] = (usage[key] ?? 0) + 1;
    }
  }
  return usage;
}

export interface AdvancementSlotState {
  kind: AdvancementKind;
  tier: AdvancementSlotTier;
  limit: number;
  used: number;
  remaining: number;
  cost: 1 | 2;
  available: boolean;
  reason?: string;
}

export interface AdvancementAvailabilityInput {
  classId: string;
  targetLevel: number;
  proficiency: number;
  progression: CharacterProgression;
  draftAdvancements: AdvancementChoice[];
  experienceNames?: string[];
}

function findMulticlassTier(
  progression: CharacterProgression,
  draftAdvancements: AdvancementChoice[],
): AdvancementSlotTier | null {
  for (const record of progression.records) {
    for (const choice of record.advancements) {
      if (choice.kind === 'multiclass' && (choice.tier === 3 || choice.tier === 4)) {
        return choice.tier;
      }
    }
  }
  for (const choice of draftAdvancements) {
    if (choice.kind === 'multiclass' && (choice.tier === 3 || choice.tier === 4)) {
      return choice.tier;
    }
  }
  return null;
}

function hasMulticlass(progression: CharacterProgression): boolean {
  return Boolean(
    progression.multiclass ||
      progression.records.some((record) =>
        record.advancements.some((choice) => choice.kind === 'multiclass'),
      ),
  );
}

export function advancementSlotStates(
  input: AdvancementAvailabilityInput,
): AdvancementSlotState[] {
  const {
    classId,
    targetLevel,
    proficiency,
    progression,
    draftAdvancements,
    experienceNames,
  } = input;
  const classRecord = findClass(classId);
  const currentTier = tierForLevel(targetLevel);
  const usage = advancementSlotUsage(progression, targetLevel);
  for (const choice of draftAdvancements) {
    const key = `${choice.tier}:${choice.kind}`;
    usage[key] = (usage[key] ?? 0) + 1;
  }

  const marks = new Set(effectiveTraitMarksForLevel(progression, targetLevel));
  for (const choice of draftAdvancements) {
    if (choice.kind === 'traits' && choice.traits) {
      for (const trait of choice.traits) marks.add(trait);
    }
  }
  const traitCounts = traitAdvancementCounts(progression, targetLevel - 1);
  for (const choice of draftAdvancements) {
    if (choice.kind === 'traits' && choice.traits) {
      for (const trait of choice.traits) traitCounts[trait] += 1;
    }
  }

  const hpPicks =
    countAdvancementKind(progression, 'hp', targetLevel - 1) +
    draftAdvancements.filter((choice) => choice.kind === 'hp').length;
  const stressPicks =
    countAdvancementKind(progression, 'stress', targetLevel - 1) +
    draftAdvancements.filter((choice) => choice.kind === 'stress').length;
  const proficiencyPicks =
    countAdvancementKind(progression, 'proficiency', targetLevel - 1) +
    draftAdvancements.filter((choice) => choice.kind === 'proficiency').length;
  const multiclassUsed =
    hasMulticlass(progression) ||
    draftAdvancements.some((choice) => choice.kind === 'multiclass');
  const multiclassTier = findMulticlassTier(progression, draftAdvancements);
  let projectedSubclassRank = progression.subclassRank;
  for (const choice of draftAdvancements) {
    if (choice.kind !== 'subclass') continue;
    projectedSubclassRank =
      projectedSubclassRank === 'foundation'
        ? 'specialization'
        : 'mastery';
  }
  const subclassUsedTier = (tier: number): boolean =>
    progression.records.some((record) =>
      record.advancements.some(
        (choice) => choice.kind === 'subclass' && choice.tier === tier,
      ),
    ) ||
    draftAdvancements.some(
      (choice) => choice.kind === 'subclass' && choice.tier === tier,
    );

  const states: AdvancementSlotState[] = [];
  for (const tier of [2, 3, 4] as const) {
    if (tier > currentTier) continue;
    for (const kind of ADVANCEMENT_KINDS) {
      const limit = ADVANCEMENT_SLOT_LIMITS[tier][kind];
      if (limit <= 0) continue;
      const used = usage[`${tier}:${kind}`] ?? 0;
      const remaining = Math.max(0, limit - used);
      let available = remaining > 0;
      let reason: string | undefined;

      if (!available) {
        reason = 'No unmarked slots remain in this tier for this option.';
      } else if (kind === 'traits') {
        const unmarked = PROGRESSION_TRAIT_KEYS.filter(
          (trait) => !marks.has(trait) && traitCounts[trait] < MAX_TRAIT_ADVANCEMENTS_PER_TRAIT,
        );
        if (unmarked.length < 2) {
          available = false;
          reason = 'Fewer than two unmarked traits remain available.';
        }
      } else if (kind === 'hp') {
        if (
          classRecord &&
          Math.min(MAX_HP, classRecord.startingHp + hpPicks) >= MAX_HP
        ) {
          available = false;
          reason = `Hit Point slots are already at the maximum of ${MAX_HP}.`;
        }
      } else if (kind === 'stress') {
        if (Math.min(MAX_STRESS, 6 + stressPicks) >= MAX_STRESS) {
          available = false;
          reason = `Stress slots are already at the maximum of ${MAX_STRESS}.`;
        }
      } else if (kind === 'experiences') {
        const names = experienceNames ?? [];
        if (names.length < 2) {
          available = false;
          reason = 'At least two Experiences are required.';
        }
      } else if (kind === 'subclass') {
        if (projectedSubclassRank === 'mastery') {
          available = false;
          reason = 'The subclass mastery feature has already been taken.';
        } else if (multiclassTier === tier) {
          available = false;
          reason: 'Multiclassing crossed out this tier’s upgraded subclass option.';
        }
      } else if (kind === 'proficiency') {
        if (proficiencyPicks > 0 && used === 0) {
          // handled by slot limit per tier
        }
        if (proficiency >= MAX_PROFICIENCY) {
          available = false;
          reason = `Proficiency is already at the maximum of ${MAX_PROFICIENCY}.`;
        }
      } else if (kind === 'multiclass') {
        if (multiclassUsed) {
          available = false;
          reason = 'Characters can only multiclass once.';
        } else if (subclassUsedTier(tier)) {
          available = false;
          reason: 'The upgraded subclass option crossed out multiclassing for this tier.';
        }
      }

      states.push({
        kind,
        tier,
        limit,
        used,
        remaining,
        cost: advancementCost(kind),
        available,
        reason,
      });
    }
  }
  return states;
}

export interface LevelUpState {
  classId: string;
  subclassId: string;
  level: number;
  proficiency: number;
  traits: CharacterTraits;
  experiences: CharacterExperience[];
  domainLoadoutIds: string[];
  domainVaultIds: string[];
  progression: CharacterProgression;
}

export interface LevelUpChoicesInput {
  level: number;
  newExperienceName?: string | null;
  advancements: AdvancementChoice[];
  acquiredCardId: string;
  acquiredCardLocation: 'loadout' | 'vault';
  movedToVaultCardIds?: string[];
  exchange?: { removedCardId: string; addedCardId: string } | null;
}

export interface LevelUpResolution {
  ok: boolean;
  errors: string[];
  state: LevelUpState | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isTrait(value: unknown): value is CharacterTrait {
  return (
    typeof value === 'string' &&
    PROGRESSION_TRAIT_KEYS.includes(value as CharacterTrait)
  );
}

function cardAccessible(
  cardId: string,
  targetLevel: number,
  primaryClassId: string,
  multiclass: CharacterMulticlass | null,
): { ok: boolean; error?: string } {
  const card = findCard(cardId);
  if (!card) return { ok: false, error: 'Choose a valid domain card.' };
  const classRecord = findClass(primaryClassId);
  if (!classRecord) return { ok: false, error: 'Choose a valid class.' };
  const fromPrimary = classRecord.domains.includes(card.domainId);
  const fromMulticlass = Boolean(
    multiclass && card.domainId === multiclass.domainId,
  );
  if (!fromPrimary && !fromMulticlass) {
    return {
      ok: false,
      error: `${card.name} is not from a domain you have access to.`,
    };
  }
  if (fromMulticlass && !fromPrimary) {
    const halfLevel = Math.ceil(targetLevel / 2);
    if (card.level > halfLevel) {
      return {
        ok: false,
        error: `${card.name} is above level ${halfLevel} for your multiclass domain.`,
      };
    }
  }
  if (card.level > targetLevel) {
    return {
      ok: false,
      error: `${card.name} is above your current level.`,
    };
  }
  return { ok: true };
}

export function resolveLevelUp(
  current: LevelUpState,
  rawChoices: unknown,
  options: {
    completedBy?: 'player' | 'gm';
    completedAt?: number;
    maxDomainLoadout?: number;
  } = {},
): LevelUpResolution {
  const maxDomainLoadout = Math.max(
    0,
    options.maxDomainLoadout ?? MAX_DOMAIN_LOADOUT,
  );
  const errors: string[] = [];
  const choices: LevelUpChoicesInput | null =
    isRecord(rawChoices) ? (rawChoices as unknown as LevelUpChoicesInput) : null;
  if (!choices) {
    return { ok: false, errors: ['Level-up choices are required.'], state: null };
  }

  const targetLevel = Number(choices.level);
  if (
    !Number.isInteger(targetLevel) ||
    targetLevel < 2 ||
    targetLevel > MAX_LEVEL
  ) {
    errors.push(`Level must be between 2 and ${MAX_LEVEL}.`);
  }
  if (targetLevel !== current.level + 1) {
    errors.push('Level-up must be completed in order, one level at a time.');
  }
  if (current.progression.pendingLevelUps[0] !== targetLevel) {
    errors.push('This character does not have a matching pending level-up.');
  }

  const classRecord = findClass(current.classId);
  if (!classRecord) {
    return { ok: false, errors: ['Unknown class.'], state: null };
  }
  const primarySubclass = findSubclass(current.subclassId);
  if (!primarySubclass) {
    return { ok: false, errors: ['Unknown subclass.'], state: null };
  }
  if (errors.length > 0) return { ok: false, errors, state: null };

  const currentTier = tierForLevel(targetLevel);
  const achievement = tierAchievementForLevel(targetLevel);

  // Tier achievement: new Experience at +2.
  let newExperienceName: string | null = null;
  if (achievement.newExperience) {
    const raw = choices.newExperienceName;
    const trimmed = typeof raw === 'string' ? raw.trim() : '';
    if (trimmed.length < 1 || trimmed.length > 60) {
      errors.push('Name the new Experience (1 to 60 characters).');
    } else if (
      current.experiences.some(
        (experience) =>
          experience.name.trim().toLowerCase() === trimmed.toLowerCase(),
      )
    ) {
      errors.push('Experience names must be different.');
    }
    newExperienceName = trimmed || null;
  } else if (
    typeof choices.newExperienceName === 'string' &&
    choices.newExperienceName.trim().length > 0
  ) {
    errors.push('No tier achievement Experience is gained at this level.');
  }

  const workingTraits: CharacterTraits = { ...current.traits };
  const workingExperiences: CharacterExperience[] = cloneExperiences(
    current.experiences,
  );
  if (achievement.newExperience && newExperienceName) {
    workingExperiences.push({ name: newExperienceName, modifier: 2 });
  }
  if (workingExperiences.length > MAX_EXPERIENCES) {
    errors.push(`A character can have at most ${MAX_EXPERIENCES} Experiences.`);
  }

  const rawAdvancements = Array.isArray(choices.advancements)
    ? choices.advancements
    : [];
  const advancements: AdvancementChoice[] = [];
  let totalCost = 0;

  const marks = new Set(effectiveTraitMarksForLevel(current.progression, targetLevel));
  const usage = advancementSlotUsage(current.progression, targetLevel);
  const existingMc = current.progression.multiclass;
  let nextMulticlass = existingMc ? { ...existingMc } : null;
  let nextSubclassRank: SubclassRank = current.progression.subclassRank;
  let nextProficiency = current.proficiency + (achievement.proficiency ? 1 : 0);
  let addedProficiency = 0;

  const existingTraitCounts = traitAdvancementCounts(
    current.progression,
    targetLevel - 1,
  );
  const existingHpPicks = countAdvancementKind(
    current.progression,
    'hp',
    targetLevel - 1,
  );
  const existingStressPicks = countAdvancementKind(
    current.progression,
    'stress',
    targetLevel - 1,
  );
  const hasExistingMulticlass = Boolean(
    existingMc ||
      current.progression.records.some((record) =>
        record.advancements.some((choice) => choice.kind === 'multiclass'),
      ),
  );
  const existingMulticlassTier = (() => {
    for (const record of current.progression.records) {
      for (const choice of record.advancements) {
        if (choice.kind === 'multiclass') return choice.tier;
      }
    }
    return null;
  })();
  const subclassUsedInTier = (tier: number): boolean =>
    current.progression.records.some((record) =>
      record.advancements.some(
        (choice) => choice.kind === 'subclass' && choice.tier === tier,
      ),
    ) ||
    advancements.some((choice) => choice.kind === 'subclass' && choice.tier === tier);

  const newCardPlacements: Array<{
    cardId: string;
    location: 'loadout' | 'vault';
  }> = [];

  for (const rawChoice of rawAdvancements) {
    const errorsBeforeChoice = errors.length;
    if (!isRecord(rawChoice)) {
      errors.push('Each advancement must be an object.');
      continue;
    }
    const kind = rawChoice.kind;
    if (
      typeof kind !== 'string' ||
      !ADVANCEMENT_KINDS.includes(kind as AdvancementKind)
    ) {
      errors.push('Unknown advancement option.');
      continue;
    }
    const advancementKind = kind as AdvancementKind;
    const tierValue = Number(rawChoice.tier);
    if (tierValue !== 2 && tierValue !== 3 && tierValue !== 4) {
      errors.push('Each advancement must choose a tier slot from 2 to 4.');
      continue;
    }
    const slotTier = tierValue as 2 | 3 | 4;
    if (slotTier > currentTier) {
      errors.push('Advancements cannot use slots from a later tier.');
      continue;
    }
    if (!advancementKindAllowedInTier(advancementKind, slotTier)) {
      errors.push(
        `${ADVANCEMENT_LABELS[advancementKind]} is not available in Tier ${slotTier}.`,
      );
      continue;
    }
    const cost = advancementCost(advancementKind);
    const limit = ADVANCEMENT_SLOT_LIMITS[slotTier][advancementKind];
    const used = usage[`${slotTier}:${advancementKind}`] ?? 0;
    if (used + 1 > limit) {
      errors.push(
        `No unmarked Tier ${slotTier} slot remains for ${ADVANCEMENT_LABELS[advancementKind]}.`,
      );
      continue;
    }

    const choice: AdvancementChoice = { kind: advancementKind, cost, tier: slotTier };

    switch (advancementKind) {
      case 'traits': {
        const rawTraits = Array.isArray(rawChoice.traits)
          ? rawChoice.traits
          : [];
        if (rawTraits.length !== 2 || !rawTraits.every(isTrait)) {
          errors.push('Trait advancement requires two traits.');
          break;
        }
        const [first, second] = rawTraits as [CharacterTrait, CharacterTrait];
        if (first === second) {
          errors.push('Choose two different unmarked traits.');
          break;
        }
        if (marks.has(first) || marks.has(second)) {
          errors.push('Marked traits cannot be increased again until the next tier.');
          break;
        }
        if (
          existingTraitCounts[first] +
            advancements.filter((a) => a.traits?.includes(first)).length >=
            MAX_TRAIT_ADVANCEMENTS_PER_TRAIT ||
          existingTraitCounts[second] +
            advancements.filter((a) => a.traits?.includes(second)).length >=
            MAX_TRAIT_ADVANCEMENTS_PER_TRAIT
        ) {
          errors.push('A trait can receive at most three advancement bonuses.');
          break;
        }
        if (
          workingTraits[first] + 1 > MAX_TRAIT_VALUE ||
          workingTraits[second] + 1 > MAX_TRAIT_VALUE
        ) {
          errors.push(`Traits cannot exceed +${MAX_TRAIT_VALUE}.`);
          break;
        }
        workingTraits[first] += 1;
        workingTraits[second] += 1;
        marks.add(first);
        marks.add(second);
        choice.traits = [first, second];
        break;
      }
      case 'hp': {
        const picks =
          existingHpPicks +
          advancements.filter((a) => a.kind === 'hp').length;
        if (Math.min(MAX_HP, classRecord.startingHp + picks) >= MAX_HP) {
          errors.push(`Hit Point slots cannot exceed ${MAX_HP}.`);
          break;
        }
        break;
      }
      case 'stress': {
        const picks =
          existingStressPicks +
          advancements.filter((a) => a.kind === 'stress').length;
        if (Math.min(MAX_STRESS, 6 + picks) >= MAX_STRESS) {
          errors.push(`Stress slots cannot exceed ${MAX_STRESS}.`);
          break;
        }
        break;
      }
      case 'experiences': {
        const rawNames = Array.isArray(rawChoice.experienceNames)
          ? rawChoice.experienceNames
          : [];
        if (rawNames.length !== 2 || rawNames.some((name) => typeof name !== 'string')) {
          errors.push('Experience advancement requires two Experiences.');
          break;
        }
        const [firstName, secondName] = (rawNames as string[]).map((name) =>
          name.trim(),
        ) as [string, string];
        if (!firstName || !secondName || firstName === secondName) {
          errors.push('Choose two different Experiences.');
          break;
        }
        const existingNames = new Set(
          workingExperiences.map((experience) => experience.name),
        );
        if (!existingNames.has(firstName) || !existingNames.has(secondName)) {
          errors.push('Choose two existing Experiences.');
          break;
        }
        const first = workingExperiences.find((e) => e.name === firstName)!;
        const second = workingExperiences.find((e) => e.name === secondName)!;
        if (first.modifier + 1 > 5 || second.modifier + 1 > 5) {
          errors.push('Experience modifiers cannot exceed +5.');
          break;
        }
        first.modifier += 1;
        second.modifier += 1;
        choice.experienceNames = [firstName, secondName];
        break;
      }
      case 'domain': {
        const cardId =
          typeof rawChoice.cardId === 'string' ? rawChoice.cardId.trim() : '';
        const location =
          rawChoice.cardLocation === 'loadout' ||
          rawChoice.cardLocation === 'vault'
            ? rawChoice.cardLocation
            : 'vault';
        if (!cardId) {
          errors.push('Choose an additional domain card.');
          break;
        }
        const access = cardAccessible(
          cardId,
          targetLevel,
          current.classId,
          nextMulticlass,
        );
        if (!access.ok) {
          errors.push(access.error ?? 'Choose a valid domain card.');
          break;
        }
        if (
          current.domainLoadoutIds.includes(cardId) ||
          current.domainVaultIds.includes(cardId)
        ) {
          errors.push('That domain card has already been acquired.');
          break;
        }
        choice.cardId = cardId;
        choice.cardLocation = location;
        newCardPlacements.push({ cardId, location });
        break;
      }
      case 'evasion':
        break;
      case 'subclass': {
        if (nextSubclassRank === 'mastery') {
          errors.push('The subclass mastery feature has already been taken.');
          break;
        }
        if (existingMulticlassTier === slotTier) {
          errors.push('Multiclassing crossed out this tier’s upgraded subclass option.');
          break;
        }
        if (
          advancements.some(
            (a) => a.kind === 'multiclass' && a.tier === slotTier,
          )
        ) {
          errors.push('You cannot both multiclass and upgrade your subclass in the same tier.');
          break;
        }
        nextSubclassRank =
          nextSubclassRank === 'foundation' ? 'specialization' : 'mastery';
        break;
      }
      case 'proficiency': {
        if (nextProficiency >= MAX_PROFICIENCY) {
          errors.push(`Proficiency cannot exceed ${MAX_PROFICIENCY}.`);
          break;
        }
        if (addedProficiency > 0) {
          errors.push('Proficiency can only be increased once per level-up.');
          break;
        }
        addedProficiency += 1;
        nextProficiency += 1;
        break;
      }
      case 'multiclass': {
        if (hasExistingMulticlass || advancements.some((a) => a.kind === 'multiclass')) {
          errors.push('Characters can only multiclass once.');
          break;
        }
        if (subclassUsedInTier(slotTier)) {
          errors.push('You cannot both multiclass and upgrade your subclass in the same tier.');
          break;
        }
        const rawMc = isRecord(rawChoice.multiclass)
          ? rawChoice.multiclass
          : null;
        if (!rawMc) {
          errors.push('Choose the class, domain, and subclass for multiclassing.');
          break;
        }
        const mcClassId =
          typeof rawMc.classId === 'string' ? rawMc.classId : '';
        const mcDomainId =
          typeof rawMc.domainId === 'string' ? rawMc.domainId : '';
        const mcSubclassId =
          typeof rawMc.subclassId === 'string' ? rawMc.subclassId : '';
        const mcClass = findClass(mcClassId);
        if (!mcClass) {
          errors.push('Choose a valid multiclass.');
          break;
        }
        if (mcClass.id === current.classId) {
          errors.push('Choose a different class to multiclass into.');
          break;
        }
        if (!mcClass.domains.includes(mcDomainId)) {
          errors.push('Choose one of the multiclass class’s domains.');
          break;
        }
        const mcSubclass = findSubclass(mcSubclassId);
        if (
          !mcSubclass ||
          mcSubclass.classId !== mcClass.id ||
          !mcClass.subclassIds.includes(mcSubclass.id)
        ) {
          errors.push('Choose a foundation subclass for the multiclass class.');
          break;
        }
        nextMulticlass = {
          classId: mcClass.id,
          domainId: mcDomainId,
          subclassId: mcSubclass.id,
        };
        choice.multiclass = { ...nextMulticlass };
        break;
      }
    }

    if (errors.length > errorsBeforeChoice) continue;
    advancements.push(choice);
    usage[`${slotTier}:${advancementKind}`] = used + 1;
    totalCost += cost;
  }
  // Validate clone-level constraints after building the choices list.
  if (advancements.some((choice) => choice.cost === 2)) {
    if (advancements.length !== 1) {
      errors.push('Increasing Proficiency or Multiclassing uses both advancement picks.');
    }
  } else if (advancements.length !== MAX_ADVANCEMENTS_PER_LEVEL) {
    errors.push('Choose exactly two advancements.');
  }
  if (totalCost !== MAX_ADVANCEMENTS_PER_LEVEL) {
    errors.push('Advancements must use both picks for this level.');
  }

  // Re-check cross-pick tier rules (multiclass/subclass in same tier).
  for (const choice of advancements) {
    if (choice.kind === 'multiclass') {
      if (advancements.some((other) => other.kind === 'subclass' && other.tier === choice.tier)) {
        errors.push('You cannot both multiclass and upgrade your subclass in the same tier.');
      }
      if (hasExistingMulticlass) errors.push('Characters can only multiclass once.');
    }
    if (choice.kind === 'subclass' && existingMulticlassTier === choice.tier) {
      errors.push('Multiclassing crossed out this tier’s upgraded subclass option.');
    }
  }

  // Step Four: domain cards.
  const acquiredBefore = new Set([
    ...current.domainLoadoutIds,
    ...current.domainVaultIds,
  ]);
  const acquiredCardId =
    typeof choices.acquiredCardId === 'string' ? choices.acquiredCardId.trim() : '';
  const acquiredCardLocation =
    choices.acquiredCardLocation === 'loadout' ||
    choices.acquiredCardLocation === 'vault'
      ? choices.acquiredCardLocation
      : null;
  if (!acquiredCardId) {
    errors.push('Choose a new domain card.');
  } else if (!acquiredCardLocation) {
    errors.push('Choose whether the new domain card starts in your loadout or vault.');
  }
  if (acquiredCardId) {
    const access = cardAccessible(
      acquiredCardId,
      targetLevel,
      current.classId,
      nextMulticlass,
    );
    if (!access.ok) errors.push(access.error ?? 'Choose a valid domain card.');
    if (acquiredBefore.has(acquiredCardId)) {
      errors.push('That domain card has already been acquired.');
    }
  }

  const stepFourNewCards: Array<{
    cardId: string;
    location: 'loadout' | 'vault';
  }> = [];
  if (acquiredCardId && acquiredCardLocation) {
    stepFourNewCards.push({
      cardId: acquiredCardId,
      location: acquiredCardLocation,
    });
  }

  const movedToVaultCardIds = Array.isArray(choices.movedToVaultCardIds)
    ? [...new Set(choices.movedToVaultCardIds.filter((id): id is string => typeof id === 'string'))]
    : [];
  const exchangeRaw = isRecord(choices.exchange) ? choices.exchange : null;
  let exchange: { removedCardId: string; addedCardId: string } | null = null;
  if (exchangeRaw) {
    const removedCardId =
      typeof exchangeRaw.removedCardId === 'string'
        ? exchangeRaw.removedCardId.trim()
        : '';
    const addedCardId =
      typeof exchangeRaw.addedCardId === 'string'
        ? exchangeRaw.addedCardId.trim()
        : '';
    if (!removedCardId || !addedCardId) {
      errors.push('Choose both cards for the domain card exchange.');
    } else {
      if (!acquiredBefore.has(removedCardId)) {
        errors.push('The exchanged card must be one you previously acquired.');
      }
      if (removedCardId === addedCardId) {
        errors.push('Choose a different card for the exchange.');
      }
      const removedCard = findCard(removedCardId);
      const addedCard = findCard(addedCardId);
      if (!removedCard || !addedCard) {
        errors.push('Choose valid domain cards for the exchange.');
      } else if (addedCard.level > removedCard.level) {
        errors.push('The exchanged-in domain card must be the same level or lower.');
      }
      if (acquiredBefore.has(addedCardId)) {
        errors.push('That domain card has already been acquired.');
      }
      const addedAccess = cardAccessible(
        addedCardId,
        targetLevel,
        current.classId,
        nextMulticlass,
      );
      if (!addedAccess.ok) {
        errors.push(addedAccess.error ?? 'Choose a valid exchange card.');
      }
      exchange = { removedCardId, addedCardId };
    }
  }

  // Check duplicate card ids among all incoming cards.
  const incomingCardIds = [
    ...stepFourNewCards.map((card) => card.cardId),
    ...newCardPlacements.map((card) => card.cardId),
    ...(exchange ? [exchange.addedCardId] : []),
  ];
  if (new Set(incomingCardIds).size !== incomingCardIds.length) {
    errors.push('The same domain card cannot be chosen twice.');
  }
  if (exchange) {
    const removedLocation = current.domainLoadoutIds.includes(
      exchange.removedCardId,
    )
      ? 'loadout'
      : 'vault';
    // Exchange card goes back into the same section as the removed card.
    // We apply it below; include its id in local conflict checks.
    if (
      newCardPlacements.some((card) => card.cardId === exchange.removedCardId) ||
      stepFourNewCards.some((card) => card.cardId === exchange.removedCardId)
    ) {
      errors.push('The exchanged card cannot also be chosen as a new card.');
    }
    void removedLocation;
  }

  // Check loadout cap after applying all cards and vault moves.
  let finalLoadout = [...current.domainLoadoutIds];
  let finalVault = [...current.domainVaultIds];

  for (const cardId of movedToVaultCardIds) {
    if (exchange?.removedCardId === cardId) {
      errors.push('The exchanged card cannot also be moved to your vault.');
      continue;
    }
    if (!current.domainLoadoutIds.includes(cardId)) {
      errors.push('Only cards in your loadout can be moved to your vault.');
      continue;
    }
    finalLoadout = finalLoadout.filter((id) => id !== cardId);
    finalVault.push(cardId);
  }

  if (exchange) {
    const removedFromLoadout = current.domainLoadoutIds.includes(
      exchange.removedCardId,
    );
    if (removedFromLoadout) {
      finalLoadout = finalLoadout.filter(
        (id) => id !== exchange.removedCardId,
      );
      if (isPassiveDomainCard(exchange.addedCardId)) {
        finalVault.push(exchange.addedCardId);
      } else {
        finalLoadout.push(exchange.addedCardId);
      }
    } else {
      finalVault = finalVault.filter((id) => id !== exchange.removedCardId);
      finalVault.push(exchange.addedCardId);
    }
  }

  const placements = [
    ...newCardPlacements.map((placement) => ({
      ...placement,
      source: 'advancement' as const,
    })),
    ...stepFourNewCards.map((placement) => ({
      ...placement,
      source: 'acquired' as const,
    })),
  ];
  const actualCardLocations = new Map<string, 'loadout' | 'vault'>();
  for (const placement of placements) {
    let actualLocation = placement.location;
    if (
      actualLocation === 'loadout' &&
      (finalLoadout.length >= maxDomainLoadout ||
        isPassiveDomainCard(placement.cardId))
    ) {
      // A full loadout or a passive card never blocks acquisition: the
      // overflow or passive card simply enters the vault.
      actualLocation = 'vault';
    }
    if (actualLocation === 'loadout') {
      finalLoadout.push(placement.cardId);
    } else {
      finalVault.push(placement.cardId);
    }
    actualCardLocations.set(placement.cardId, actualLocation);
  }

  for (const choice of advancements) {
    if (choice.kind === 'domain' && choice.cardId) {
      const actual = actualCardLocations.get(choice.cardId);
      if (actual) choice.cardLocation = actual;
    }
  }

  if (finalLoadout.length > maxDomainLoadout) {
    errors.push(
      `Loadout can have at most ${maxDomainLoadout} domain cards. Move a card to your vault to make space.`,
    );
  }
  if (new Set(finalLoadout).size !== finalLoadout.length) {
    errors.push('Your loadout cannot contain duplicate domain cards.');
  }
  if (new Set(finalVault).size !== finalVault.length) {
    errors.push('Your vault cannot contain duplicate domain cards.');
  }

  // If any error was added while validating choices, report all of them.
  if (errors.length > 0) {
    return { ok: false, errors: [...new Set(errors)], state: null };
  }
  const actualAcquiredLocation =
    actualCardLocations.get(acquiredCardId) ?? acquiredCardLocation ?? 'vault';
  const nextProgression = cloneProgression(current.progression);
  nextProgression.traitMarks = [...marks];
  nextProgression.subclassRank = nextSubclassRank;
  nextProgression.multiclass = nextMulticlass;
  nextProgression.pendingLevelUps = nextProgression.pendingLevelUps.slice(1);
  if (exchange?.removedCardId === VITALITY_CARD_ID) {
    nextProgression.vitalityBenefits = [];
  }
  const finalExperiences =
    exchange?.removedCardId === MASTER_OF_THE_CRAFT_CARD_ID
      ? stripExperienceBonusSource(workingExperiences, 'master-of-the-craft')
      : workingExperiences;
  nextProgression.records.push({
    level: targetLevel,
    completedAt: options.completedAt ?? Date.now(),
    completedBy: options.completedBy ?? 'player',
    newExperienceName,
    advancements,
    acquiredCardId,
    acquiredCardLocation: actualAcquiredLocation,
    movedToVaultCardIds,
    exchange,
  });

  const finalProficiency = Math.min(MAX_PROFICIENCY, nextProficiency);

  return {
    ok: true,
    errors: [],
    state: {
      classId: current.classId,
      subclassId: current.subclassId,
      level: targetLevel,
      proficiency: finalProficiency,
      traits: workingTraits,
      experiences: finalExperiences,
      domainLoadoutIds: finalLoadout,
      domainVaultIds: finalVault,
      progression: nextProgression,
    },
  };
}

export function normalizeProgressionValue(
  value: unknown,
  addError: (message: string) => void,
): CharacterProgression {
  const progression = createDefaultProgression();
  if (value === undefined || value === null) return progression;
  if (!isRecord(value)) {
    addError('Character progression data must be an object.');
    return progression;
  }

  if (Array.isArray(value.traitMarks)) {
    const marks: CharacterTrait[] = [];
    for (const entry of value.traitMarks) {
      if (!isTrait(entry)) {
        addError('Trait marks must be valid character traits.');
        continue;
      }
      if (marks.includes(entry)) {
        addError('Trait marks cannot contain duplicates.');
        continue;
      }
      marks.push(entry);
    }
    progression.traitMarks = marks;
  } else if (value.traitMarks !== undefined) {
    addError('Trait marks must be a list.');
  }

  if (Array.isArray(value.records)) {
    for (const entry of value.records) {
      if (!isRecord(entry)) {
        addError('Level-up records must be objects.');
        continue;
      }
      const level = Number(entry.level);
      if (!Number.isInteger(level) || level < 2 || level > MAX_LEVEL) {
        addError('Level-up records must use levels 2 through 10.');
        continue;
      }
      const advancements = Array.isArray(entry.advancements)
        ? entry.advancements
            .filter(isRecord)
            .map((choice) => ({
              ...(choice as unknown as AdvancementChoice),
              cost: advancementCost(choice.kind as AdvancementKind),
            }))
        : [];
      progression.records.push({
        ...(entry as unknown as CharacterProgression['records'][number]),
        level,
        completedAt:
          typeof entry.completedAt === 'number' ? entry.completedAt : Date.now(),
        completedBy: entry.completedBy === 'gm' ? 'gm' : 'player',
        advancements,
        movedToVaultCardIds: Array.isArray(entry.movedToVaultCardIds)
          ? entry.movedToVaultCardIds.filter(
              (id): id is string => typeof id === 'string',
            )
          : [],
        exchange: isRecord(entry.exchange)
          ? {
              removedCardId: String(entry.exchange.removedCardId ?? ''),
              addedCardId: String(entry.exchange.addedCardId ?? ''),
            }
          : null,
      });
    }
  } else if (value.records !== undefined) {
    addError('Level-up records must be a list.');
  }

  const rank = value.subclassRank;
  if (
    rank !== undefined &&
    rank !== 'foundation' &&
    rank !== 'specialization' &&
    rank !== 'mastery'
  ) {
    addError('Subclass rank is invalid.');
  } else if (typeof rank === 'string') {
    progression.subclassRank = rank as SubclassRank;
  }

  if (value.multiclass !== undefined && value.multiclass !== null) {
    if (!isRecord(value.multiclass)) {
      addError('Multiclass data is invalid.');
    } else {
      const classId = String(value.multiclass.classId ?? '');
      const domainId = String(value.multiclass.domainId ?? '');
      const subclassId = String(value.multiclass.subclassId ?? '');
      const mcClass = findClass(classId);
      const mcSubclass = findSubclass(subclassId);
      if (
        !mcClass ||
        !mcClass.domains.includes(domainId) ||
        !mcSubclass ||
        mcSubclass.classId !== classId
      ) {
        addError('Multiclass class, domain, or subclass is invalid.');
      } else {
        progression.multiclass = { classId, domainId, subclassId };
      }
    }
  }

  if (Array.isArray(value.pendingLevelUps)) {
    const levels: number[] = [];
    for (const entry of value.pendingLevelUps) {
      const level = Number(entry);
      if (
        !Number.isInteger(level) ||
        level < 2 ||
        level > MAX_LEVEL ||
        levels.includes(level)
      ) {
        addError('Pending level-ups must be unique levels from 2 to 10.');
        continue;
      }
      levels.push(level);
    }
    progression.pendingLevelUps = levels.sort((a, b) => a - b);
  } else if (value.pendingLevelUps !== undefined) {
    addError('Pending level-ups must be a list.');
  }

  if (value.vitalityBenefits !== undefined) {
    if (!Array.isArray(value.vitalityBenefits)) {
      addError('Vitality benefits must be a list.');
    } else {
      const benefits: CharacterProgression['vitalityBenefits'] = [];
      for (const entry of value.vitalityBenefits) {
        if (
          typeof entry !== 'string' ||
          !VITALITY_BENEFIT_OPTIONS.includes(entry as never) ||
          benefits.includes(entry as never)
        ) {
          addError('Vitality benefits are invalid.');
          continue;
        }
        benefits.push(entry as never);
      }
      if (benefits.length !== 0 && benefits.length !== 2) {
        addError('Vitality requires exactly two chosen benefits.');
      }
      progression.vitalityBenefits = benefits;
    }
  }

  return progression;
}
