import {
  findArmor,
  findArmorByName,
  findWeapon,
  findWeaponByName,
} from './catalog';
import type {
  CharacterDamageThresholds,
  CharacterEquipment,
  CharacterTrait,
  CharacterTraits,
  DaggerheartArmor,
  DaggerheartWeapon,
  EquipmentSlot,
  EquippedItemInfo,
  EquippedItems,
} from './types';

export type EquipmentModifierStat =
  | 'evasion'
  | 'armorScore'
  | 'majorThreshold'
  | 'severeThreshold'
  | CharacterTrait;

export type EquipmentModifierIcon =
  | 'feather'
  | 'weight'
  | 'shield'
  | 'heart'
  | 'star'
  | 'thumbs-up';

export interface EquipmentFeatureModifier {
  stat: EquipmentModifierStat;
  amount: number;
}

export interface EquipmentFeatureInfo {
  name: string;
  description: string;
  icon: EquipmentModifierIcon | null;
  modifiers: EquipmentFeatureModifier[];
  automated: boolean;
  hasManualEffects: boolean;
}

interface EquipmentFeatureDefinition {
  icon: EquipmentModifierIcon;
  modifiers: EquipmentFeatureModifier[];
  automated: boolean;
  hasManualEffects?: boolean;
}

/**
 * Passive equipment features whose stat effects are automated. Triggered
 * abilities and features that depend on future systems are tracked in the
 * separate Dynamic Character sheet Integrations work item and stay text-only.
 */
const FEATURE_DEFINITIONS: Record<string, EquipmentFeatureDefinition> = {
  Flexible: {
    icon: 'feather',
    automated: true,
    modifiers: [{ stat: 'evasion', amount: 1 }],
  },
  Heavy: {
    icon: 'weight',
    automated: true,
    modifiers: [{ stat: 'evasion', amount: -1 }],
  },
  'Very Heavy': {
    icon: 'weight',
    automated: true,
    modifiers: [
      { stat: 'evasion', amount: -2 },
      { stat: 'agility', amount: -1 },
    ],
  },
  Bulky: {
    icon: 'weight',
    automated: true,
    hasManualEffects: true,
    modifiers: [{ stat: 'evasion', amount: -1 }],
  },
  Cumbersome: {
    icon: 'weight',
    automated: true,
    modifiers: [{ stat: 'finesse', amount: -1 }],
  },
  Massive: {
    icon: 'weight',
    automated: true,
    hasManualEffects: true,
    modifiers: [{ stat: 'evasion', amount: -1 }],
  },
  Protective: {
    icon: 'shield',
    automated: true,
    modifiers: [{ stat: 'armorScore', amount: 1 }],
  },
  Barrier: {
    icon: 'shield',
    automated: true,
    modifiers: [
      { stat: 'armorScore', amount: 2 },
      { stat: 'evasion', amount: -1 },
    ],
  },
  Padded: {
    icon: 'heart',
    automated: true,
    modifiers: [
      { stat: 'majorThreshold', amount: 2 },
      { stat: 'severeThreshold', amount: 2 },
    ],
  },
  Enchanted: {
    icon: 'star',
    automated: false,
    modifiers: [],
  },
  Reliable: {
    icon: 'thumbs-up',
    automated: false,
    modifiers: [],
  },
};

export interface AppliedEquipmentModifier extends EquipmentFeatureModifier {
  feature: string;
  icon: EquipmentModifierIcon | null;
  automated: boolean;
  hasManualEffects: boolean;
  slot: EquipmentSlot;
  itemId: string;
  itemName: string;
  catalogItemId: string;
}

export interface EquipmentEffects {
  evasion: number;
  armorScore: number;
  majorThreshold: number;
  severeThreshold: number;
  traits: Partial<Record<CharacterTrait, number>>;
  applications: AppliedEquipmentModifier[];
}

export interface DerivedEquippedStats {
  evasion: number;
  armorScore: number;
  damageThresholds: CharacterDamageThresholds;
  effectiveTraits: CharacterTraits;
  traitModifiers: Partial<Record<CharacterTrait, number>>;
  effects: EquipmentEffects;
}

