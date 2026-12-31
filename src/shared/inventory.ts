import {
  DAGGERHEART_CATALOG,
  findArmor,
  findWeapon,
} from './daggerheart';
import {
  findArmorByName,
  findWeaponByName,
} from './daggerheart/catalog';
import type {
  CharacterEquipment,
  CharacterRuleset,
  CustomEquipmentDefinition,
  DaggerheartArmor,
  DaggerheartWeapon,
  EquipmentSlot,
  EquipmentTier,
  WeaponBurden,
  WeaponDamageType,
} from './daggerheart/types';

export const INVENTORY_NAME_MAX = 80;
export const INVENTORY_DESCRIPTION_MAX = 2000;
export const GOLD_TRACK_SLOTS = 9;

export type GoldTrackKey = 'handfuls' | 'bags' | 'chests';

export const GOLD_TRACK_KEYS: readonly GoldTrackKey[] = [
  'handfuls',
  'bags',
  'chests',
];

export interface CharacterGold {
  handfuls: number;
  bags: number;
  chests: number;
}

export const EMPTY_GOLD: CharacterGold = {
  handfuls: 0,
  bags: 0,
  chests: 0,
};

export interface InventoryItem {
  id: string;
  campaignId: string;
  /** null means the shared Party inventory. */
  characterId: string | null;
  name: string;
  description: string;
  catalogItemId: string | null;
  customEquipment: CustomEquipmentDefinition | null;
  equippedSlot: EquipmentSlot | null;
  createdAt: number;
  updatedAt: number;
}

export function isEquippableInventoryItem(item: {
  catalogItemId: string | null;
  customEquipment?: CustomEquipmentDefinition | null;
}): boolean {
  return item.catalogItemId !== null || Boolean(item.customEquipment);
}

export interface SuggestedInventoryItem {
  slot: EquipmentSlot;
  catalogItemId: string;
  name: string;
  description: string;
}

export interface InventoryCharacterTab {
  id: string;
  name: string;
  imageUrl: string | null;
  gold: CharacterGold;
  assignedTo: { participantId: string; participantName: string } | null;
  items: InventoryItem[];
}

export interface InventorySnapshot {
  party: InventoryItem[];
  characters: InventoryCharacterTab[];
  selfCharacterId: string | null;
  isGm: boolean;
}

export type InventoryCatalogKind = 'weapon' | 'armor';

export interface InventoryCatalogEntry {
  id: string;
  kind: InventoryCatalogKind;
  name: string;
  ruleset: CharacterRuleset;
  tier: EquipmentTier;
  typeLabel: string;
  summary: string;
}

export interface InventoryCatalogDefaults {
  name: string;
  description: string;
}

const RULESET_LABELS: Record<CharacterRuleset, string> = {
  core: 'Core',
  'hope-and-fear': 'Hope & Fear',
};

const TRAIT_LABELS = {
  agility: 'Agility',
  strength: 'Strength',
  finesse: 'Finesse',
  instinct: 'Instinct',
  presence: 'Presence',
  knowledge: 'Knowledge',
} as const;

const DAMAGE_TYPE_LABELS: Record<WeaponDamageType, string> = {
  physical: 'Physical',
  magic: 'Magic',
  'physical-or-magic': 'Physical / Magic',
};

const BURDEN_LABELS: Record<WeaponBurden, string> = {
  'one-handed': 'One-Handed',
  'two-handed': 'Two-Handed',
};

function formatEvasionModifier(modifier: number): string {
  return modifier > 0 ? `+${modifier}` : String(modifier);
}

function weaponDescription(weapon: DaggerheartWeapon): string {
  const lines = [
    `Tier: ${weapon.tier}`,
    `Trait: ${TRAIT_LABELS[weapon.trait]}`,
    `Range: ${weapon.range}`,
    `Damage: ${weapon.damage}`,
    `Type: ${DAMAGE_TYPE_LABELS[weapon.damageType]}`,
    `Burden: ${BURDEN_LABELS[weapon.burden]}`,
  ];
  if (weapon.feature) lines.push(`Feature: ${weapon.feature}`);
  return lines.join('\n');
}

function armorDescription(armor: DaggerheartArmor): string {
  const lines = [
    `Tier: ${armor.tier}`,
    `Armor Score: ${armor.baseScore}`,
    `Major Threshold: ${armor.majorThreshold}`,
    `Severe Threshold: ${armor.severeThreshold}`,
    `Evasion: ${formatEvasionModifier(armor.evasionModifier)}`,
  ];
  if (armor.feature) lines.push(`Feature: ${armor.feature}`);
  return lines.join('\n');
}

