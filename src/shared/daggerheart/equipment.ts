import {
  findArmor,
  findArmorByName,
  findWeapon,
  findWeaponByName,
} from './catalog';
import { MAX_DOMAIN_LOADOUT } from './progression';
import type {
  CharacterDamageThresholds,
  CharacterEquipment,
  CharacterTrait,
  CharacterTraits,
  CustomArmorDefinition,
  CustomEquipmentDefinition,
  CustomWeaponDefinition,
  DaggerheartArmor,
  DaggerheartWeapon,
  EquipmentKind,
  EquipmentTier,
  EquipmentSlot,
  EquippedItemInfo,
  EquippedItems,
  WeaponBurden,
  WeaponCategory,
  WeaponDamageDie,
  WeaponDamageType,
  WeaponRange,
} from './types';

export type EquipmentModifierStat =
  | 'evasion'
  | 'armorScore'
  | 'majorThreshold'
  | 'severeThreshold'
  | 'hp'
  | 'stress'
  | 'experience'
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

export interface EquipmentDynamicModifier {
  stat: EquipmentModifierStat;
  /** Trait value source. `'spellcast'` uses the character's Spellcast trait. */
  trait?: CharacterTrait | 'spellcast';
  /** Add the character's tier (for Attuned thresholds). */
  tier?: true;
}

export interface EquipmentFeatureInfo {
  name: string;
  description: string;
  icon: EquipmentModifierIcon | null;
  modifiers: EquipmentFeatureModifier[];
  dynamicModifiers: EquipmentDynamicModifier[];
  automated: boolean;
  hasManualEffects: boolean;
  applicableTo: EquipmentKind[];
}

interface EquipmentFeatureDefinition {
  description: string;
  icon: EquipmentModifierIcon | null;
  applicableTo: readonly EquipmentKind[];
  modifiers: EquipmentFeatureModifier[];
  dynamicModifiers?: readonly EquipmentDynamicModifier[];
  automated: boolean;
  hasManualEffects?: boolean;
}

export const EQUIPMENT_STAT_MIN = -999;
export const EQUIPMENT_STAT_MAX = 999;
export const CUSTOM_EQUIPMENT_DESCRIPTION_MAX = 1000;

export const WEAPON_DAMAGE_DICE: readonly WeaponDamageDie[] = [
  'd4',
  'd6',
  'd8',
  'd10',
  'd12',
  'd20',
];

export const EQUIPMENT_TIERS: readonly EquipmentTier[] = [1, 2, 3, 4];

export const WEAPON_RANGES: readonly WeaponRange[] = [
  'Melee',
  'Very Close',
  'Close',
  'Far',
  'Very Far',
];

export const WEAPON_DAMAGE_TYPES: readonly WeaponDamageType[] = [
  'physical',
  'magic',
  'physical-or-magic',
];

const WEAPON_AND_ARMOR: readonly EquipmentKind[] = ['weapon', 'armor'];
const WEAPON_ONLY: readonly EquipmentKind[] = ['weapon'];
const ARMOR_ONLY: readonly EquipmentKind[] = ['armor'];

/**
 * Equipment feature registry shared by catalog and custom items.
 *
 * Passive features whose stat effects are automated keep their existing
 * modifier behavior. Triggered abilities and features that depend on future
 * systems are tracked in the separate Dynamic Character sheet Integrations
 * work item and stay display-only.
 *
 * Weapon-only and armor-only features are filtered in the creation/edit UI;
 * only Heavy and Cumbersome are shared between both kinds.
 */
