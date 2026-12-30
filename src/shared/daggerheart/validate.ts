import { DAGGERHEART_CATALOG, PHASE_ONE_CATALOG } from './catalog';
import { CHARACTER_TRAIT_KEYS, isValidTraitSpread } from './derive';
import type {
  CharacterDomainCardType,
  CharacterTraits,
  DaggerheartCatalog,
  PhaseOneCatalog,
} from './types';

const EXPECTED_PHASE_ONE_COUNTS = {
  classes: 13,
  subclasses: 26,
  ancestries: 24,
  communities: 15,
  domains: 10,
  cards: 210,
  armor: 4,
} as const;

const CARDS_PER_ENABLED_DOMAIN = 3;
const CLASS_CARDS_AVAILABLE = 6;
const CARDS_PER_DOMAIN = 21;
const CARD_LEVELS_PER_DOMAIN = 10;
const MAX_CARD_LEVEL = 10;

const CARD_TYPES: readonly CharacterDomainCardType[] = [
  'ability',
  'spell',
  'grimoire',
];

export interface CatalogIssue {
  path: string;
  message: string;
}

export class CatalogValidationError extends Error {
  readonly issues: CatalogIssue[];

  constructor(issues: CatalogIssue[]) {
    super(
      `Daggerheart catalog validation failed with ${issues.length} issue(s): ${issues
        .map((issue) => `${issue.path}: ${issue.message}`)
        .join(' ')}`,
    );
    this.name = 'CatalogValidationError';
    this.issues = issues;
  }
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function validateTraits(
  traits: CharacterTraits,
  path: string,
  addIssue: (path: string, message: string) => void,
): void {
  let inRange = true;
  for (const trait of CHARACTER_TRAIT_KEYS) {
    const amount = traits[trait];
    if (!Number.isInteger(amount) || amount < -1 || amount > 2) {
      addIssue(
        `${path}.suggestedTraits.${trait}`,
        'Suggested trait values must be integers between -1 and +2.',
      );
      inRange = false;
    }
  }

  if (inRange && !isValidTraitSpread(traits)) {
    addIssue(
      `${path}.suggestedTraits`,
      'Suggested traits must be one +2, two +1, two +0, and one -1.',
    );
  }
}

/**
 * Checks the catalog and the enabled phase-one slice at startup and in
 * `npm run check:catalog`. Throws `CatalogValidationError` with every issue.
 */
export function validateDaggerheartCatalog(
  catalog: DaggerheartCatalog = DAGGERHEART_CATALOG,
  enabled: PhaseOneCatalog = PHASE_ONE_CATALOG,
): void {
  const issues: CatalogIssue[] = [];
  const addIssue = (path: string, message: string): void => {
    issues.push({ path, message });
  };

  const collections: Array<[string, Array<{ id: string }>]> = [
    ['classes', catalog.classes],
    ['subclasses', catalog.subclasses],
    ['ancestries', catalog.ancestries],
    ['communities', catalog.communities],
    ['domains', catalog.domains],
    ['cards', catalog.cards],
    ['weapons', catalog.weapons],
    ['armor', catalog.armor],
  ];

  const allIds = new Map<string, string>();
  for (const [collectionName, entries] of collections) {
    const localIds = new Set<string>();
    for (const entry of entries) {
      if (!isNonEmptyString(entry.id)) {
        addIssue(`${collectionName}[]`, 'Every entry needs a non-empty id.');
        continue;
      }
      if (localIds.has(entry.id)) {
        addIssue(
          `${collectionName}[${entry.id}]`,
          'Duplicate id within this collection.',
        );
      }
      localIds.add(entry.id);

      const existingCollection = allIds.get(entry.id);
      if (existingCollection) {
        addIssue(
          `${collectionName}[${entry.id}]`,
          `Id is already used by ${existingCollection}.`,
        );
      } else {
        allIds.set(entry.id, collectionName);
      }
    }
  }

  for (const classRecord of catalog.classes) {
    const path = `classes[${classRecord.id}]`;
    if (!isNonEmptyString(classRecord.name)) {
      addIssue(path, 'Class name is required.');
    }
    if (!isNonEmptyString(classRecord.summary)) {
      addIssue(path, 'Class summary is required.');
    }
    if (!Number.isInteger(classRecord.startingEvasion) || classRecord.startingEvasion < 1) {
      addIssue(path, 'Starting Evasion must be a positive integer.');
    }
    if (!Number.isInteger(classRecord.startingHp) || classRecord.startingHp < 1) {
      addIssue(path, 'Starting HP must be a positive integer.');
    }

    validateTraits(classRecord.suggestedTraits, path, addIssue);

    if (classRecord.domains.length !== 2) {
      addIssue(path, 'A class must have exactly two domains.');
    }
    for (const domainId of classRecord.domains) {
      if (!catalog.domains.some((domain) => domain.id === domainId)) {
        addIssue(path, `Unknown domain id: ${domainId}`);
      }
    }

    if (classRecord.subclassIds.length !== 2) {
      addIssue(path, 'A class must have exactly two subclasses.');
    }
    for (const subclassId of classRecord.subclassIds) {
      const subclass = catalog.subclasses.find(
        (entry) => entry.id === subclassId,
      );
      if (!subclass) {
        addIssue(path, `Unknown subclass id: ${subclassId}`);
      } else if (subclass.classId !== classRecord.id) {
        addIssue(path, `Subclass ${subclass.id} belongs to ${subclass.classId}.`);
      }
    }

    const armor = catalog.armor.find(
      (entry) => entry.id === classRecord.armorId,
    );
    if (!armor) {
      addIssue(path, `Unknown armor id: ${classRecord.armorId}`);
    } else if (armor.name !== classRecord.suggestedEquipment.armor) {
      addIssue(
        path,
        'Suggested equipment armor name does not match the selected armor.',
      );
    }

    if (!isNonEmptyString(classRecord.suggestedEquipment.primaryWeapon)) {
      addIssue(path, 'Suggested primary weapon is required.');
    } else if (
      !catalog.weapons.some(
        (entry) => entry.name === classRecord.suggestedEquipment.primaryWeapon,
      )
    ) {
      addIssue(path, 'Suggested primary weapon is not in the catalog.');
    }
    if (
      classRecord.suggestedEquipment.secondaryWeapon !== null &&
      !isNonEmptyString(classRecord.suggestedEquipment.secondaryWeapon)
    ) {
      addIssue(path, 'Suggested secondary weapon must be a name or null.');
    } else if (
      classRecord.suggestedEquipment.secondaryWeapon !== null &&
      !catalog.weapons.some(
        (entry) => entry.name === classRecord.suggestedEquipment.secondaryWeapon,
      )
    ) {
      addIssue(path, 'Suggested secondary weapon is not in the catalog.');
    }
    if (!isNonEmptyString(classRecord.hopeFeature.name)) {
      addIssue(path, 'Hope feature name is required.');
    }
    if (!isNonEmptyString(classRecord.hopeFeature.summary)) {
      addIssue(path, 'Hope feature summary is required.');
    }
    if (classRecord.classFeatures.length === 0) {
      addIssue(path, 'At least one class feature is required.');
    }
    for (const feature of classRecord.classFeatures) {
      if (!isNonEmptyString(feature.name) || !isNonEmptyString(feature.summary)) {
        addIssue(path, 'Class features need a name and summary.');
      }
    }
  }

  for (const subclass of catalog.subclasses) {
    const path = `subclasses[${subclass.id}]`;
    if (!isNonEmptyString(subclass.name)) {
      addIssue(path, 'Subclass name is required.');
    }
    if (!isNonEmptyString(subclass.summary)) {
      addIssue(path, 'Subclass summary is required.');
    }
    if (!catalog.classes.some((entry) => entry.id === subclass.classId)) {
      addIssue(path, `Unknown class id: ${subclass.classId}`);
    }
    if (subclass.ruleset !== 'core' && subclass.ruleset !== 'hope-and-fear') {
      addIssue(path, 'Subclass ruleset is invalid.');
    }
    if (
      subclass.spellcastTrait !== null &&
      !CHARACTER_TRAIT_KEYS.includes(subclass.spellcastTrait)
    ) {
      addIssue(path, 'Subclass spellcast trait is invalid.');
    }
    for (const [phase, features] of [
      ['foundation', subclass.foundationFeatures],
      ['specialization', subclass.specializationFeatures],
      ['mastery', subclass.masteryFeatures],
    ] as const) {
      if (!Array.isArray(features) || features.length === 0) {
        addIssue(path, `Subclass ${phase} features are required.`);
        continue;
      }
      for (const feature of features) {
        if (!isNonEmptyString(feature.name) || !isNonEmptyString(feature.summary)) {
          addIssue(path, `Subclass ${phase} features need a name and summary.`);
        }
      }
    }
  }

  for (const ancestry of catalog.ancestries) {
    const path = `ancestries[${ancestry.id}]`;
    if (!isNonEmptyString(ancestry.name)) {
      addIssue(path, 'Ancestry name is required.');
    }
    if (!isNonEmptyString(ancestry.summary)) {
      addIssue(path, 'Ancestry summary is required.');
    }
    if (ancestry.features.length === 0) {
      addIssue(path, 'At least one ancestry feature is required.');
    }
    for (const feature of ancestry.features) {
      if (!isNonEmptyString(feature.name) || !isNonEmptyString(feature.summary)) {
        addIssue(path, 'Ancestry features need a name and summary.');
      }
    }
  }

  for (const community of catalog.communities) {
    const path = `communities[${community.id}]`;
    if (!isNonEmptyString(community.name)) {
      addIssue(path, 'Community name is required.');
    }
    if (!isNonEmptyString(community.summary)) {
      addIssue(path, 'Community summary is required.');
    }
    if (community.features.length === 0) {
      addIssue(path, 'At least one community feature is required.');
    }
    for (const feature of community.features) {
      if (!isNonEmptyString(feature.name) || !isNonEmptyString(feature.summary)) {
        addIssue(path, 'Community features need a name and summary.');
      }
    }
  }

  for (const domain of catalog.domains) {
    const path = `domains[${domain.id}]`;
    if (!isNonEmptyString(domain.name)) {
      addIssue(path, 'Domain name is required.');
    }
    if (!isNonEmptyString(domain.summary)) {
      addIssue(path, 'Domain summary is required.');
    }
  }

  for (const card of catalog.cards) {
    const path = `cards[${card.id}]`;
    if (!isNonEmptyString(card.name)) {
      addIssue(path, 'Card name is required.');
    }
    if (!isNonEmptyString(card.summary)) {
      addIssue(path, 'Card summary is required.');
    }
    if (!isNonEmptyString(card.rulesText)) {
      addIssue(path, 'Card rules text is required.');
    }
    if (!catalog.domains.some((domain) => domain.id === card.domainId)) {
      addIssue(path, `Unknown domain id: ${card.domainId}`);
    }
    if (
      !Number.isInteger(card.level) ||
      card.level < 1 ||
      card.level > MAX_CARD_LEVEL
    ) {
      addIssue(path, `Card level must be an integer from 1 to ${MAX_CARD_LEVEL}.`);
    }
    if (!Number.isInteger(card.recallCost) || card.recallCost < 0) {
      addIssue(path, 'Recall cost must be a non-negative integer.');
    }
    if (!CARD_TYPES.includes(card.type)) {
      addIssue(path, `Unknown card type: ${String(card.type)}`);
    }
  }

  for (const weapon of catalog.weapons) {
    const path = `weapons[${weapon.id}]`;
    if (!isNonEmptyString(weapon.name)) {
      addIssue(path, 'Weapon name is required.');
    }
    if (![1, 2, 3, 4].includes(weapon.tier)) {
      addIssue(path, 'Weapon tier must be 1, 2, 3, or 4.');
    }
    if (weapon.category !== 'primary' && weapon.category !== 'secondary') {
      addIssue(path, 'Weapon category must be primary or secondary.');
    }
    if (!isNonEmptyString(weapon.range)) {
      addIssue(path, 'Weapon range is required.');
    }
    if (!isNonEmptyString(weapon.damage)) {
      addIssue(path, 'Weapon damage is required.');
    }
    if (
      weapon.damageType !== 'physical' &&
      weapon.damageType !== 'magic' &&
      weapon.damageType !== 'physical-or-magic'
    ) {
      addIssue(path, 'Weapon damage type is invalid.');
    }
    if (weapon.burden !== 'one-handed' && weapon.burden !== 'two-handed') {
      addIssue(path, 'Weapon burden must be one-handed or two-handed.');
    }
    if (!CHARACTER_TRAIT_KEYS.includes(weapon.trait)) {
      addIssue(path, 'Weapon trait is invalid.');
    }
  }

  for (const armor of catalog.armor) {
    const path = `armor[${armor.id}]`;
    if (!isNonEmptyString(armor.name)) {
      addIssue(path, 'Armor name is required.');
    }
    if (![1, 2, 3, 4].includes(armor.tier)) {
      addIssue(path, 'Armor tier must be 1, 2, 3, or 4.');
    }
    if (!Number.isInteger(armor.baseScore) || armor.baseScore < 0) {
      addIssue(path, 'Armor base score must be a non-negative integer.');
    }
    if (
      !Number.isInteger(armor.majorThreshold) ||
      !Number.isInteger(armor.severeThreshold) ||
      armor.majorThreshold >= armor.severeThreshold
    ) {
      addIssue(path, 'Severe threshold must be greater than major threshold.');
    }
    if (!Number.isInteger(armor.evasionModifier)) {
      addIssue(path, 'Armor Evasion modifier must be an integer.');
    }
    if (armor.ruleset !== 'core' && armor.ruleset !== 'hope-and-fear') {
      addIssue(path, 'Armor ruleset is invalid.');
    }
  }

  const enabledGroups: Array<{
    label: string;
    ids: readonly string[];
    entries: Array<{ id: string }>;
    expected: number;
  }> = [
    {
      label: 'classIds',
      ids: enabled.classIds,
      entries: catalog.classes,
      expected: EXPECTED_PHASE_ONE_COUNTS.classes,
    },
    {
      label: 'ancestryIds',
      ids: enabled.ancestryIds,
      entries: catalog.ancestries,
      expected: EXPECTED_PHASE_ONE_COUNTS.ancestries,
    },
    {
      label: 'communityIds',
      ids: enabled.communityIds,
      entries: catalog.communities,
      expected: EXPECTED_PHASE_ONE_COUNTS.communities,
    },
    {
      label: 'domainIds',
      ids: enabled.domainIds,
      entries: catalog.domains,
      expected: EXPECTED_PHASE_ONE_COUNTS.domains,
    },
    {
      label: 'cardIds',
      ids: enabled.cardIds,
      entries: catalog.cards,
      expected: EXPECTED_PHASE_ONE_COUNTS.cards,
    },
    {
      label: 'armorIds',
      ids: enabled.armorIds,
      entries: catalog.armor,
      expected: EXPECTED_PHASE_ONE_COUNTS.armor,
    },
  ];

  for (const group of enabledGroups) {
    if (group.ids.length !== group.expected) {
      addIssue(
        `PHASE_ONE_CATALOG.${group.label}`,
        `Expected ${group.expected} enabled ids, found ${group.ids.length}.`,
      );
    }

    const seen = new Set<string>();
    for (const id of group.ids) {
      if (seen.has(id)) {
        addIssue(
          `PHASE_ONE_CATALOG.${group.label}`,
          `Duplicate enabled id: ${id}`,
        );
      }
      seen.add(id);

      if (!group.entries.some((entry) => entry.id === id)) {
        addIssue(
          `PHASE_ONE_CATALOG.${group.label}`,
          `Enabled id does not exist in the catalog: ${id}`,
        );
      }
    }
  }

  const enabledClasses = catalog.classes.filter((entry) =>
    enabled.classIds.includes(entry.id),
  );
  const enabledCards = catalog.cards.filter((card) =>
    enabled.cardIds.includes(card.id),
  );

  const enabledSubclassIds = enabledClasses.flatMap(
    (entry) => entry.subclassIds,
  );
  if (enabledSubclassIds.length !== EXPECTED_PHASE_ONE_COUNTS.subclasses) {
    addIssue(
      'PHASE_ONE_CATALOG.classIds',
      `Expected ${EXPECTED_PHASE_ONE_COUNTS.subclasses} subclasses from enabled classes, found ${enabledSubclassIds.length}.`,
    );
  }

  for (const classRecord of enabledClasses) {
    const path = `classes[${classRecord.id}]`;

    if (classRecord.domains.length !== 2) {
      addIssue(path, 'Enabled class must have exactly two domains.');
    }
    if (classRecord.subclassIds.length !== 2) {
      addIssue(path, 'Enabled class must have exactly two subclasses.');
    }

    for (const domainId of classRecord.domains) {
      if (!enabled.domainIds.includes(domainId)) {
        addIssue(path, `Enabled class domain is not enabled: ${domainId}`);
        continue;
      }

      const domainsCards = enabledCards.filter(
        (card) => card.domainId === domainId && card.level === 1,
      );
      if (domainsCards.length !== CARDS_PER_ENABLED_DOMAIN) {
        addIssue(
          path,
          `Enabled domain ${domainId} must have exactly ${CARDS_PER_ENABLED_DOMAIN} level-1 cards, found ${domainsCards.length}.`,
        );
      }
    }

    const classCards = enabledCards.filter(
      (card) =>
        card.level === 1 && classRecord.domains.includes(card.domainId),
    );
    if (classCards.length !== CLASS_CARDS_AVAILABLE) {
      addIssue(
        path,
        `Enabled class must have exactly ${CLASS_CARDS_AVAILABLE} level-1 cards available, found ${classCards.length}.`,
      );
    }
  }

  for (const domainId of enabled.domainIds) {
    const domainCards = enabledCards.filter(
      (card) => card.domainId === domainId,
    );
    if (domainCards.length !== CARDS_PER_DOMAIN) {
      addIssue(
        `PHASE_ONE_CATALOG.domainIds`,
        `Enabled domain ${domainId} must have ${CARDS_PER_DOMAIN} cards in the full library, found ${domainCards.length}.`,
      );
    }

    const levels = new Set(domainCards.map((card) => card.level));
    const hasEveryLevel = Array.from(
      { length: MAX_CARD_LEVEL },
      (_, index) => index + 1,
    ).every((level) => levels.has(level));
    if (levels.size !== CARD_LEVELS_PER_DOMAIN || !hasEveryLevel) {
      addIssue(
        `PHASE_ONE_CATALOG.domainIds`,
        `Enabled domain ${domainId} must have cards at every level from 1 to ${MAX_CARD_LEVEL}.`,
      );
    }

    const starterCards = domainCards.filter((card) => card.level === 1);
    if (starterCards.length !== CARDS_PER_ENABLED_DOMAIN) {
      addIssue(
        `PHASE_ONE_CATALOG.domainIds`,
        `Enabled domain ${domainId} must have exactly ${CARDS_PER_ENABLED_DOMAIN} level-1 cards, found ${starterCards.length}.`,
      );
    }
  }

  for (const cardId of enabled.cardIds) {
    const card = catalog.cards.find((entry) => entry.id === cardId);
    if (!card) continue;
    if (!enabled.domainIds.includes(card.domainId)) {
      addIssue(
        `PHASE_ONE_CATALOG.cardIds`,
        `Enabled card ${card.id} belongs to a disabled domain: ${card.domainId}`,
      );
    }
  }

  if (issues.length > 0) {
    throw new CatalogValidationError(issues);
  }
}
