import assert from 'node:assert/strict';
import {
  CHARACTER_TRAIT_KEYS,
  DAGGERHEART_CATALOG,
  PHASE_ONE_CATALOG,
  CharacterValidationError,
  deriveCharacterSheet,
  validateCharacterInput,
  validateDaggerheartCatalog,
} from '../src/shared/daggerheart/index';
import type {
  CharacterRuleset,
  DaggerheartClass,
} from '../src/shared/daggerheart/index';

interface ExpectedSheet {
  evasion: number;
  hp: number;
  armor: number;
  armorName: string;
  majorThreshold: number;
  severeThreshold: number;
  ruleset: CharacterRuleset;
  primaryWeapon: string;
  secondaryWeapon: string | null;
}

const EXPECTED_SHEETS: Record<string, ExpectedSheet> = {
  'class:assassin': {
    evasion: 13,
    hp: 5,
    armor: 3,
    armorName: 'Gambeson Armor',
    majorThreshold: 6,
    severeThreshold: 12,
    ruleset: 'hope-and-fear',
    primaryWeapon: 'Rapier',
    secondaryWeapon: 'Small Dagger',
  },
  'class:bard': {
    evasion: 11,
    hp: 5,
    armor: 3,
    armorName: 'Gambeson Armor',
    majorThreshold: 6,
    severeThreshold: 12,
    ruleset: 'core',
    primaryWeapon: 'Rapier',
    secondaryWeapon: 'Small Dagger',
  },
  'class:brawler': {
    evasion: 10,
    hp: 6,
    armor: 3,
    armorName: 'Leather Armor',
    majorThreshold: 7,
    severeThreshold: 14,
    ruleset: 'hope-and-fear',
    primaryWeapon: 'Quarterstaff',
    secondaryWeapon: null,
  },
  'class:druid': {
    evasion: 10,
    hp: 6,
    armor: 4,
    armorName: 'Leather Armor',
    majorThreshold: 7,
    severeThreshold: 14,
    ruleset: 'core',
    primaryWeapon: 'Shortstaff',
    secondaryWeapon: 'Round Shield',
  },
  'class:guardian': {
    evasion: 8,
    hp: 7,
    armor: 4,
    armorName: 'Chainmail Armor',
    majorThreshold: 8,
    severeThreshold: 16,
    ruleset: 'core',
    primaryWeapon: 'Battleaxe',
    secondaryWeapon: null,
  },
  'class:ranger': {
    evasion: 12,
    hp: 6,
    armor: 3,
    armorName: 'Leather Armor',
    majorThreshold: 7,
    severeThreshold: 14,
    ruleset: 'core',
    primaryWeapon: 'Shortbow',
    secondaryWeapon: null,
  },
  'class:rogue': {
    evasion: 13,
    hp: 6,
    armor: 3,
    armorName: 'Gambeson Armor',
    majorThreshold: 6,
    severeThreshold: 12,
    ruleset: 'core',
    primaryWeapon: 'Dagger',
    secondaryWeapon: 'Small Dagger',
  },
  'class:seraph': {
    evasion: 8,
    hp: 7,
    armor: 5,
    armorName: 'Chainmail Armor',
    majorThreshold: 8,
    severeThreshold: 16,
    ruleset: 'core',
    primaryWeapon: 'Hallowed Axe',
    secondaryWeapon: 'Round Shield',
  },
  'class:sorcerer': {
    evasion: 11,
    hp: 6,
    armor: 3,
    armorName: 'Gambeson Armor',
    majorThreshold: 6,
    severeThreshold: 12,
    ruleset: 'core',
    primaryWeapon: 'Dualstaff',
    secondaryWeapon: null,
  },
  'class:warlock': {
    evasion: 11,
    hp: 5,
    armor: 3,
    armorName: 'Leather Armor',
    majorThreshold: 7,
    severeThreshold: 14,
    ruleset: 'hope-and-fear',
    primaryWeapon: 'Scepter',
    secondaryWeapon: null,
  },
  'class:warrior': {
    evasion: 10,
    hp: 6,
    armor: 4,
    armorName: 'Chainmail Armor',
    majorThreshold: 8,
    severeThreshold: 16,
    ruleset: 'core',
    primaryWeapon: 'Longsword',
    secondaryWeapon: null,
  },
  'class:witch': {
    evasion: 11,
    hp: 6,
    armor: 3,
    armorName: 'Gambeson Armor',
    majorThreshold: 6,
    severeThreshold: 12,
    ruleset: 'hope-and-fear',
    primaryWeapon: 'Dualstaff',
    secondaryWeapon: null,
  },
  'class:wizard': {
    evasion: 11,
    hp: 5,
    armor: 3,
    armorName: 'Leather Armor',
    majorThreshold: 7,
    severeThreshold: 14,
    ruleset: 'core',
    primaryWeapon: 'Greatstaff',
    secondaryWeapon: null,
  },
};