const FEATURE_DEFINITIONS: Record<string, EquipmentFeatureDefinition> = {
  // Weapon features
  Reliable: {
    description: '+1 to attack rolls',
    icon: 'thumbs-up',
    applicableTo: WEAPON_ONLY,
    automated: false,
    modifiers: [],
  },
  Massive: {
    description:
      '-1 to Evasion; on a successful attack, roll an additional damage die and discard the lowest result.',
    icon: 'weight',
    applicableTo: WEAPON_ONLY,
    automated: true,
    hasManualEffects: true,
    modifiers: [{ stat: 'evasion', amount: -1 }],
  },
  Heavy: {
    description: '-1 to Evasion',
    icon: 'weight',
    applicableTo: WEAPON_AND_ARMOR,
    automated: true,
    modifiers: [{ stat: 'evasion', amount: -1 }],
  },
  Quick: {
    description:
      'When you make an attack, you can mark a Stress to target another creature within range.',
    icon: null,
    applicableTo: WEAPON_ONLY,
    automated: false,
    modifiers: [],
  },
  Cumbersome: {
    description: '-1 to Finesse',
    icon: 'weight',
    applicableTo: WEAPON_AND_ARMOR,
    automated: true,
    modifiers: [{ stat: 'finesse', amount: -1 }],
  },
  Brave: {
    description: '-1 to Evasion; +3 to Severe damage threshold',
    icon: 'shield',
    applicableTo: WEAPON_ONLY,
    automated: true,
    modifiers: [
      { stat: 'evasion', amount: -1 },
      { stat: 'severeThreshold', amount: 3 },
    ],
  },
  Destructive: {
    description:
      '-1 to Agility; on a successful attack, all adversaries within Very Close range must mark a Stress.',
    icon: 'weight',
    applicableTo: WEAPON_ONLY,
    automated: true,
    hasManualEffects: true,
    modifiers: [{ stat: 'agility', amount: -1 }],
  },
  Incendiary: {
    description:
      '-1 to Agility; on a successful attack, all creatures within Very Close range of the target must mark a Hit Point.',
    icon: 'weight',
    applicableTo: WEAPON_ONLY,
    automated: true,
    hasManualEffects: true,
    modifiers: [{ stat: 'agility', amount: -1 }],
  },
  'Double Duty': {
    description:
      '+1 to Armor Score; +1 to primary weapon damage within Melee range',
    icon: 'shield',
    applicableTo: WEAPON_ONLY,
    automated: true,
    hasManualEffects: true,
    modifiers: [{ stat: 'armorScore', amount: 1 }],
  },
  Returning: {
    description:
      'When this weapon is thrown within its range, it appears in your hand immediately after the attack.',
    icon: null,
    applicableTo: WEAPON_ONLY,
    automated: false,
    modifiers: [],
  },
  Versatile: {
    description: 'This weapon can also be used with alternate statistics.',
    icon: null,
    applicableTo: WEAPON_ONLY,
    automated: false,
    modifiers: [],
  },
  Powerful: {
    description:
      'On a successful attack, roll an additional damage die and discard the lowest result.',
    icon: null,
    applicableTo: WEAPON_ONLY,
    automated: false,
    modifiers: [],
  },
  Paired: {
    description: '+2 to primary weapon damage to targets within Melee range',
    icon: null,
    applicableTo: WEAPON_ONLY,
    automated: false,
    modifiers: [],
  },
  Protective: {
    description: '+1 to Armor Score',
    icon: 'shield',
    applicableTo: WEAPON_ONLY,
    automated: true,
    modifiers: [{ stat: 'armorScore', amount: 1 }],
  },
  Barrier: {
    description: '+2 to Armor Score; -1 to Evasion',
    icon: 'shield',
    applicableTo: WEAPON_ONLY,
    automated: true,
    modifiers: [
      { stat: 'armorScore', amount: 2 },
      { stat: 'evasion', amount: -1 },
    ],
  },
  Startling: {
    description:
      'Mark a Stress to crack the whip and force all adversaries within Melee range back to Close range.',
    icon: null,
    applicableTo: WEAPON_ONLY,
    automated: false,
    modifiers: [],
  },
  Hooked: {
    description:
      'On a successful attack, you can pull the target into Melee range.',
    icon: null,
    applicableTo: WEAPON_ONLY,
    automated: false,
    modifiers: [],
  },
  Piercing: {
    description:
      "Damage dealt with this weapon treats the target's Major threshold as having a -2 penalty.",
    icon: null,
    applicableTo: WEAPON_ONLY,
    automated: false,
    modifiers: [],
  },
  Otherworldly: {
    description:
      'On a successful attack, you can deal physical or magic damage.',
    icon: null,
    applicableTo: WEAPON_ONLY,
    automated: false,
    modifiers: [],
  },
  Ricochet: {
    description:
      'When you throw this weapon, it returns to your hand. When you make an attack, you can mark a Stress to target another creature within Very Close range of the first target with that attack.',
    icon: null,
    applicableTo: WEAPON_ONLY,
    automated: false,
    modifiers: [],
  },
  Reloading: {
    description:
      'After you make an attack, roll a d6. On a result of 1, you must mark a Stress to reload this weapon before you can fire it again.',
    icon: null,
    applicableTo: WEAPON_ONLY,
    automated: false,
    modifiers: [],
  },
  Aimed: {
    description:
      'Your attack has disadvantage if the target is within Very Close range of you or within Melee range of one of your allies. You can mark a Stress to ignore this penalty.',
    icon: null,
    applicableTo: WEAPON_ONLY,
    automated: false,
    modifiers: [],
  },
  'Follow-Up': {
    description:
      'On a successful attack with your primary weapon within Melee range, you can mark a Stress to gain a +1 bonus to your Proficiency for this attack.',
    icon: null,
    applicableTo: WEAPON_ONLY,
    automated: false,
    modifiers: [],
  },
  Stockpiled: {
    description:
      "You can throw this weapon within Close range by making an attack roll using Finesse. You don't have to retrieve it, as you always have another on hand.",
    icon: null,
    applicableTo: WEAPON_ONLY,
    automated: false,
    modifiers: [],
  },
  Padded: {
    description: '+2 to damage thresholds',
    icon: 'heart',
    applicableTo: WEAPON_ONLY,
    automated: true,
    modifiers: [
      { stat: 'majorThreshold', amount: 2 },
      { stat: 'severeThreshold', amount: 2 },
    ],
  },
  Focused: {
    description:
      '+1 to primary weapon damage to targets within Very Close range',
    icon: null,
    applicableTo: WEAPON_ONLY,
    automated: false,
    modifiers: [],
  },

  // Armor features
  Flexible: {
    description: '+1 to Evasion.',
    icon: 'feather',
    applicableTo: ARMOR_ONLY,
    automated: true,
    modifiers: [{ stat: 'evasion', amount: 1 }],
  },
  'Very Heavy': {
    description: '-2 to Evasion; -1 to Agility.',
    icon: 'weight',
    applicableTo: ARMOR_ONLY,
    automated: true,
    modifiers: [
      { stat: 'evasion', amount: -2 },
      { stat: 'agility', amount: -1 },
    ],
  },
  Difficult: {
    description: '-1 to all character traits and Evasion',
    icon: 'weight',
    applicableTo: ARMOR_ONLY,
    automated: true,
    modifiers: [
      { stat: 'agility', amount: -1 },
      { stat: 'strength', amount: -1 },
      { stat: 'finesse', amount: -1 },
      { stat: 'instinct', amount: -1 },
      { stat: 'presence', amount: -1 },
      { stat: 'knowledge', amount: -1 },
      { stat: 'evasion', amount: -1 },
    ],
  },
  Gilded: {
    description: '+1 to Presence',
    icon: 'star',
    applicableTo: ARMOR_ONLY,
    automated: true,
    modifiers: [{ stat: 'presence', amount: 1 }],
  },
  Vigilant: {
    description: '+2 to Evasion',
    icon: 'feather',
    applicableTo: ARMOR_ONLY,
    automated: true,
    modifiers: [{ stat: 'evasion', amount: 2 }],
  },
  'Wall-Crawling': {
    description: '+1 Evasion; you can walk on walls as easily as on the ground.',
    icon: 'feather',
    applicableTo: ARMOR_ONLY,
    automated: true,
    hasManualEffects: true,
    modifiers: [{ stat: 'evasion', amount: 1 }],
  },
  Bulky: {
    description: '-1 to Evasion; when you take Severe damage, you must mark a Stress.',
    icon: 'weight',
    applicableTo: ARMOR_ONLY,
    automated: true,
    hasManualEffects: true,
    modifiers: [{ stat: 'evasion', amount: -1 }],
  },
  Enchanted: {
    description: 'Add your Spellcast trait to your damage thresholds.',
    icon: 'star',
    applicableTo: ARMOR_ONLY,
    automated: true,
    modifiers: [],
    dynamicModifiers: [
      { stat: 'majorThreshold', trait: 'spellcast' },
      { stat: 'severeThreshold', trait: 'spellcast' },
    ],
  },
  Magnificent: {
    description: 'Gain a bonus to your Armor Score equal to your Presence.',
    icon: 'star',
    applicableTo: ARMOR_ONLY,
    automated: true,
    modifiers: [],
    dynamicModifiers: [{ stat: 'armorScore', trait: 'presence' }],
  },
  Lined: {
    description: 'Mark a Stress to negate Minor damage.',
    icon: null,
    applicableTo: ARMOR_ONLY,
    automated: false,
    modifiers: [],
  },
  Attuned: {
    description:
      'The maximum number of domain cards in your loadout is reduced by one, but you gain a bonus to your damage thresholds equal to your tier.',
    icon: 'star',
    applicableTo: ARMOR_ONLY,
    automated: true,
    modifiers: [],
    dynamicModifiers: [
      { stat: 'majorThreshold', tier: true },
      { stat: 'severeThreshold', tier: true },
    ],
  },
};

