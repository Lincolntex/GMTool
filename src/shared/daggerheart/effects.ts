import { findCard, findSubclass } from './catalog';
import {
  armorBaseEvasionModifier,
  armorDefinitionForEquipped,
  deriveEquipmentEffects,
  parseEquipmentFeature,
  weaponDefinitionForSlot,
  type AppliedEquipmentModifier,
  type EquipmentEffectSource,
  type EquipmentEffects,
  type EquipmentModifierIcon,
  type EquipmentModifierStat,
} from './equipment';
import {
  PURPOSE_DESIGN_ANCESTRY_ID,
  PURPOSE_DESIGN_BONUS_AMOUNT,
  VITALITY_CARD_ID,
  MASTER_OF_THE_CRAFT_CARD_ID,
  activeExperienceBonuses,
  vitalityBenefitsForProgression,
  type ExperienceBonusContext,
} from './choices';
import { tierForLevel } from './progression';
import type {
  CharacterDamageThresholds,
  CharacterExperience,
  CharacterTrait,
  CharacterTraits,
  DaggerheartDomainCard,
  EquippedItems,
  SubclassRank,
  VitalityBenefit,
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
    case 'hp':
      effects.hp += amount;
      break;
    case 'stress':
      effects.stress += amount;
      break;
    case 'experience':
      effects.experience += amount;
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
  ownedDomainCardIds?: readonly string[];
  experiences?: readonly CharacterExperience[];
  vitalityBenefits?: readonly VitalityBenefit[];
  stressCurrent?: number;
}

export interface RollModifier {
  id: string;
  stat: 'attack' | 'spellcast' | 'damage';
  label: string;
  value: number;
  source: string;
  note?: string;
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
  rollModifiers: RollModifier[];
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
  const ownedDomainCardIds = Array.from(
    new Set([
      ...params.domainLoadoutIds,
      ...(params.ownedDomainCardIds ?? []),
    ]),
  );
  const experienceContext: ExperienceBonusContext = {
    ancestryId: params.ancestryId,
    ownedDomainCardIds,
  };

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

  const rollModifiers: RollModifier[] = [];
  const addRollModifier = (modifier: RollModifier): void => {
    if (modifier.value === 0) return;
    if (
      rollModifiers.some(
        (existing) =>
          existing.id === modifier.id &&
          existing.source === modifier.source &&
          existing.value === modifier.value,
      )
    ) {
      return;
    }
    rollModifiers.push(modifier);
  };

  // Read-only deterministic roll modifiers from equipped items.
  const primaryWeapon = weaponDefinitionForSlot(
    params.equipped.primaryWeapon,
    'primary',
  );
  const secondaryWeapon =
    primaryWeapon?.burden === 'two-handed'
      ? undefined
      : weaponDefinitionForSlot(params.equipped.secondaryWeapon, 'secondary');
  const equippedSlotItems: Array<{
    slot: string;
    name: string;
    feature: string | null;
  }> = [];
  if (primaryWeapon && params.equipped.primaryWeapon) {
    equippedSlotItems.push({
      slot: 'primary',
      name: params.equipped.primaryWeapon.name,
      feature: primaryWeapon.feature,
    });
  }
  if (secondaryWeapon && params.equipped.secondaryWeapon) {
    equippedSlotItems.push({
      slot: 'secondary',
      name: params.equipped.secondaryWeapon.name,
      feature: secondaryWeapon.feature,
    });
  }
  if (armor && params.equipped.armor) {
    equippedSlotItems.push({
      slot: 'armor',
      name: params.equipped.armor.name,
      feature: armor.feature,
    });
  }
  for (const slotItem of equippedSlotItems) {
    const parsed = parseEquipmentFeature(slotItem.feature);
    if (!parsed) continue;
    const idBase = `${slotItem.slot}:${slotItem.name}:${parsed.name}`;
    if (parsed.name === 'Reliable') {
      addRollModifier({
        id: `attack:${idBase}`,
        stat: 'attack',
        label: 'Attack rolls',
        value: 1,
        source: slotItem.name,
      });
    } else if (parsed.name === 'Trusty') {
      addRollModifier({
        id: `attack:${idBase}`,
        stat: 'attack',
        label: 'Attack rolls',
        value: 1,
        source: slotItem.name,
        note: 'primary weapon',
      });
    } else if (parsed.name === 'Channeling') {
      addRollModifier({
        id: `spellcast:${idBase}`,
        stat: 'spellcast',
        label: 'Spellcast rolls',
        value: 1,
        source: slotItem.name,
      });
    } else if (parsed.name === 'Bonded') {
      addRollModifier({
        id: `damage:${idBase}`,
        stat: 'damage',
        label: 'Damage rolls',
        value: level,
        source: slotItem.name,
      });
    } else if (parsed.name === 'Sharpwing') {
      addRollModifier({
        id: `damage:${idBase}`,
        stat: 'damage',
        label: 'Damage rolls',
        value: effectiveTraits.agility,
        source: slotItem.name,
      });
    }
  }

