import { findCard, findSubclass } from './catalog';
import {
  armorBaseEvasionModifier,
  armorDefinitionForEquipped,
  deriveEquipmentEffects,
  type AppliedEquipmentModifier,
  type EquipmentEffectSource,
  type EquipmentEffects,
  type EquipmentModifierIcon,
  type EquipmentModifierStat,
} from './equipment';
import { tierForLevel } from './progression';
import type {
  CharacterDamageThresholds,
  CharacterTrait,
  CharacterTraits,
  DaggerheartDomainCard,
  EquippedItems,
  SubclassRank,
} from './types';

const TRAIT_KEYS: readonly CharacterTrait[] = [
  'agility',
  'strength',
  'finesse',
  'instinct',
  'presence',
  'knowledge',
];

const BARE_BONES_THRESHOLDS: Record<
  1 | 2 | 3 | 4,
  { major: number; severe: number }
> = {
  1: { major: 9, severe: 19 },
  2: { major: 11, severe: 24 },
  3: { major: 13, severe: 31 },
  4: { major: 15, severe: 38 },
};

const ACTIVE_SUBCLASS_THRESHOLD_FEATURES: Record<
  string,
  { major?: number; severe?: number }
> = {
  Rugged: { severe: 3 },
  Unwavering: { major: 1, severe: 1 },
  Unrelenting: { major: 2, severe: 2 },
  Undaunted: { major: 3, severe: 3 },
  Ascendant: { severe: 4 },
};

interface EffectSource {
  feature: string;
  icon: EquipmentModifierIcon | null;
  itemName: string;
  itemId: string;
  source: EquipmentEffectSource;
  hasManualEffects?: boolean;
  catalogItemId?: string | null;
}

function addEffectAmount(
  effects: EquipmentEffects,
  stat: EquipmentModifierStat,
  amount: number,
): void {
  switch (stat) {
    case 'evasion':
      effects.evasion += amount;
      break;
    case 'armorScore':
      effects.armorScore += amount;
      break;
    case 'majorThreshold':
      effects.majorThreshold += amount;
      break;
    case 'severeThreshold':
      effects.severeThreshold += amount;
      break;
    default:
      effects.traits[stat] = (effects.traits[stat] ?? 0) + amount;
      break;
  }
}

function addStatModifier(
  effects: EquipmentEffects,
  stat: EquipmentModifierStat,
  amount: number,
  source: EffectSource,
): void {
  if (amount === 0) return;
  addEffectAmount(effects, stat, amount);
  const application: AppliedEquipmentModifier = {
    stat,
    amount,
    feature: source.feature,
    icon: source.icon,
    automated: true,
    hasManualEffects: source.hasManualEffects ?? false,
    itemId: source.itemId,
    itemName: source.itemName,
    catalogItemId: source.catalogItemId ?? null,
    source: source.source,
  };
  effects.applications.push(application);
}

function pushDisplayModifier(
  effects: EquipmentEffects,
  stat: EquipmentModifierStat,
  amount: number,
  source: EffectSource,
): void {
  if (amount === 0) return;
  const application: AppliedEquipmentModifier = {
    stat,
    amount,
    feature: source.feature,
    icon: source.icon,
    automated: true,
    hasManualEffects: source.hasManualEffects ?? false,
    itemId: source.itemId,
    itemName: source.itemName,
    catalogItemId: source.catalogItemId ?? null,
    source: source.source,
  };
  effects.applications.push(application);
}

function traitsWithModifiers(
  baseTraits: CharacterTraits,
  modifier: Partial<Record<CharacterTrait, number>>,
): CharacterTraits {
  const traits: CharacterTraits = { ...baseTraits };
  for (const trait of TRAIT_KEYS) {
    traits[trait] += modifier[trait] ?? 0;
  }
  return traits;
}