export type EquipmentEffectSource =
  | 'equipment'
  | 'ancestry'
  | 'subclass'
  | 'domain';

export interface AppliedEquipmentModifier extends EquipmentFeatureModifier {
  feature: string;
  icon: EquipmentModifierIcon | null;
  automated: boolean;
  hasManualEffects: boolean;
  slot?: EquipmentSlot;
  itemId: string;
  itemName: string;
  catalogItemId: string | null;
  source?: EquipmentEffectSource;
}

export interface EquipmentEffectsContext {
  baseTraits?: CharacterTraits;
  /** Final traits after all trait modifiers, used for trait-based features. */
  effectiveTraits?: CharacterTraits;
  spellcastTrait?: CharacterTrait | null;
  tier?: number;
}

export interface EquipmentEffects {
  evasion: number;
  armorScore: number;
  majorThreshold: number;
  severeThreshold: number;
  hp: number;
  stress: number;
  experience: number;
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

const WEAPON_CATEGORIES: readonly WeaponCategory[] = ['primary', 'secondary'];
const WEAPON_BURDENS: readonly WeaponBurden[] = [
  'one-handed',
  'two-handed',
];

const TRAIT_LABELS: Record<CharacterTrait, string> = {
  agility: 'Agility',
  strength: 'Strength',
  finesse: 'Finesse',
  instinct: 'Instinct',
  presence: 'Presence',
  knowledge: 'Knowledge',
};

const DAMAGE_TYPE_LABELS: Record<WeaponDamageType, string> = {
  physical: 'Physical',
  magic: 'Magic',
  'physical-or-magic': 'Physical / Magic',
};

const BURDEN_LABELS: Record<WeaponBurden, string> = {
  'one-handed': 'One-Handed',
  'two-handed': 'Two-Handed',
};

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
      dynamicModifiers: [],
      automated: false,
      hasManualEffects: true,
      applicableTo: [],
    };
  }
  return {
    name: parsed.name,
    description: parsed.description || definition.description,
    icon: definition.icon,
    modifiers: definition.modifiers.map((modifier) => ({ ...modifier })),
    dynamicModifiers: (definition.dynamicModifiers ?? []).map((modifier) => ({
      ...modifier,
    })),
    automated: definition.automated,
    hasManualEffects: definition.hasManualEffects ?? false,
    applicableTo: [...definition.applicableTo],
  };
}