  // Choice-based permanent benefits stored on the character.
  const vitalityBenefits = vitalityBenefitsForProgression({
    vitalityBenefits: params.vitalityBenefits ? [...params.vitalityBenefits] : [],
  });
  if (
    ownedDomainCardIds.includes(VITALITY_CARD_ID) &&
    vitalityBenefits.length === 2
  ) {
    const source: EffectSource = {
      feature: 'Vitality',
      icon: 'star',
      itemName: 'Vitality',
      itemId: VITALITY_CARD_ID,
      source: 'domain',
    };
    for (const benefit of vitalityBenefits) {
      if (benefit === 'hp') {
        addStatModifier(effects, 'hp', 1, { ...source, icon: 'heart' });
      } else if (benefit === 'stress') {
        addStatModifier(effects, 'stress', 1, { ...source, icon: 'star' });
      } else if (benefit === 'thresholds') {
        addStatModifier(effects, 'majorThreshold', 2, {
          ...source,
          icon: 'heart',
        });
        addStatModifier(effects, 'severeThreshold', 2, {
          ...source,
          icon: 'heart',
        });
      }
    }
  }

  const experiences = params.experiences ?? [];
  const masterOwned = ownedDomainCardIds.includes(
    MASTER_OF_THE_CRAFT_CARD_ID,
  );
  if (masterOwned) {
    let masterBonus = 0;
    for (const experience of experiences) {
      for (const bonus of activeExperienceBonuses(
        experience,
        experienceContext,
      )) {
        if (bonus.source === 'master-of-the-craft') {
          masterBonus += bonus.amount;
        }
      }
    }
    if (masterBonus > 0) {
      addStatModifier(effects, 'experience', masterBonus, {
        feature: 'Master of the Craft',
        icon: 'star',
        itemName: 'Master of the Craft',
        itemId: MASTER_OF_THE_CRAFT_CARD_ID,
        source: 'domain',
      });
    }
  }

  const purposefulDesignActive = experiences.some((experience) =>
    activeExperienceBonuses(experience, experienceContext).some(
      (bonus) => bonus.source === 'purposeful-design',
    ),
  );
  if (
    params.ancestryId === PURPOSE_DESIGN_ANCESTRY_ID &&
    purposefulDesignActive
  ) {
    addStatModifier(effects, 'experience', PURPOSE_DESIGN_BONUS_AMOUNT, {
      feature: 'Purposeful Design',
      icon: 'star',
      itemName: 'Clank',
      itemId: params.ancestryId,
      source: 'ancestry',
    });
  }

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

  const arcanaTouched = activeTouchedCard(
    loadoutCards,
    'card:arcana-touched',
    'domain:arcana',
  );
  if (arcanaTouched) {
    addRollModifier({
      id: `spellcast:${arcanaTouched.id}`,
      stat: 'spellcast',
      label: 'Spellcast rolls',
      value: 1,
      source: arcanaTouched.name,
    });
  }
  // Blade-Touched's threshold bonus is applied above; its attack bonus is a
  // read-only roll modifier until dice rolling exists.
  if (bladeTouched) {
    addRollModifier({
      id: `attack:${bladeTouched.id}`,
      stat: 'attack',
      label: 'Attack rolls',
      value: 2,
      source: bladeTouched.name,
    });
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
    hpBonus: hpBonus + effects.hp,
    stressBonus: stressBonus + effects.stress,
    spellcastTrait,
    rollModifiers,
  };
}