function weaponTypeLabel(weapon: DaggerheartWeapon): string {
  const category = weapon.category === 'primary' ? 'Primary' : 'Secondary';
  return `${category} weapon · Tier ${weapon.tier} · ${RULESET_LABELS[weapon.ruleset]}`;
}

function armorTypeLabel(armor: DaggerheartArmor): string {
  return `Armor · Tier ${armor.tier} · ${RULESET_LABELS[armor.ruleset]}`;
}

const CATALOG_ENTRIES: InventoryCatalogEntry[] = [
  ...DAGGERHEART_CATALOG.weapons.map((weapon) => ({
    id: weapon.id,
    kind: 'weapon' as const,
    name: weapon.name,
    ruleset: weapon.ruleset,
    tier: weapon.tier,
    typeLabel: weaponTypeLabel(weapon),
    summary: weapon.feature ?? `${weapon.range} ${weapon.damage}`,
  })),
  ...DAGGERHEART_CATALOG.armor.map((armor) => ({
    id: armor.id,
    kind: 'armor' as const,
    name: armor.name,
    ruleset: armor.ruleset,
    tier: armor.tier,
    typeLabel: armorTypeLabel(armor),
    summary: armor.feature ?? `Armor score ${armor.baseScore}`,
  })),
].sort((left, right) => compareAlphabetically(left.name, right.name));

const CATALOG_ENTRY_BY_ID = new Map(
  CATALOG_ENTRIES.map((entry) => [entry.id, entry]),
);

export function compareAlphabetically(left: string, right: string): number {
  return (
    left.localeCompare(right, undefined, { sensitivity: 'base' }) ||
    left.localeCompare(right)
  );
}

/** Alphabetical inventory ordering used everywhere V1 lists items. */
export function sortInventoryItems(items: InventoryItem[]): InventoryItem[] {
  return [...items].sort(
    (left, right) =>
      compareAlphabetically(left.name, right.name) ||
      left.createdAt - right.createdAt ||
      left.id.localeCompare(right.id),
  );
}

export function listInventoryCatalogEntries(): InventoryCatalogEntry[] {
  return CATALOG_ENTRIES;
}

export function findInventoryCatalogEntry(
  id: string,
): InventoryCatalogEntry | undefined {
  return CATALOG_ENTRY_BY_ID.get(id);
}

/**
 * Default name and description for a predefined catalog item. These values are
 * only copied into a new inventory item; editing an item never changes them.
 */
export function inventoryCatalogDefaults(
  catalogItemId: string,
): InventoryCatalogDefaults | null {
  const weapon = findWeapon(catalogItemId);
  if (weapon) {
    return { name: weapon.name, description: weaponDescription(weapon) };
  }
  const armor = findArmor(catalogItemId);
  if (armor) {
    return { name: armor.name, description: armorDescription(armor) };
  }
  return null;
}


/** Starter inventory items seeded from a class's suggested equipment. */
export function suggestedInventoryItems(
  equipment: CharacterEquipment,
): SuggestedInventoryItem[] {
  const entries: Array<{
    slot: EquipmentSlot;
    name: string;
    catalogItemId: string | null | undefined;
  }> = [
    {
      slot: 'primary',
      name: equipment.primaryWeapon,
      catalogItemId: findWeaponByName(equipment.primaryWeapon)?.id,
    },
    {
      slot: 'secondary',
      name: equipment.secondaryWeapon ?? '',
      catalogItemId: equipment.secondaryWeapon
        ? findWeaponByName(equipment.secondaryWeapon)?.id
        : undefined,
    },
    {
      slot: 'armor',
      name: equipment.armor,
      catalogItemId: findArmorByName(equipment.armor)?.id,
    },
  ];

  const items: SuggestedInventoryItem[] = [];
  for (const entry of entries) {
    if (!entry.name || !entry.catalogItemId) continue;
    const defaults = inventoryCatalogDefaults(entry.catalogItemId);
    if (!defaults) continue;
    items.push({
      slot: entry.slot,
      catalogItemId: entry.catalogItemId,
      name: defaults.name,
      description: defaults.description,
    });
  }
  return items;
}