export function listEquipmentFeaturesForKind(
  kind: EquipmentKind,
): EquipmentFeatureInfo[] {
  return Object.entries(FEATURE_DEFINITIONS)
    .filter(([, definition]) => definition.applicableTo.includes(kind))
    .map(([name, definition]) => ({
      name,
      description: definition.description,
      icon: definition.icon,
      modifiers: definition.modifiers.map((modifier) => ({ ...modifier })),
      dynamicModifiers: (definition.dynamicModifiers ?? []).map((modifier) => ({
        ...modifier,
      })),
      automated: definition.automated,
      hasManualEffects: definition.hasManualEffects ?? false,
      applicableTo: [...definition.applicableTo],
    }));
}

export function normalizeEquipmentFeatureForKind(
  kind: EquipmentKind,
  value: unknown,
):
  | { ok: true; feature: string | null }
  | { ok: false; error: string } {
  if (value === undefined || value === null || value === '') {
    return { ok: true, feature: null };
  }
  if (typeof value !== 'string') {
    return { ok: false, error: 'Equipment feature must be text.' };
  }
  const parsed = parseEquipmentFeature(value);
  if (!parsed) return { ok: true, feature: null };
  const definition = FEATURE_DEFINITIONS[parsed.name];
  if (!definition) {
    return { ok: false, error: `Unknown equipment feature: ${parsed.name}.` };
  }
  if (!definition.applicableTo.includes(kind)) {
    return {
      ok: false,
      error:
        kind === 'weapon'
          ? `${parsed.name} is not a weapon feature.`
          : `${parsed.name} is not an equipment feature.`,
    };
  }
  return {
    ok: true,
    feature: `${parsed.name}: ${definition.description}`,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseBoundedInteger(
  value: unknown,
  label: string,
  errors: string[],
): number {
  if (
    typeof value !== 'number' ||
    !Number.isInteger(value) ||
    value < EQUIPMENT_STAT_MIN ||
    value > EQUIPMENT_STAT_MAX
  ) {
    errors.push(
      `${label} must be a whole number between ${EQUIPMENT_STAT_MIN} and ${EQUIPMENT_STAT_MAX}.`,
    );
    return 0;
  }
  return value;
}

function parseOptionalDescription(
  value: unknown,
  errors: string[],
): string {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') {
    errors.push('Description must be text.');
    return '';
  }
  const description = value.trim();
  if (description.length > CUSTOM_EQUIPMENT_DESCRIPTION_MAX) {
    errors.push(
      `Description must be ${CUSTOM_EQUIPMENT_DESCRIPTION_MAX} characters or fewer.`,
    );
    return '';
  }
  return description;
}

function parseEquipmentTier(value: unknown, errors: string[]): EquipmentTier {
  if (value === undefined || value === null || value === '') return 1;
  const tier = typeof value === 'number' ? value : Number(value);
  if (!EQUIPMENT_TIERS.includes(tier as EquipmentTier)) {
    errors.push('Equipment tier must be 1, 2, 3, or 4.');
    return 1;
  }
  return tier as EquipmentTier;
}

export interface CustomEquipmentParseResult {
  definition: CustomEquipmentDefinition | null;
  errors: string[];
}

/**
 * Validates untrusted custom weapon/armor input. All required enum fields must
 * be present and every numeric field must be an integer from -999 to 999.
 */
export function parseCustomEquipmentInput(
  raw: unknown,
): CustomEquipmentParseResult {
  const errors: string[] = [];
  if (!isRecord(raw)) {
    return { definition: null, errors: ['Equipment data is required.'] };
  }

  const kind = raw.kind;
  if (kind !== 'weapon' && kind !== 'armor') {
    return {
      definition: null,
      errors: ['Equipment type must be weapon or equipment.'],
    };
  }

  const featureResult = normalizeEquipmentFeatureForKind(kind, raw.feature);
  if (!featureResult.ok) errors.push(featureResult.error);
  const description = parseOptionalDescription(raw.description, errors);
  const tier = parseEquipmentTier(raw.tier, errors);

  if (kind === 'weapon') {
    const category = raw.category;
    if (
      typeof category !== 'string' ||
      !WEAPON_CATEGORIES.includes(category as WeaponCategory)
    ) {
      errors.push('Weapon category is required.');
    }
    const trait = raw.trait;
    if (
      typeof trait !== 'string' ||
      !CHARACTER_TRAIT_KEYS.includes(trait as CharacterTrait)
    ) {
      errors.push('Weapon trait is required.');
    }
    const range = raw.range;
    if (
      typeof range !== 'string' ||
      !WEAPON_RANGES.includes(range as WeaponRange)
    ) {
      errors.push('Weapon range is required.');
    }
    const damageDie = raw.damageDie;
    if (
      typeof damageDie !== 'string' ||
      !WEAPON_DAMAGE_DICE.includes(damageDie as WeaponDamageDie)
    ) {
      errors.push('Weapon damage die is required.');
    }
    const damageModifier = parseBoundedInteger(
      raw.damageModifier,
      'Damage modifier',
      errors,
    );
    const damageType = raw.damageType;
    if (
      typeof damageType !== 'string' ||
      !WEAPON_DAMAGE_TYPES.includes(damageType as WeaponDamageType)
    ) {
      errors.push('Weapon damage type is required.');
    }
    const burden = raw.burden;
    if (
      typeof burden !== 'string' ||
      !WEAPON_BURDENS.includes(burden as WeaponBurden)
    ) {
      errors.push('Weapon burden is required.');
    }

    if (errors.length > 0) return { definition: null, errors };

    const definition: CustomWeaponDefinition = {
      kind: 'weapon',
      tier,
      category: category as WeaponCategory,
      trait: trait as CharacterTrait,
      range: range as WeaponRange,
      damageDie: damageDie as WeaponDamageDie,
      damageModifier,
      damageType: damageType as WeaponDamageType,
      burden: burden as WeaponBurden,
      feature: featureResult.ok ? featureResult.feature : null,
      description,
    };
    return { definition, errors: [] };
  }

  const armorScore = parseBoundedInteger(
    raw.armorScore,
    'Armor Score',
    errors,
  );
  const majorThreshold = parseBoundedInteger(
    raw.majorThreshold,
    'Major Threshold',
    errors,
  );
  const severeThreshold = parseBoundedInteger(
    raw.severeThreshold,
    'Severe Threshold',
    errors,
  );
  const evasionModifier = parseBoundedInteger(
    raw.evasionModifier,
    'Evasion modifier',
    errors,
  );

  if (errors.length > 0) return { definition: null, errors };

  const definition: CustomArmorDefinition = {
    kind: 'armor',
    tier,
    armorScore,
    majorThreshold,
    severeThreshold,
    evasionModifier,
    feature: featureResult.ok ? featureResult.feature : null,
    description,
  };
  return { definition, errors: [] };
}

export function formatWeaponDamage(
  die: WeaponDamageDie,
  modifier: number,
): string {
  if (modifier > 0) return `${die}+${modifier}`;
  if (modifier < 0) return `${die}${modifier}`;
  return die;
}

export function describeCustomEquipment(
  definition: CustomEquipmentDefinition,
): string {
  if (definition.kind === 'weapon') {
    const lines = [
      `Tier: ${definition.tier ?? 1}`,
      `Category: ${definition.category === 'primary' ? 'Primary' : 'Secondary'}`,
      `Trait: ${TRAIT_LABELS[definition.trait]}`,
      `Range: ${definition.range}`,
      `Damage: ${formatWeaponDamage(definition.damageDie, definition.damageModifier)}`,
      `Type: ${DAMAGE_TYPE_LABELS[definition.damageType]}`,
      `Burden: ${BURDEN_LABELS[definition.burden]}`,
    ];
    if (definition.feature) lines.push(`Feature: ${definition.feature}`);
    if (definition.description) lines.push(definition.description);
    return lines.join('\n');
  }

  const lines = [
    `Tier: ${definition.tier ?? 1}`,
    `Armor Score: ${definition.armorScore}`,
    `Major Threshold: ${definition.majorThreshold}`,
    `Severe Threshold: ${definition.severeThreshold}`,
    `Evasion: ${
      definition.evasionModifier > 0
        ? `+${definition.evasionModifier}`
        : definition.evasionModifier
    }`,
  ];
  if (definition.feature) lines.push(`Feature: ${definition.feature}`);
  if (definition.description) lines.push(definition.description);
  return lines.join('\n');
}

export function equipmentKindForCatalogItem(
  catalogItemId: string,
): EquipmentKind | null {
  if (findWeapon(catalogItemId)) return 'weapon';
  if (findArmor(catalogItemId)) return 'armor';
  return null;
}

export function equipmentSlotForCatalogItem(
  catalogItemId: string,
): EquipmentSlot | null {
  const weapon = findWeapon(catalogItemId);
  if (weapon) return weapon.category === 'primary' ? 'primary' : 'secondary';
  if (findArmor(catalogItemId)) return 'armor';
  return null;
}

export function equipmentSlotForCustomDefinition(
  definition: CustomEquipmentDefinition,
): EquipmentSlot {
  if (definition.kind === 'armor') return 'armor';
  return definition.category === 'primary' ? 'primary' : 'secondary';
}

export function equipmentSlotForInventoryItem(item: {
  catalogItemId: string | null;
  customEquipment?: CustomEquipmentDefinition | null;
}): EquipmentSlot | null {
  if (item.customEquipment) {
    return equipmentSlotForCustomDefinition(item.customEquipment);
  }
  if (item.catalogItemId) return equipmentSlotForCatalogItem(item.catalogItemId);
  return null;
}

export function equipmentKindForInventoryItem(item: {
  catalogItemId: string | null;
  customEquipment?: CustomEquipmentDefinition | null;
}): EquipmentKind | null {
  if (item.customEquipment) return item.customEquipment.kind;
  if (item.catalogItemId) return equipmentKindForCatalogItem(item.catalogItemId);
  return null;
}

function featureEvasionModifier(feature: string | null): number {
  const info = equipmentFeatureInfo(feature);
  if (!info) return 0;
  return info.modifiers
    .filter(
      (modifier) =>
        modifier.stat === 'evasion' && modifier.amount !== 0 && info.automated,
    )
    .reduce((total, modifier) => total + modifier.amount, 0);
}

export function armorBaseEvasionModifier(armor: DaggerheartArmor): number {
  return armor.evasionModifier - featureEvasionModifier(armor.feature);
}

/**
 * Converts a catalog weapon/armor, or an edited catalog item's custom override,
 * into the structured definition used by the create/edit forms.
 */
export function customEquipmentFromCatalogItem(
  catalogItemId: string,
): CustomEquipmentDefinition | null {
  const weapon = findWeapon(catalogItemId);
  if (weapon) {
    return {
      kind: 'weapon',
      tier: weapon.tier,
      category: weapon.category,
      trait: weapon.trait,
      range: weapon.range as WeaponRange,
      damageDie: /^d(\d+)/.exec(weapon.damage)?.[0] as WeaponDamageDie,
      damageModifier: (() => {
        const match = /^d\d+([+-]\d+)?$/.exec(weapon.damage);
        return match?.[1] ? Number(match[1]) : 0;
      })(),
      damageType: weapon.damageType,
      burden: weapon.burden,
      feature: weapon.feature,
      description: '',
    };
  }
  const armor = findArmor(catalogItemId);
  if (armor) {
    return {
      kind: 'armor',
      tier: armor.tier,
      armorScore: armor.baseScore,
      majorThreshold: armor.majorThreshold,
      severeThreshold: armor.severeThreshold,
      evasionModifier: Math.max(
        -999,
        Math.min(999, armorBaseEvasionModifier(armor)),
      ),
      feature: armor.feature,
      description: '',
    };
  }
  return null;
}

export interface EquipmentDefinitionRef {
  catalogItemId: string | null;
  customEquipment?: CustomEquipmentDefinition | null;
  name?: string;
}

export function resolveWeaponDefinition(
  item: EquipmentDefinitionRef | null | undefined,
): DaggerheartWeapon | undefined {
  if (!item) return undefined;
  const custom = item.customEquipment;
  if (custom?.kind === 'weapon') {
    return {
      id: item.catalogItemId ?? 'custom:weapon',
      name: item.name ?? 'Custom weapon',
      ruleset: 'core',
      tier: custom.tier ?? 1,
      category: custom.category,
      trait: custom.trait,
      range: custom.range,
      damage: formatWeaponDamage(custom.damageDie, custom.damageModifier),
      damageType: custom.damageType,
      burden: custom.burden,
      feature: custom.feature,
    };
  }
  if (!item.catalogItemId) return undefined;
  return findWeapon(item.catalogItemId);
}

export function resolveArmorDefinition(
  item: EquipmentDefinitionRef | null | undefined,
): DaggerheartArmor | undefined {
  if (!item) return undefined;
  const custom = item.customEquipment;
  if (custom?.kind === 'armor') {
    return {
      id: item.catalogItemId ?? 'custom:armor',
      name: item.name ?? 'Custom equipment',
      ruleset: 'core',
      tier: custom.tier ?? 1,
      baseScore: custom.armorScore,
      majorThreshold: custom.majorThreshold,
      severeThreshold: custom.severeThreshold,
      evasionModifier:
        custom.evasionModifier +
        featureEvasionModifier(custom.feature),
      feature: custom.feature,
    };
  }
  if (!item.catalogItemId) return undefined;
  return findArmor(item.catalogItemId);
}

export function weaponDefinitionForSlot(
  item: EquippedItemInfo | null | undefined,
  slot: EquipmentSlot,
): DaggerheartWeapon | undefined {
  if (!item || slot === 'armor') return undefined;
  const weapon = resolveWeaponDefinition(item);
  if (!weapon) return undefined;
  return (weapon.category === 'primary' ? 'primary' : 'secondary') === slot
    ? weapon
    : undefined;
}

export function armorDefinitionForEquipped(
  item: EquippedItemInfo | null | undefined,
): DaggerheartArmor | undefined {
  if (!item) return undefined;
  return resolveArmorDefinition(item);
}

/** Current maximum loadout size after equipped modifiers such as Attuned. */
export function maxDomainLoadoutForEquipped(equipped: EquippedItems): number {
  const armor = armorDefinitionForEquipped(equipped.armor);
  const info = armor ? equipmentFeatureInfo(armor.feature) : null;
  const delta = info?.name === 'Attuned' ? -1 : 0;
  return Math.max(0, MAX_DOMAIN_LOADOUT + delta);
}

/** @deprecated Use weaponDefinitionForSlot for catalog and custom items. */
export function weaponCatalogForSlot(
  item: EquippedItemInfo | null | undefined,
  slot: EquipmentSlot,
): DaggerheartWeapon | undefined {
  return weaponDefinitionForSlot(item, slot);
}

/** @deprecated Use armorDefinitionForEquipped for catalog and custom items. */
export function armorCatalogForSlot(
  item: EquippedItemInfo | null | undefined,
): DaggerheartArmor | undefined {
  return armorDefinitionForEquipped(item);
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

interface SlotFeature {
  slot: EquipmentSlot;
  item: EquippedItemInfo;
  info: EquipmentFeatureInfo;
}

function applySlotModifiers(
  slot: EquipmentSlot,
  item: EquippedItemInfo | null,
  feature: string | null,
  effects: EquipmentEffects,
  slotFeatures: SlotFeature[],
): void {
  if (!item) return;
  const info = equipmentFeatureInfo(feature);
  if (!info) return;
  slotFeatures.push({ slot, item, info });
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
      source: 'equipment',
    };
    effects.applications.push(applied);
    if (!info.automated) continue;
    addEffectAmount(effects, modifier.stat, modifier.amount);
  }
}

