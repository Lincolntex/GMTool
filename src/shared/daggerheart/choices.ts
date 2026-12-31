import type {
  CharacterExperience,
  CharacterExperienceBonus,
  ExperienceBonusSource,
  VitalityBenefit,
} from './types';

export const PURPOSE_DESIGN_ANCESTRY_ID = 'ancestry:clank';
export const PURPOSE_DESIGN_BONUS_AMOUNT = 1;
export const VITALITY_CARD_ID = 'card:vitality';
export const MASTER_OF_THE_CRAFT_CARD_ID = 'card:master-of-the-craft';

export const PASSIVE_DOMAIN_CARD_IDS: readonly string[] = [
  VITALITY_CARD_ID,
  MASTER_OF_THE_CRAFT_CARD_ID,
];

export const VITALITY_BENEFIT_OPTIONS: readonly VitalityBenefit[] = [
  'hp',
  'stress',
  'thresholds',
];

export const VITALITY_BENEFIT_LABELS: Record<VitalityBenefit, string> = {
  hp: 'One HP slot',
  stress: 'One Stress slot',
  thresholds: '+2 damage thresholds',
};

export const EXPERIENCE_BONUS_SOURCE_LABELS: Record<
  ExperienceBonusSource,
  string
> = {
  'purposeful-design': 'Purposeful Design',
  'master-of-the-craft': 'Master of the Craft',
};

export function isPassiveDomainCard(cardId: string): boolean {
  return PASSIVE_DOMAIN_CARD_IDS.includes(cardId);
}

export interface ExperienceBonusContext {
  ancestryId: string;
  ownedDomainCardIds: readonly string[];
}

export function isExperienceBonusSourceActive(
  source: ExperienceBonusSource,
  context: ExperienceBonusContext,
): boolean {
  if (source === 'purposeful-design') {
    return context.ancestryId === PURPOSE_DESIGN_ANCESTRY_ID;
  }
  if (source === 'master-of-the-craft') {
    return context.ownedDomainCardIds.includes(MASTER_OF_THE_CRAFT_CARD_ID);
  }
  return false;
}

export function activeExperienceBonuses(
  experience: CharacterExperience,
  context: ExperienceBonusContext,
): CharacterExperienceBonus[] {
  return (experience.bonuses ?? []).filter(
    (bonus) =>
      bonus.amount > 0 &&
      isExperienceBonusSourceActive(bonus.source, context),
  );
}

export function effectiveExperienceModifier(
  experience: CharacterExperience,
  context: ExperienceBonusContext,
): number {
  return (
    experience.modifier +
    activeExperienceBonuses(experience, context).reduce(
      (total, bonus) => total + bonus.amount,
      0,
    )
  );
}

export function cloneExperiences(
  experiences: readonly CharacterExperience[],
): CharacterExperience[] {
  return experiences.map((experience) => ({
    name: experience.name,
    modifier: experience.modifier,
    ...(experience.bonuses && experience.bonuses.length > 0
      ? { bonuses: experience.bonuses.map((bonus) => ({ ...bonus })) }
      : {}),
  }));
}

export function stripExperienceBonusSource(
  experiences: readonly CharacterExperience[],
  source: ExperienceBonusSource,
): CharacterExperience[] {
  return experiences.map((experience) => {
    const bonuses = (experience.bonuses ?? []).filter(
      (bonus) => bonus.source !== source,
    );
    return {
      name: experience.name,
      modifier: experience.modifier,
      ...(bonuses.length > 0 ? { bonuses } : {}),
    };
  });
}

export function applyExperienceBonuses(
  experiences: readonly CharacterExperience[],
  source: ExperienceBonusSource,
  selections: readonly { index: number; amount: number }[],
): CharacterExperience[] {
  const cleaned = stripExperienceBonusSource(experiences, source);
  const byIndex = new Map(
    selections.map((selection) => [selection.index, selection.amount]),
  );
  return cleaned.map((experience, index) => {
    const amount = byIndex.get(index);
    if (!amount) return experience;
    return {
      ...experience,
      bonuses: [
        ...(experience.bonuses ?? []),
        { source, amount },
      ],
    };
  });
}

export function vitalityBenefitsForProgression(
  progression: { vitalityBenefits?: VitalityBenefit[] } | null | undefined,
): VitalityBenefit[] {
  const raw = progression?.vitalityBenefits ?? [];
  return VITALITY_BENEFIT_OPTIONS.filter((benefit) => raw.includes(benefit));
}

export type DomainCardChoiceInput =
  | {
      cardId: typeof VITALITY_CARD_ID;
      benefits: VitalityBenefit[];
    }
  | {
      cardId: typeof MASTER_OF_THE_CRAFT_CARD_ID;
      experienceIndexes: number[];
      experienceAmount: 2 | 3;
    };