const CHARACTER_TRAIT_KEYS: readonly CharacterTrait[] = [
  'agility',
  'strength',
  'finesse',
  'instinct',
  'presence',
  'knowledge',
];

export function emptyEquippedItems(): EquippedItems {
  return { primaryWeapon: null, secondaryWeapon: null, armor: null };
}

export function parseEquipmentFeature(
  feature: string | null,
): { name: string; description: string } | null {
  if (!feature) return null;
  const trimmed = feature.trim();
  if (!trimmed) return null;
  const match = /^([^:]+):\s*(.*)$/.exec(trimmed);
  if (!match) return { name: trimmed, description: '' };
  return {
    name: (match[1] ?? '').trim(),
    description: (match[2] ?? '').trim(),
  };
}

export function equipmentFeatureInfo(
  feature: string | null,
): EquipmentFeatureInfo | null {
  const parsed = parseEquipmentFeature(feature);
  if (!parsed) return null;
  const definition = FEATURE_DEFINITIONS[parsed.name];
  if (!definition) {
    return {
      name: parsed.name,
      description: parsed.description,
      icon: null,
      modifiers: [],
      automated: false,
      hasManualEffects: true,
    };
  }
  return {
    name: parsed.name,
    description: parsed.description,
    icon: definition.icon,
    modifiers: definition.modifiers.map((modifier) => ({ ...modifier })),
    automated: definition.automated,
    hasManualEffects: definition.hasManualEffects ?? false,
  };
}

export function equipmentSlotForCatalogItem(
  catalogItemId: string,
): EquipmentSlot | null {
  const weapon = findWeapon(catalogItemId);
  if (weapon) return weapon.category === 'primary' ? 'primary' : 'secondary';
  if (findArmor(catalogItemId)) return 'armor';
  return null;
}

export function weaponCatalogForSlot(
  item: EquippedItemInfo | null | undefined,
  slot: EquipmentSlot,
): DaggerheartWeapon | undefined {
  if (!item || slot === 'armor') return undefined;
  const weapon = findWeapon(item.catalogItemId);
  if (!weapon) return undefined;
  return (weapon.category === 'primary' ? 'primary' : 'secondary') === slot
    ? weapon
    : undefined;
}

export function armorCatalogForSlot(
  item: EquippedItemInfo | null | undefined,
): DaggerheartArmor | undefined {
  if (!item) return undefined;
  return findArmor(item.catalogItemId);
}

function applySlotModifiers(
  slot: EquipmentSlot,
  item: EquippedItemInfo | null,
  feature: string | null,
  effects: EquipmentEffects,
): void {
  if (!item) return;
  const info = equipmentFeatureInfo(feature);
  if (!info) return;
  for (const modifier of info.modifiers) {
    const applied: AppliedEquipmentModifier = {
      ...modifier,
      feature: info.name,
      icon: info.icon,
      automated: info.automated,
      hasManualEffects: info.hasManualEffects,
      slot,
      itemId: item.itemId,
      itemName: item.name,
      catalogItemId: item.catalogItemId,
    };
    effects.applications.push(applied);
    if (!info.automated) continue;
    switch (modifier.stat) {
      case 'evasion':
        effects.evasion += modifier.amount;
        break;
      case 'armorScore':
        effects.armorScore += modifier.amount;
        break;
      case 'majorThreshold':
        effects.majorThreshold += modifier.amount;
        break;
      case 'severeThreshold':
        effects.severeThreshold += modifier.amount;
        break;
      default:
        effects.traits[modifier.stat] =
          (effects.traits[modifier.stat] ?? 0) + modifier.amount;
        break;
    }
  }
}

/**
 * A two-handed primary weapon occupies both hands. Equipping one auto-unequips
 * any secondary weapon; the secondary slot shows the primary weapon's burden.
 * If legacy data still has both slots populated, secondary passive effects are
 * ignored until the primary weapon is changed or unequipped.
 */
export function hasTwoHandedPrimaryBurden(
  equipped: EquippedItems,
): boolean {
  const primaryWeapon = weaponCatalogForSlot(
    equipped.primaryWeapon,
    'primary',
  );
  return primaryWeapon?.burden === 'two-handed';
}

