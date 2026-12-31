export type CharacterRuleset = 'core' | 'hope-and-fear';

export type CharacterSource = 'gm' | 'player';

export type CharacterTrait =
  | 'agility'
  | 'strength'
  | 'finesse'
  | 'instinct'
  | 'presence'
  | 'knowledge';

export type CharacterDomainCardType = 'ability' | 'spell' | 'grimoire';

export interface CharacterTraits {
  agility: number;
  strength: number;
  finesse: number;
  instinct: number;
  presence: number;
  knowledge: number;
}

export type ExperienceBonusSource = 'purposeful-design' | 'master-of-the-craft';

export interface CharacterExperienceBonus {
  source: ExperienceBonusSource;
  amount: number;
}

export interface CharacterExperience {
  name: string;
  modifier: number;
  /** Permanent source bonuses stored on the Experience itself. */
  bonuses?: CharacterExperienceBonus[];
}

export type VitalityBenefit = 'hp' | 'stress' | 'thresholds';

export interface CharacterEquipment {
  primaryWeapon: string;
  secondaryWeapon: string | null;
  armor: string;
}

export type EquipmentSlot = 'primary' | 'secondary' | 'armor';

export type EquipmentKind = 'weapon' | 'armor';

export type EquipmentTier = 1 | 2 | 3 | 4;

export type CharacterTier = 1 | 2 | 3 | 4;

export type WeaponDamageDie = 'd4' | 'd6' | 'd8' | 'd10' | 'd12' | 'd20';

export type WeaponRange =
  | 'Melee'
  | 'Very Close'
  | 'Close'
  | 'Far'
  | 'Very Far';

export interface CustomWeaponDefinition {
  kind: 'weapon';
  tier: EquipmentTier;
  category: WeaponCategory;
  trait: CharacterTrait;
  range: WeaponRange;
  damageDie: WeaponDamageDie;
  damageModifier: number;
  damageType: WeaponDamageType;
  burden: WeaponBurden;
  /** Canonical feature name and description, or null for no feature. */
  feature: string | null;
  /** Optional free-text additional effects; never parsed for stat modifiers. */
  description: string;
}

export interface CustomArmorDefinition {
  kind: 'armor';
  tier: EquipmentTier;
  armorScore: number;
  majorThreshold: number;
  severeThreshold: number;
  evasionModifier: number;
  /** Canonical feature name and description, or null for no feature. */
  feature: string | null;
  /** Optional free-text additional effects; never parsed for stat modifiers. */
  description: string;
}

export type CustomEquipmentDefinition =
  | CustomWeaponDefinition
  | CustomArmorDefinition;

export interface EquippedItemInfo {
  itemId: string;
  name: string;
  catalogItemId: string | null;
  customEquipment?: CustomEquipmentDefinition | null;
  slot: EquipmentSlot;
}

export interface EquippedItems {
  primaryWeapon: EquippedItemInfo | null;
  secondaryWeapon: EquippedItemInfo | null;
  armor: EquippedItemInfo | null;
}

export interface CharacterVital {
  current: number;
  max: number;
}

export type CharacterVitalKey = 'hp' | 'stress' | 'hope' | 'armor';

export interface CharacterFeature {
  name: string;
  source: string;
  summary: string;
  itemId?: string;
}

export interface CharacterDamageThresholds {
  major: number;
  severe: number;
}

export type AdvancementKind =
  | 'traits'
  | 'hp'
  | 'stress'
  | 'experiences'
  | 'domain'
  | 'evasion'
  | 'subclass'
  | 'proficiency'
  | 'multiclass';

export type SubclassRank = 'foundation' | 'specialization' | 'mastery';

export interface CharacterMulticlass {
  classId: string;
  domainId: string;
  subclassId: string;
}

export interface AdvancementChoice {
  kind: AdvancementKind;
  cost: 1 | 2;
  /** The tier slot (2–4) this advancement marks on the character guide. */
  tier: 2 | 3 | 4;
  traits?: [CharacterTrait, CharacterTrait];
  experienceNames?: [string, string];
  cardId?: string;
  cardLocation?: 'loadout' | 'vault';
  multiclass?: {
    classId: string;
    domainId: string;
    subclassId: string;
  };
}

export interface LevelUpCardExchange {
  removedCardId: string;
  addedCardId: string;
}

export interface LevelUpRecord {
  level: number;
  completedAt: number;
  completedBy: 'player' | 'gm';
  newExperienceName?: string | null;
  advancements: AdvancementChoice[];
  acquiredCardId: string;
  acquiredCardLocation: 'loadout' | 'vault';
  movedToVaultCardIds: string[];
  exchange?: LevelUpCardExchange | null;
}

export interface CharacterProgression {
  version: 1;
  traitMarks: CharacterTrait[];
  records: LevelUpRecord[];
  subclassRank: SubclassRank;
  multiclass: CharacterMulticlass | null;
  pendingLevelUps: number[];
  /** Chosen permanent benefits for the passive Vitality domain card. */
  vitalityBenefits?: VitalityBenefit[];
}

/** Fields the creator and server accept when creating or editing a character. */
export interface CharacterInput {
  name: string;
  pronouns: string | null;
  classId: string;
  subclassId: string;
  ancestryId: string;
  communityId: string;
  level: number;
  traits: CharacterTraits;
  experiences: CharacterExperience[];
  domainCardIds: string[];
  equipment?: CharacterEquipment;
  domainLoadoutIds?: string[];
  domainVaultIds?: string[];
  progression?: CharacterProgression;
  proficiency?: number;
  imageUrl: string | null;
}