function traitsWithModifiers(
  baseTraits: CharacterTraits | undefined,
  modifiers: Partial<Record<CharacterTrait, number>>,
): CharacterTraits {
  const traits: CharacterTraits = {
    agility: 0,
    strength: 0,
    finesse: 0,
    instinct: 0,
    presence: 0,
    knowledge: 0,
    ...(baseTraits ?? {}),
  };
  for (const trait of CHARACTER_TRAIT_KEYS) {
    traits[trait] += modifiers[trait] ?? 0;
  }
  return traits;
}

function applyDynamicModifiers(
  slotFeatures: SlotFeature[],
  effects: EquipmentEffects,
  context: EquipmentEffectsContext | undefined,
): void {
  if (!context) return;
  const effectiveTraits: CharacterTraits = context.effectiveTraits
    ? { ...context.effectiveTraits }
    : traitsWithModifiers(context.baseTraits, effects.traits);

  for (const { slot, item, info } of slotFeatures) {
    for (const dynamic of info.dynamicModifiers) {
      const amount = dynamic.tier
        ? (context.tier ?? 1)
        : dynamic.trait === 'spellcast'
          ? context.spellcastTrait
            ? effectiveTraits[context.spellcastTrait]
            : 0
          : dynamic.trait
            ? effectiveTraits[dynamic.trait]
            : 0;
      if (!info.automated || amount === 0) continue;
      addEffectAmount(effects, dynamic.stat, amount);
      const applied: AppliedEquipmentModifier = {
        stat: dynamic.stat,
        amount,
        feature: info.name,
        icon: info.icon,
        automated: info.automated,
        hasManualEffects: info.hasManualEffects,
        slot,
        itemId: item.itemId,
        itemName: item.name,
        catalogItemId: item.catalogItemId,
        source: 'equipment',
      };
      effects.applications.push(applied);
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
  const primaryWeapon = weaponDefinitionForSlot(
    equipped.primaryWeapon,
    'primary',
  );
  return primaryWeapon?.burden === 'two-handed';
}

export function deriveEquipmentEffects(
  equipped: EquippedItems,
  context?: EquipmentEffectsContext,
): EquipmentEffects {
  const effects: EquipmentEffects = {
    evasion: 0,
    armorScore: 0,
    majorThreshold: 0,
    severeThreshold: 0,
    hp: 0,
    stress: 0,
    experience: 0,
    traits: {},
    applications: [],
  };
  const slotFeatures: SlotFeature[] = [];

  const primaryWeapon = weaponDefinitionForSlot(
    equipped.primaryWeapon,
    'primary',
  );
  const burdenedByTwoHandedPrimary = primaryWeapon?.burden === 'two-handed';
  const secondaryWeapon = burdenedByTwoHandedPrimary
    ? undefined
    : weaponDefinitionForSlot(equipped.secondaryWeapon, 'secondary');
  const armor = armorDefinitionForEquipped(equipped.armor);

  applySlotModifiers(
    'primary',
    equipped.primaryWeapon,
    primaryWeapon?.feature ?? null,
    effects,
    slotFeatures,
  );
  if (!burdenedByTwoHandedPrimary) {
    applySlotModifiers(
      'secondary',
      equipped.secondaryWeapon,
      secondaryWeapon?.feature ?? null,
      effects,
      slotFeatures,
    );
  }
  applySlotModifiers(
    'armor',
    equipped.armor,
    armor?.feature ?? null,
    effects,
    slotFeatures,
  );

  applyDynamicModifiers(slotFeatures, effects, context);
  return effects;
}

export function deriveEquippedCharacterStats(params: {
  startingEvasion: number;
  level: number;
  baseTraits: CharacterTraits;
  equipped: EquippedItems;
  evasionBonus?: number;
  spellcastTrait?: CharacterTrait | null;
  effectiveTraits?: CharacterTraits;
  tier?: number;
}): DerivedEquippedStats {
  const effects = deriveEquipmentEffects(params.equipped, {
    baseTraits: params.baseTraits,
    effectiveTraits: params.effectiveTraits,
    spellcastTrait: params.spellcastTrait,
    tier: params.tier,
  });
  const armor = armorDefinitionForEquipped(params.equipped.armor);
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

  const effectiveTraits = traitsWithModifiers(
    params.baseTraits,
    params.effectiveTraits
      ? {}
      : effects.traits,
  );
  if (params.effectiveTraits) {
    for (const trait of CHARACTER_TRAIT_KEYS) {
      effectiveTraits[trait] = params.effectiveTraits[trait];
    }
  }

  const baseArmorEvasion = armor ? armorBaseEvasionModifier(armor) : 0;

  return {
    evasion: Math.max(
      0,
      params.startingEvasion +
        baseArmorEvasion +
        effects.evasion +
        (params.evasionBonus ?? 0),
    ),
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