function activeTouchedCard(
  loadoutCards: DaggerheartDomainCard[],
  cardId: string,
  domainId: string,
): DaggerheartDomainCard | null {
  const card = loadoutCards.find((entry) => entry.id === cardId);
  if (!card) return null;
  const domainCount = loadoutCards.filter(
    (entry) => entry.domainId === domainId,
  ).length;
  return domainCount >= 4 ? card : null;
}

export interface CharacterSheetStatsParams {
  startingEvasion: number;
  level: number;
  proficiency: number;
  baseTraits: CharacterTraits;
  equipped: EquippedItems;
  evasionBonus?: number;
  subclassId: string;
  ancestryId: string;
  subclassRank: SubclassRank;
  multiclassSubclassId?: string | null;
  domainLoadoutIds: readonly string[];
  stressCurrent?: number;
}

export interface CharacterSheetStats {
  effects: EquipmentEffects;
  effectiveTraits: CharacterTraits;
  evasion: number;
  armorScore: number;
  damageThresholds: CharacterDamageThresholds;
  hpBonus: number;
  stressBonus: number;
  spellcastTrait: CharacterTrait | null;
}

/**
 * Derives the character's sheet stats from class, heritage, subclass, active
 * domain cards, current Stress, and equipped items. Passive features that are
 * straightforward to automate are applied here and reported as modifier
 * applications so the UI can show their sources.
 */