function requiredClass(id: string): DaggerheartClass {
  const entry = DAGGERHEART_CATALOG.classes.find((item) => item.id === id);
  assert.ok(entry, `Missing class ${id}`);
  return entry;
}

function firstEnabledCardForDomain(domainId: string): string {
  const card = DAGGERHEART_CATALOG.cards.find(
    (entry) =>
      entry.domainId === domainId &&
      entry.level === 1 &&
      PHASE_ONE_CATALOG.cardIds.includes(entry.id),
  );
  assert.ok(card, `Missing enabled level-1 card for ${domainId}`);
  return card.id;
}

function makeInput(
  classId: string,
  overrides: Record<string, unknown> = {},
): Record<string, unknown> {
  const classRecord = requiredClass(classId);

  return {
    name: 'Test Hero',
    pronouns: 'they/them',
    classId: classRecord.id,
    subclassId: classRecord.subclassIds[0],
    ancestryId: 'ancestry:human',
    communityId: 'community:highborne',
    level: 1,
    traits: { ...classRecord.suggestedTraits },
    experiences: [
      { name: 'Sailed the Shattered Coast', modifier: 2 },
      { name: 'Read the Old Signs', modifier: 2 },
    ],
    domainCardIds: classRecord.domains.map(firstEnabledCardForDomain),
    imageUrl: null,
    ...overrides,
  };
}

function expectInvalid(input: unknown, messageFragment: string): void {
  try {
    validateCharacterInput(input);
  } catch (error) {
    assert.ok(
      error instanceof CharacterValidationError,
      'Expected a CharacterValidationError.',
    );
    assert.ok(
      error.errors.some((message) => message.includes(messageFragment)),
      `Expected an error containing "${messageFragment}", got: ${error.errors.join(' | ')}`,
    );
    return;
  }

  assert.fail(`Expected input to be rejected with "${messageFragment}".`);
}

function checkCounts(): void {
  assert.equal(PHASE_ONE_CATALOG.classIds.length, 13, 'Expected 13 enabled classes');
  assert.equal(PHASE_ONE_CATALOG.ancestryIds.length, 24, 'Expected 24 enabled ancestries');
  assert.equal(PHASE_ONE_CATALOG.communityIds.length, 15, 'Expected 15 enabled communities');
  assert.equal(PHASE_ONE_CATALOG.domainIds.length, 10, 'Expected 10 enabled domains');
  assert.equal(PHASE_ONE_CATALOG.cardIds.length, 210, 'Expected 210 enabled cards');
  assert.equal(PHASE_ONE_CATALOG.armorIds.length, 4, 'Expected 4 enabled armor entries');
  assert.equal(DAGGERHEART_CATALOG.weapons.length, 303, 'Expected 303 SRD weapons across tiers 1-4');
  assert.equal(DAGGERHEART_CATALOG.armor.length, 69, 'Expected 69 SRD armor entries across tiers 1-4');
  for (const subclass of DAGGERHEART_CATALOG.subclasses) {
    assert.ok(subclass.foundationFeatures.length > 0, `${subclass.id} foundation`);
    assert.ok(subclass.specializationFeatures.length > 0, `${subclass.id} specialization`);
    assert.ok(subclass.masteryFeatures.length > 0, `${subclass.id} mastery`);
  }

  const enabledSubclasses = PHASE_ONE_CATALOG.classIds.flatMap(
    (classId) => requiredClass(classId).subclassIds,
  );
  assert.equal(enabledSubclasses.length, 26, 'Expected 26 enabled subclasses');
}

function checkDerivation(): void {
  for (const classId of PHASE_ONE_CATALOG.classIds) {
    const expected = EXPECTED_SHEETS[classId];
    assert.ok(expected, `Missing expected sheet for ${classId}`);

    const input = validateCharacterInput(makeInput(classId));
    const sheet = deriveCharacterSheet(input);

    assert.equal(sheet.ruleset, expected.ruleset, `${classId} ruleset`);
    assert.equal(sheet.evasion, expected.evasion, `${classId} evasion`);
    assert.deepEqual(
      sheet.hp,
      { current: expected.hp, max: expected.hp },
      `${classId} HP`,
    );
    assert.deepEqual(
      sheet.stress,
      { current: 0, max: 6 },
      `${classId} Stress`,
    );
    assert.deepEqual(
      sheet.hope,
      { current: 2, max: 6 },
      `${classId} Hope`,
    );
    assert.deepEqual(
      sheet.damageThresholds,
      {
        major: expected.majorThreshold,
        severe: expected.severeThreshold,
      },
      `${classId} damage thresholds`,
    );
    assert.equal(sheet.proficiency, 1, `${classId} proficiency`);
    assert.deepEqual(
      sheet.armor,
      {
        current: expected.armor,
        max: expected.armor,
        name: expected.armorName,
      },
      `${classId} armor`,
    );
    assert.equal(
      sheet.equipment.primaryWeapon,
      expected.primaryWeapon,
      `${classId} primary weapon`,
    );
    assert.equal(
      sheet.equipment.secondaryWeapon,
      expected.secondaryWeapon,
      `${classId} secondary weapon`,
    );
    assert.equal(sheet.equipment.armor, expected.armorName, `${classId} armor name`);
    assert.equal(sheet.domainCardIds.length, 2, `${classId} card count`);
    assert.ok(sheet.features.length > 0, `${classId} features`);

    for (const trait of CHARACTER_TRAIT_KEYS) {
      assert.equal(
        sheet.traits[trait],
        requiredClass(classId).suggestedTraits[trait],
        `${classId} trait ${trait}`,
      );
    }

    for (const experience of sheet.experiences) {
      assert.equal(experience.modifier, 2, `${classId} experience modifier`);
    }
  }
}