/** Numeric sheet values stored on a character row. */
export interface CharacterSheetSnapshot {
  ruleset: CharacterRuleset;
  level: number;
  tier: CharacterTier;
  evasion: number;
  damageThresholds: CharacterDamageThresholds;
  proficiency: number;
  hp: CharacterVital;
  stress: CharacterVital;
  hope: CharacterVital;
  armor: CharacterVital & { name: string };
  traits: CharacterTraits;
  experiences: CharacterExperience[];
  equipment: CharacterEquipment;
  equippedItems?: EquippedItems;
  domainCardIds: string[];
  domainLoadoutIds: string[];
  domainVaultIds: string[];
  progression: CharacterProgression;
  pendingLevelUps: number[];
}

/** Numbers and feature labels derived from the catalog and the character's choices. */
export interface DerivedCharacterSheet extends CharacterSheetSnapshot {
  features: CharacterFeature[];
}

/** Durable row shape returned by the server for a campaign character. */
export interface CampaignCharacter extends CharacterSheetSnapshot {
  id: string;
  campaignId: string;
  name: string;
  pronouns: string | null;
  classId: string;
  subclassId: string;
  ancestryId: string;
  communityId: string;
  imageUrl: string | null;
  source: CharacterSource;
  selectable: boolean;
  equippedItems: EquippedItems;
  createdAt: number;
  updatedAt: number;
}

export interface PublicCharacterSummary {
  id: string;
  name: string;
  classId: string;
  subclassId: string;
  ancestryId: string;
  communityId: string;
  imageUrl: string | null;
  source: CharacterSource;
}

export interface CharacterListItem extends PublicCharacterSummary {
  level: number;
  proficiency: number;
  pendingLevelUps: number[];
  assignedTo: { participantId: string; participantName: string } | null;
}

export interface GmCharacterListItem extends CharacterListItem {
  selectable: boolean;
  evasion: number;
  damageThresholds: CharacterDamageThresholds;
  proficiency: number;
  equipment: CharacterEquipment;
  equippedItems: EquippedItems;
}

export interface DaggerheartFeature {
  name: string;
  summary: string;
}

export interface DaggerheartSubclass {
  id: string;
  classId: string;
  name: string;
  summary: string;
  ruleset: CharacterRuleset;
  spellcastTrait: CharacterTrait | null;
  foundationFeatures: DaggerheartFeature[];
  specializationFeatures: DaggerheartFeature[];
  masteryFeatures: DaggerheartFeature[];
}

export interface DaggerheartClass {
  id: string;
  name: string;
  ruleset: CharacterRuleset;
  summary: string;
  domains: [string, string];
  startingEvasion: number;
  startingHp: number;
  suggestedTraits: CharacterTraits;
  subclassIds: [string, string];
  hopeFeature: DaggerheartFeature;
  classFeatures: DaggerheartFeature[];
  armorId: string;
  suggestedEquipment: CharacterEquipment;
}

export interface DaggerheartAncestry {
  id: string;
  name: string;
  ruleset: CharacterRuleset;
  summary: string;
  features: DaggerheartFeature[];
}

export interface DaggerheartCommunity {
  id: string;
  name: string;
  ruleset: CharacterRuleset;
  summary: string;
  features: DaggerheartFeature[];
}

export interface DaggerheartDomain {
  id: string;
  name: string;
  ruleset: CharacterRuleset;
  summary: string;
}

export interface DaggerheartDomainCard {
  id: string;
  name: string;
  domainId: string;
  level: number;
  recallCost: number;
  type: CharacterDomainCardType;
  summary: string;
  /** Full SRD card text, shown on the character sheet. */
  rulesText: string;
}

export type WeaponCategory = 'primary' | 'secondary';

export type WeaponDamageType = 'physical' | 'magic' | 'physical-or-magic';

export type WeaponBurden = 'one-handed' | 'two-handed';

export interface DaggerheartWeapon {
  id: string;
  name: string;
  ruleset: CharacterRuleset;
  tier: EquipmentTier;
  category: WeaponCategory;
  trait: CharacterTrait;
  range: string;
  damage: string;
  damageType: WeaponDamageType;
  burden: WeaponBurden;
  feature: string | null;
}

export interface DaggerheartArmor {
  id: string;
  name: string;
  ruleset: CharacterRuleset;
  tier: EquipmentTier;
  baseScore: number;
  majorThreshold: number;
  severeThreshold: number;
  evasionModifier: number;
  feature: string | null;
}

export interface DaggerheartCatalog {
  classes: DaggerheartClass[];
  subclasses: DaggerheartSubclass[];
  ancestries: DaggerheartAncestry[];
  communities: DaggerheartCommunity[];
  domains: DaggerheartDomain[];
  cards: DaggerheartDomainCard[];
  weapons: DaggerheartWeapon[];
  armor: DaggerheartArmor[];
}

/** The ids enabled for the phase-one creator. Expanding later adds ids here. */
export interface PhaseOneCatalog {
  classIds: readonly string[];
  ancestryIds: readonly string[];
  communityIds: readonly string[];
  domainIds: readonly string[];
  cardIds: readonly string[];
  armorIds: readonly string[];
}