export function deriveCharacterSheetStats(
  params: CharacterSheetStatsParams,
): CharacterSheetStats {
  const level = params.level;
  const tier = tierForLevel(level);
  const armor = armorDefinitionForEquipped(params.equipped.armor);
  const hasArmor = Boolean(armor);
  const loadoutCards = params.domainLoadoutIds
    .map((id) => findCard(id))
    .filter((card): card is DaggerheartDomainCard => Boolean(card));
  const loadoutIds = new Set(loadoutCards.map((card) => card.id));

  const primarySubclass = findSubclass(params.subclassId);
  const multiclassSubclass = params.multiclassSubclassId
    ? findSubclass(params.multiclassSubclassId)
    : undefined;
  const spellcastTrait =
    primarySubclass?.spellcastTrait ??
    multiclassSubclass?.spellcastTrait ??
    null;

  const baseEquipment = deriveEquipmentEffects(params.equipped);
  const traitModifier: Partial<Record<CharacterTrait, number>> = {
    ...baseEquipment.traits,
  };

  const boneTouched = activeTouchedCard(
    loadoutCards,
    'card:bone-touched',
    'domain:bone',
  );
  if (boneTouched) {
    traitModifier.agility = (traitModifier.agility ?? 0) + 1;
  }

  const effectiveTraits = traitsWithModifiers(
    params.baseTraits,
    traitModifier,
  );
  const effects = deriveEquipmentEffects(params.equipped, {
    effectiveTraits,
    spellcastTrait,
    tier,
  });
  if (boneTouched) {
    addStatModifier(effects, 'agility', 1, {
      feature: boneTouched.name,
      icon: 'star',
      itemName: boneTouched.name,
      itemId: boneTouched.id,
      source: 'domain',
    });
  }

  const stressCurrent = Math.max(0, params.stressCurrent ?? 0);

  let baseArmorScore = armor?.baseScore ?? 0;
  let baseMajor = armor ? armor.majorThreshold + level : level;
  let baseSevere = armor ? armor.severeThreshold + level : 2 * level;

  let hpBonus = 0;
  let stressBonus = 0;

  // Ancestry permanent bonuses.
  if (params.ancestryId === 'ancestry:earthkin') {
    const source: EffectSource = {
      feature: 'Stoneskin',
      icon: 'shield',
      itemName: 'Earthkin',
      itemId: params.ancestryId,
      source: 'ancestry',
    };
    addStatModifier(effects, 'armorScore', 1, source);
    addStatModifier(effects, 'majorThreshold', 1, {
      ...source,
      icon: 'heart',
    });
    addStatModifier(effects, 'severeThreshold', 1, {
      ...source,
      icon: 'heart',
    });
  } else if (params.ancestryId === 'ancestry:simiah') {
    addStatModifier(effects, 'evasion', 1, {
      feature: 'Nimble',
      icon: 'feather',
      itemName: 'Simiah',
      itemId: params.ancestryId,
      source: 'ancestry',
    });
  } else if (params.ancestryId === 'ancestry:galapa') {
    const source: EffectSource = {
      feature: 'Shell',
      icon: 'heart',
      itemName: 'Galapa',
      itemId: params.ancestryId,
      source: 'ancestry',
    };
    addStatModifier(
      effects,
      'majorThreshold',
      params.proficiency,
      source,
    );
    addStatModifier(
      effects,
      'severeThreshold',
      params.proficiency,
      source,
    );
  } else if (params.ancestryId === 'ancestry:giant') {
    hpBonus += 1;
  } else if (params.ancestryId === 'ancestry:human') {
    stressBonus += 1;
  }

  // Active subclass features with permanent sheet effects.
  const activeFeatures: Array<{
    name: string;
    subclassName: string;
    subclassId: string;
  }> = [];
  if (primarySubclass) {
    for (const feature of primarySubclass.foundationFeatures) {
      activeFeatures.push({
        name: feature.name,
        subclassName: primarySubclass.name,
        subclassId: primarySubclass.id,
      });
    }
    if (params.subclassRank !== 'foundation') {
      for (const feature of primarySubclass.specializationFeatures) {
        activeFeatures.push({
          name: feature.name,
          subclassName: primarySubclass.name,
          subclassId: primarySubclass.id,
        });
      }
    }
    if (params.subclassRank === 'mastery') {
      for (const feature of primarySubclass.masteryFeatures) {
        activeFeatures.push({
          name: feature.name,
          subclassName: primarySubclass.name,
          subclassId: primarySubclass.id,
        });
      }
    }
  }
  if (multiclassSubclass && multiclassSubclass.id !== primarySubclass?.id) {
    for (const feature of multiclassSubclass.foundationFeatures) {
      activeFeatures.push({
        name: feature.name,
        subclassName: multiclassSubclass.name,
        subclassId: multiclassSubclass.id,
      });
    }
  }

  for (const feature of activeFeatures) {
    const source: EffectSource = {
      feature: feature.name,
      icon: 'heart',
      itemName: feature.subclassName,
      itemId: feature.subclassId,
      source: 'subclass',
    };
    const thresholds = ACTIVE_SUBCLASS_THRESHOLD_FEATURES[feature.name];
    if (thresholds) {
      if (thresholds.major) {
        addStatModifier(
          effects,
          'majorThreshold',
          thresholds.major,
          source,
        );
      }
      if (thresholds.severe) {
        addStatModifier(
          effects,
          'severeThreshold',
          thresholds.severe,
          source,
        );
      }
    }
    if (feature.name === 'Fleeting Shadow') {
      addStatModifier(effects, 'evasion', 1, {
        ...source,
        icon: 'feather',
      });
    }
    if (feature.name === 'At Ease') stressBonus += 1;
    if (feature.name === 'Battlemage') hpBonus += 1;
  }

  // Passive domain card effects while the card is in the loadout.
  const cardSource = (
    card: DaggerheartDomainCard,
    icon: EquipmentModifierIcon | null,
    hasManualEffects = false,
  ): EffectSource => ({
    feature: card.name,
    icon,
    itemName: card.name,
    itemId: card.id,
    source: 'domain',
    hasManualEffects,
  });

  const untouchable = loadoutIds.has('card:untouchable')
    ? findCard('card:untouchable')
    : undefined;
  if (untouchable) {
    addStatModifier(
      effects,
      'evasion',
      Math.floor(effectiveTraits.agility / 2),
      cardSource(untouchable, 'feather'),
    );
  }

  const fortifiedArmor = loadoutIds.has('card:fortified-armor')
    ? findCard('card:fortified-armor')
    : undefined;
  if (fortifiedArmor && hasArmor) {
    const source = cardSource(fortifiedArmor, 'heart');
    addStatModifier(effects, 'majorThreshold', 2, source);
    addStatModifier(effects, 'severeThreshold', 2, source);
  }

  const armorer = loadoutIds.has('card:armorer')
    ? findCard('card:armorer')
    : undefined;
  if (armorer && hasArmor) {
    addStatModifier(
      effects,
      'armorScore',
      1,
      cardSource(armorer, 'shield', true),
    );
  }

  const riseUp = loadoutIds.has('card:rise-up')
    ? findCard('card:rise-up')
    : undefined;
  if (riseUp) {
    addStatModifier(
      effects,
      'severeThreshold',
      params.proficiency,
      cardSource(riseUp, 'heart'),
    );
  }

  const eldritchFlesh = loadoutIds.has('card:eldritch-flesh')
    ? findCard('card:eldritch-flesh')
    : undefined;
  if (eldritchFlesh) {
    const source = cardSource(eldritchFlesh, 'heart');
    addStatModifier(effects, 'majorThreshold', stressCurrent, source);
    addStatModifier(effects, 'severeThreshold', stressCurrent, source);
  }

  const bareBones = loadoutIds.has('card:bare-bones')
    ? findCard('card:bare-bones')
    : undefined;
  if (bareBones && !hasArmor) {
    const bareScore = 3 + effectiveTraits.strength;
    const thresholds = BARE_BONES_THRESHOLDS[tier];
    const defaultMajor = level;
    const defaultSevere = 2 * level;
    baseArmorScore = bareScore;
    baseMajor = thresholds.major + level;
    baseSevere = thresholds.severe + level;
    const source = cardSource(bareBones, 'shield');
    pushDisplayModifier(effects, 'armorScore', bareScore, source);
    pushDisplayModifier(
      effects,
      'majorThreshold',
      baseMajor - defaultMajor,
      { ...source, icon: 'heart' },
    );
    pushDisplayModifier(
      effects,
      'severeThreshold',
      baseSevere - defaultSevere,
      { ...source, icon: 'heart' },
    );
  }

  const bladeTouched = activeTouchedCard(
    loadoutCards,
    'card:blade-touched',
    'domain:blade',
  );
  if (bladeTouched) {
    addStatModifier(
      effects,
      'severeThreshold',
      4,
      cardSource(bladeTouched, 'heart', true),
    );
  }

  const splendorTouched = activeTouchedCard(
    loadoutCards,
    'card:splendor-touched',
    'domain:splendor',
  );
  if (splendorTouched) {
    addStatModifier(
      effects,
      'severeThreshold',
      3,
      cardSource(splendorTouched, 'heart', true),
    );
  }

  const valorTouched = activeTouchedCard(
    loadoutCards,
    'card:valor-touched',
    'domain:valor',
  );
  if (valorTouched) {
    addStatModifier(
      effects,
      'armorScore',
      1,
      cardSource(valorTouched, 'shield', true),
    );
  }

  const armorScore = Math.max(
    0,
    Math.min(12, baseArmorScore + effects.armorScore),
  );
  const major = Math.max(0, baseMajor + effects.majorThreshold);
  const severe = Math.max(0, baseSevere + effects.severeThreshold);
  const baseArmorEvasion = armor ? armorBaseEvasionModifier(armor) : 0;
  const evasion = Math.max(
    0,
    params.startingEvasion +
      baseArmorEvasion +
      effects.evasion +
      (params.evasionBonus ?? 0),
  );

  return {
    effects,
    effectiveTraits,
    evasion,
    armorScore,
    damageThresholds: { major, severe },
    hpBonus,
    stressBonus,
    spellcastTrait,
  };
}