function checkInvalidInputs(): void {
  const bard = makeInput('class:bard');

  expectInvalid(
    { ...bard, classId: 'class:guardian' },
    'The subclass must belong to the chosen class.',
  );
  expectInvalid(
    {
      ...bard,
      traits: {
        ...requiredClass('class:bard').suggestedTraits,
        agility: 3,
      },
    },
    'Trait agility must be between -1 and +2.',
  );
  expectInvalid(
    {
      ...bard,
      traits: {
        agility: 2,
        strength: 2,
        finesse: 2,
        instinct: 2,
        presence: 2,
        knowledge: 2,
      },
    },
    'Assign one trait +2, two traits +1, two traits +0, and one trait -1.',
  );
  expectInvalid(
    {
      ...bard,
      domainCardIds: [
        ...(bard.domainCardIds as string[]),
        firstEnabledCardForDomain('domain:valor'),
      ],
    },
    'Choose exactly two domain cards.',
  );
  expectInvalid(
    {
      ...bard,
      domainCardIds: [
        firstEnabledCardForDomain('domain:codex'),
        firstEnabledCardForDomain('domain:valor'),
      ],
    },
    "does not belong to the chosen class's domains.",
  );
  expectInvalid(
    { ...bard, imageUrl: 'https://example.com/hero.png' },
    'Character image must be an uploaded PNG, JPEG, or WebP file.',
  );
  expectInvalid({ ...bard, name: 'x'.repeat(61) }, 'Name must be between 1 and 60 characters.');
  expectInvalid(
    {
      ...bard,
      experiences: [
        { name: 'One', modifier: 1 },
        { name: 'Two', modifier: 2 },
      ],
    },
    'Experience modifiers are fixed at +2',
  );
  expectInvalid(
    {
      ...bard,
      experiences: [
        { name: 'Same', modifier: 2 },
        { name: 'same', modifier: 2 },
      ],
    },
    'Experience names must be different.',
  );
  expectInvalid(
    {
      ...bard,
      experiences: [
        { name: 'One', modifier: 2 },
        { name: 'Two', modifier: 2 },
        { name: 'Three', modifier: 2 },
      ],
    },
    'A character can have at most two experiences.',
  );
  expectInvalid({ ...bard, level: 11 }, 'Level must be a whole number from 1 to 10.');

  const bardDomains = requiredClass('class:bard').domains;
  const levelTwoCard = DAGGERHEART_CATALOG.cards.find(
    (card) =>
      card.level === 2 &&
      card.domainId === bardDomains[1] &&
      PHASE_ONE_CATALOG.cardIds.includes(card.id),
  );
  assert.ok(levelTwoCard, 'Expected a level-2 card in the enabled catalog.');
  expectInvalid(
    {
      ...bard,
      domainCardIds: [
        firstEnabledCardForDomain(bardDomains[0]),
        levelTwoCard.id,
      ],
    },
    'is not a level-1 card.',
  );
}

function main(): void {
  validateDaggerheartCatalog();
  checkCounts();
  checkDerivation();
  checkInvalidInputs();

  console.log('Daggerheart catalog check passed.');
  console.log(
    `Enabled: ${PHASE_ONE_CATALOG.classIds.length} classes, ` +
      `${PHASE_ONE_CATALOG.classIds.flatMap((classId) => requiredClass(classId).subclassIds).length} subclasses, ` +
      `${PHASE_ONE_CATALOG.ancestryIds.length} ancestries, ` +
      `${PHASE_ONE_CATALOG.communityIds.length} communities, ` +
      `${PHASE_ONE_CATALOG.domainIds.length} domains, ` +
      `${PHASE_ONE_CATALOG.cardIds.length} cards across all levels, ` +
      `${PHASE_ONE_CATALOG.armorIds.length} armor entries.`,
  );
  console.log(
    `Derived sample sheets: ${Object.keys(EXPECTED_SHEETS)
      .map((id) => requiredClass(id).name)
      .join(', ')}.`,
  );
  console.log('Negative validation checks passed: 12.');
}

try {
  main();
} catch (error) {
  if (error instanceof CharacterValidationError) {
    console.error('Character validation failed.');
    for (const message of error.errors) {
      console.error(`- ${message}`);
    }
  } else {
    console.error('Catalog check failed.', error);
  }
  process.exitCode = 1;
}