export function deriveEquipmentEffects(equipped: EquippedItems): EquipmentEffects {
  const effects: EquipmentEffects = {
    evasion: 0,
    armorScore: 0,
    majorThreshold: 0,
    severeThreshold: 0,
    traits: {},
    applications: [],
  };

  const primaryWeapon = weaponCatalogForSlot(
    equipped.primaryWeapon,
    'primary',
  );
  const burdenedByTwoHandedPrimary = primaryWeapon?.burden === 'two-handed';
  const secondaryWeapon = burdenedByTwoHandedPrimary
    ? undefined
    : weaponCatalogForSlot(equipped.secondaryWeapon, 'secondary');
  const armor = armorCatalogForSlot(equipped.armor);

  applySlotModifiers(
    'primary',
    equipped.primaryWeapon,
    primaryWeapon?.feature ?? null,
    effects,
  );
  if (!burdenedByTwoHandedPrimary) {
    applySlotModifiers(
      'secondary',
      equipped.secondaryWeapon,
      secondaryWeapon?.feature ?? null,
      effects,
    );
  }
  applySlotModifiers(
    'armor',
    equipped.armor,
    armor?.feature ?? null,
    effects,
  );

  return effects;
}

export function deriveEquippedCharacterStats(params: {
  startingEvasion: number;
  level: number;
  baseTraits: CharacterTraits;
  equipped: EquippedItems;
}): DerivedEquippedStats {
  const effects = deriveEquipmentEffects(params.equipped);
  const armor = armorCatalogForSlot(params.equipped.armor);
  const armorScore = Math.max(
    0,
    Math.min(12, (armor?.baseScore ?? 0) + effects.armorScore),
  );
  const majorThreshold = armor
    ? armor.majorThreshold + params.level + effects.majorThreshold
    : params.level + effects.majorThreshold;
  const severeThreshold = armor
    ? armor.severeThreshold + params.level + effects.severeThreshold
    : 2 * params.level + effects.severeThreshold;

  const effectiveTraits: CharacterTraits = { ...params.baseTraits };
  for (const trait of CHARACTER_TRAIT_KEYS) {
    effectiveTraits[trait] += effects.traits[trait] ?? 0;
  }

  return {
    evasion: params.startingEvasion + effects.evasion,
    armorScore,
    damageThresholds: {
      major: Math.max(0, majorThreshold),
      severe: Math.max(0, severeThreshold),
    },
    effectiveTraits,
    traitModifiers: { ...effects.traits },
    effects,
  };
}

/**
 * Suggested class equipment treated as equipped for creation previews. The
 * real inventory items are seeded from the same catalog matches.
 */
export function suggestedEquippedItems(
  equipment: CharacterEquipment,
): EquippedItems {
  const primaryWeapon = equipment.primaryWeapon
    ? findWeaponByName(equipment.primaryWeapon)
    : undefined;
  const secondaryWeapon = equipment.secondaryWeapon
    ? findWeaponByName(equipment.secondaryWeapon)
    : undefined;
  const armor = findArmorByName(equipment.armor);

  return {
    primaryWeapon: primaryWeapon
      ? {
          itemId: 'suggested:primary',
          name: primaryWeapon.name,
          catalogItemId: primaryWeapon.id,
          slot: 'primary',
        }
      : null,
    secondaryWeapon: secondaryWeapon
      ? {
          itemId: 'suggested:secondary',
          name: secondaryWeapon.name,
          catalogItemId: secondaryWeapon.id,
          slot: 'secondary',
        }
      : null,
    armor: armor
      ? {
          itemId: 'suggested:armor',
          name: armor.name,
          catalogItemId: armor.id,
          slot: 'armor',
        }
      : null,
  };
}

export function equipmentNamesFromEquipped(
  equipped: EquippedItems,
): CharacterEquipment {
  return {
    primaryWeapon: equipped.primaryWeapon?.name ?? 'None',
    secondaryWeapon: equipped.secondaryWeapon?.name ?? null,
    armor: equipped.armor?.name ?? 'No armor equipped',
  };
}
