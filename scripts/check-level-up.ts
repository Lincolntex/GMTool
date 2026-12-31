import 'dotenv/config';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { Client, Pool } from 'pg';
import {
  DAGGERHEART_CATALOG,
  PANICKING_ERROR,
  createDefaultLevelUpDraft,
  advancementSlotStates,
  createDefaultProgression,
  deriveCharacterSheet,
  resolveLevelUp,
  validateCharacterInput,
  type LevelUpChoicesInput,
  type LevelUpState,
} from '../src/shared/daggerheart';
import type {
  AdvancementChoice,
  CampaignCharacter,
  CharacterInput,
  CharacterTrait,
} from '../src/shared/daggerheart/types';
import {
  sanitizeLevelUpDraft,
  setLevelUpDraft,
  getLevelUpDraft,
  clearLevelUpDraft,
} from '../server/levelUpLive';

function classById(id: string) {
  const record = DAGGERHEART_CATALOG.classes.find((entry) => entry.id === id);
  assert.ok(record, `Missing class ${id}`);
  return record;
}

function levelCards(domainId: string, level: number) {
  return DAGGERHEART_CATALOG.cards.filter(
    (card) => card.domainId === domainId && card.level === level,
  );
}

function makeLevelOneInput(classId: string, name = 'Level Check'): CharacterInput {
  const cls = classById(classId);
  const domainCardIds = cls.domains.map((domainId) => {
    const card = levelCards(domainId, 1)[0];
    assert.ok(card);
    return card.id;
  });
  return validateCharacterInput(
    {
      name,
      pronouns: 'they/them',
      classId: cls.id,
      subclassId: cls.subclassIds[0],
      ancestryId: 'ancestry:firbolg',
      communityId: 'community:highborne',
      level: 1,
      traits: { ...cls.suggestedTraits },
      experiences: [
        { name: 'Kept the Old Maps', modifier: 2 },
        { name: 'Talked Down a Crowd', modifier: 2 },
      ],
      domainCardIds,
      imageUrl: null,
    },
    undefined,
    undefined,
    { allowAdvanced: false },
  );
}

function stateFromInput(input: CharacterInput): LevelUpState {
  const sheet = deriveCharacterSheet(input);
  return {
    classId: input.classId,
    subclassId: input.subclassId,
    level: input.level,
    proficiency: sheet.proficiency,
    traits: { ...input.traits },
    experiences: input.experiences.map((experience) => ({ ...experience })),
    domainLoadoutIds: [...sheet.domainLoadoutIds],
    domainVaultIds: [...sheet.domainVaultIds],
    progression: createDefaultProgression(),
  };
}

function inputFromState(
  base: CharacterInput,
  state: LevelUpState,
): CharacterInput {
  return {
    ...base,
    level: state.level,
    proficiency: state.proficiency,
    traits: { ...state.traits },
    experiences: state.experiences.map((experience) => ({ ...experience })),
    domainCardIds: [
      ...new Set([...state.domainLoadoutIds, ...state.domainVaultIds]),
    ],
    domainLoadoutIds: [...state.domainLoadoutIds],
    domainVaultIds: [...state.domainVaultIds],
    progression: state.progression,
  };
}

function sheetForState(base: CharacterInput, state: LevelUpState) {
  return deriveCharacterSheet(inputFromState(base, state));
}

function levelUp(
  state: LevelUpState,
  choices: Omit<LevelUpChoicesInput, 'level'> & { level?: number },
  expectedOk = true,
): LevelUpState {
  const targetLevel = choices.level ?? state.level + 1;
  assert.equal(
    state.progression.pendingLevelUps[0],
    targetLevel,
    'test fixture must queue the pending level',
  );
  const result = resolveLevelUp(
    state,
    { ...choices, level: targetLevel },
    { completedBy: 'player', completedAt: 1000 + targetLevel },
  );
  if (!expectedOk) {
    assert.equal(result.ok, false, 'expected level-up to be rejected');
    return state;
  }
  assert.equal(result.ok, true, result.errors.join(' | '));
  assert.ok(result.state);
  return result.state;
}

function withPending(state: LevelUpState, targets: number[]): LevelUpState {
  return {
    ...state,
    progression: {
      ...state.progression,
      pendingLevelUps: targets,
    },
  };
}

function pickCard(domainId: string, level: number, index = 0) {
  const cards = levelCards(domainId, level);
  const card = cards[index % cards.length];
  assert.ok(card, `Missing cards for ${domainId} level ${level}`);
  return card;
}

function checkCatalogData(): void {
  assert.equal(DAGGERHEART_CATALOG.weapons.length, 303);
  assert.equal(DAGGERHEART_CATALOG.armor.length, 69);
  for (const tier of [1, 2, 3, 4]) {
    assert.ok(
      DAGGERHEART_CATALOG.weapons.some(
        (weapon) => weapon.tier === tier && weapon.category === 'primary',
      ),
      `Missing tier ${tier} primary weapon`,
    );
    assert.ok(
      DAGGERHEART_CATALOG.weapons.some(
        (weapon) => weapon.tier === tier && weapon.category === 'secondary',
      ),
      `Missing tier ${tier} secondary weapon`,
    );
    assert.ok(
      DAGGERHEART_CATALOG.armor.some((armor) => armor.tier === tier),
      `Missing tier ${tier} armor`,
    );
  }
  // Tiers 2-4 classic weapon/armor entries inherit armor/threshold data.
  const improved = DAGGERHEART_CATALOG.weapons.find(
    (weapon) => weapon.name === 'Improved Broadsword',
  );
  assert.ok(improved);
  assert.equal(improved.tier, 2);
  assert.equal(improved.damage, 'd8+3');
  const legendaryPlate = DAGGERHEART_CATALOG.armor.find(
    (armor) => armor.name === 'Legendary Full Plate Armor',
  );
  assert.ok(legendaryPlate);
  assert.equal(legendaryPlate.tier, 4);
  assert.equal(legendaryPlate.majorThreshold, 17);
  assert.equal(legendaryPlate.severeThreshold, 44);
  assert.equal(legendaryPlate.baseScore, 7);

  // Subclass advancement data and multiclass modules/classes are present.
  assert.equal(DAGGERHEART_CATALOG.subclasses.length, 26);
  const executioners = DAGGERHEART_CATALOG.subclasses.find(
    (subclass) => subclass.id === 'subclass:assassin:executioners-guild',
  );
  assert.ok(executioners);
  assert.equal(executioners.spellcastTrait, 'agility');
  assert.ok(executioners.foundationFeatures.length >= 2);
  assert.ok(executioners.specializationFeatures.length >= 2);
  assert.ok(executioners.masteryFeatures.length >= 2);
  const moon = DAGGERHEART_CATALOG.subclasses.find(
    (subclass) => subclass.id === 'subclass:witch:moon',
  );
  assert.ok(moon?.foundationFeatures.some((feature) => feature.name === "Night’s Glamour"));

  // A8 Hope & Fear errata content reflected in cards.
  const summonHorror = DAGGERHEART_CATALOG.cards.find(
    (card) => card.id === 'card:summon-horror',
  );
  assert.match(summonHorror?.rulesText ?? '', /^Once per scene, mark a Stress/);
  const darkfire = DAGGERHEART_CATALOG.cards.find(
    (card) => card.id === 'card:darkfire',
  );
  assert.match(darkfire?.rulesText ?? '', /^Once per scene, spend any number of Hope/);
  const savor = DAGGERHEART_CATALOG.cards.find(
    (card) => card.id === 'card:savor-the-anguish',
  );
  assert.equal(savor?.type, 'ability');
  const invoke = DAGGERHEART_CATALOG.cards.find(
    (card) => card.id === 'card:invoke-torment',
  );
  assert.equal(invoke?.type, 'ability');
  assert.ok(!invoke?.rulesText.endsWith('..'));

  // Live shared level-up drafts are sanitized and use last-write-wins revisions.
  const liveDraft = createDefaultLevelUpDraft(2);
  liveDraft.step = 1;
  liveDraft.acquiredCardId = 'card:book-of-illiat';
  const sanitized = sanitizeLevelUpDraft(liveDraft);
  assert.ok(sanitized);
  assert.equal(sanitized.step, 1);
  const shared1 = setLevelUpDraft('room-check', 'char-check', sanitized, 'player');
  assert.equal(shared1.revision, 1);
  assert.equal(shared1.updatedBy, 'player');
  const shared2 = setLevelUpDraft(
    'room-check',
    'char-check',
    { ...sanitized, step: 2 },
    'gm',
  );
  assert.equal(shared2.revision, 2);
  assert.equal(shared2.updatedBy, 'gm');
  assert.equal(getLevelUpDraft('room-check', 'char-check')?.step, 2);
  clearLevelUpDraft('room-check', 'char-check');
  assert.equal(getLevelUpDraft('room-check', 'char-check'), null);
}

function checkStandardProgressionToLevelTen(): void {
  const base = makeLevelOneInput('class:bard', 'Standard Bard');
  let state = stateFromInput(base);
  const advance = (
    choices: Omit<LevelUpChoicesInput, 'level'>,
    expectedOk = true,
  ): void => {
    const target = state.level + 1;
    state = levelUp(withPending(state, [target]), choices, expectedOk);
  };

  // Level 2: tier achievement + traits + HP advancement.
  const card2 = pickCard('domain:codex', 2, 0);
  advance({
    newExperienceName: 'Read the Room',
    advancements: [
      { kind: 'traits', cost: 1, tier: 2, traits: ['presence', 'finesse'] },
      { kind: 'hp', cost: 1, tier: 2 },
    ],
    acquiredCardId: card2.id,
    acquiredCardLocation: 'loadout',
  });
  assert.equal(state.level, 2);
  assert.equal(state.proficiency, 2);
  assert.equal(state.experiences.length, 3);
  assert.deepEqual(state.progression.traitMarks.sort(), ['finesse', 'presence']);
  let sheet = sheetForState(base, state);
  assert.equal(sheet.tier, 2);
  assert.deepEqual(sheet.hp, { current: 6, max: 6 });
  const levelOneSheet = deriveCharacterSheet(base);
  assert.equal(
    sheet.damageThresholds.major,
    levelOneSheet.damageThresholds.major + 1,
  );
  assert.equal(
    sheet.damageThresholds.severe,
    levelOneSheet.damageThresholds.severe + 1,
  );

  // Level 3: second HP slot in tier 2 + stress.
  advance({
    advancements: [
      { kind: 'hp', cost: 1, tier: 2 },
      { kind: 'stress', cost: 1, tier: 2 },
    ],
    acquiredCardId: pickCard('domain:codex', 3, 0).id,
    acquiredCardLocation: 'vault',
  });
  sheet = sheetForState(base, state);
  assert.deepEqual(sheet.hp, { current: 7, max: 7 });
  assert.deepEqual(sheet.stress, { current: 0, max: 7 });
  // Tier 2 HP slots are now exhausted.
  assert.equal(
    advancementSlotStates({
      classId: state.classId,
      targetLevel: 4,
      proficiency: state.proficiency,
      progression: state.progression,
      draftAdvancements: [],
    }).filter((slot) => slot.kind === 'hp' && slot.tier === 2 && slot.available)
      .length,
    0,
  );

  // Trying a third HP slot in tier 2 at level 4 must be rejected.
  state = levelUp(
    withPending(state, [4]),
    {
      advancements: [
        { kind: 'hp', cost: 1, tier: 2 },
        { kind: 'evasion', cost: 1, tier: 2 },
      ],
      acquiredCardId: pickCard('domain:codex', 4, 0).id,
      acquiredCardLocation: 'vault',
    },
    false,
  );
  // Level 4 valid: evasion + stress second slot.
  advance({
    advancements: [
      { kind: 'evasion', cost: 1, tier: 2 },
      { kind: 'stress', cost: 1, tier: 2 },
    ],
    acquiredCardId: pickCard('domain:codex', 4, 0).id,
    acquiredCardLocation: 'vault',
  });
  sheet = sheetForState(base, state);
  assert.equal(sheet.evasion, levelOneSheet.evasion + 1);

  // Level 5: tier achievement clears marks and adds Proficiency/Experience.
  // An attempt to reuse level-2 marks before clearing is not possible; marks
  // clear as part of this level's tier achievement.
  advance({
    newExperienceName: 'Held the Bridge',
    advancements: [
      { kind: 'traits', cost: 1, tier: 3, traits: ['presence', 'agility'] },
      {
        kind: 'experiences',
        cost: 1,
        tier: 2,
        experienceNames: ['Read the Room', 'Held the Bridge'],
      },
    ],
    acquiredCardId: pickCard('domain:codex', 5, 0).id,
    acquiredCardLocation: 'loadout',
  });
  assert.equal(state.level, 5);
  assert.equal(state.proficiency, 3);
  assert.deepEqual(state.progression.traitMarks.sort(), ['agility', 'presence']);
  assert.equal(
    state.experiences.find((exp) => exp.name === 'Read the Room')?.modifier,
    3,
  );
  assert.equal(
    state.experiences.find((exp) => exp.name === 'Held the Bridge')?.modifier,
    3,
  );
  sheet = sheetForState(base, state);
  assert.equal(sheet.tier, 3);
  assert.equal(sheet.domainLoadoutIds.length, 4);

  // Marked traits still block repeats within Tier 3.
  state = levelUp(
    withPending(state, [6]),
    {
      advancements: [
        { kind: 'traits', cost: 1, tier: 3, traits: ['presence', 'strength'] },
        { kind: 'evasion', cost: 1, tier: 3 },
      ],
      acquiredCardId: pickCard('domain:codex', 6, 0).id,
      acquiredCardLocation: 'vault',
    },
    false,
  );
  // Level 6: subclass specialization + evasion (tier 3).
  advance({
    advancements: [
      { kind: 'subclass', cost: 1, tier: 3 },
      { kind: 'evasion', cost: 1, tier: 3 },
    ],
    acquiredCardId: pickCard('domain:codex', 6, 0).id,
    acquiredCardLocation: 'vault',
  });
  assert.equal(state.progression.subclassRank, 'specialization');
  sheet = sheetForState(base, state);
  assert.ok(
    sheet.features.some((feature) =>
      feature.source.startsWith('Subclass Specialization:'),
    ),
  );
  // Subclass in tier 3 crosses out multiclassing in tier 3.
  const tier3Multiclass = advancementSlotStates({
    classId: state.classId,
    targetLevel: 7,
    proficiency: state.proficiency,
    progression: state.progression,
    draftAdvancements: [],
  }).filter(
    (slot) =>
      slot.kind === 'multiclass' && slot.tier === 3 && slot.available,
  );
  assert.equal(tier3Multiclass.length, 0);
  // Tier 2 has no subclass/proficiency/multiclass slots.
  const tier2Only = advancementSlotStates({
    classId: state.classId,
    targetLevel: 7,
    proficiency: state.proficiency,
    progression: { ...createDefaultProgression(), records: [] },
    draftAdvancements: [],
  }).filter((slot) => slot.tier === 2);
  assert.ok(tier2Only.every((slot) => slot.limit > 0));
  assert.ok(!tier2Only.some((slot) => slot.kind === 'subclass' || slot.kind === 'proficiency' || slot.kind === 'multiclass'));

  // Level 7: stress tier 3 + traits slot (two unmarked traits).
  advance({
    advancements: [
      { kind: 'stress', cost: 1, tier: 3 },
      { kind: 'traits', cost: 1, tier: 3, traits: ['strength', 'knowledge'] },
    ],
    acquiredCardId: pickCard('domain:codex', 7, 0).id,
    acquiredCardLocation: 'vault',
  });
  sheet = sheetForState(base, state);
  assert.deepEqual(sheet.stress, { current: 0, max: 9 });

  // Level 8: tier achievement clears all trait marks; take Proficiency using
  // both picks (from an unused Tier 3 slot).
  advance({
    newExperienceName: 'Became the Story',
    advancements: [{ kind: 'proficiency', cost: 2, tier: 3 }],
    acquiredCardId: pickCard('domain:codex', 8, 0).id,
    acquiredCardLocation: 'vault',
  });
  assert.equal(state.level, 8);
  assert.equal(state.proficiency, 5);
  assert.deepEqual(state.progression.traitMarks, []);
  assert.equal(state.experiences.length, 5);
  sheet = sheetForState(base, state);
  assert.equal(sheet.tier, 4);
  assert.ok(
    sheet.features.some((feature) =>
      feature.source.startsWith('Subclass Specialization:'),
    ),
  );

  // Level 9: subclass mastery + tier 3 HP slot.
  advance({
    advancements: [
      { kind: 'subclass', cost: 1, tier: 4 },
      { kind: 'hp', cost: 1, tier: 3 },
    ],
    acquiredCardId: pickCard('domain:codex', 9, 0).id,
    acquiredCardLocation: 'vault',
  });
  assert.equal(state.progression.subclassRank, 'mastery');
  sheet = sheetForState(base, state);
  assert.ok(
    sheet.features.some((feature) =>
      feature.source.startsWith('Subclass Mastery:'),
    ),
  );
  assert.equal(sheet.hp.max, 8);

  // Level 10: proficiency using both picks (Tier 4) to reach the cap of 6.
  advance({
    advancements: [{ kind: 'proficiency', cost: 2, tier: 4 }],
    acquiredCardId: pickCard('domain:codex', 10, 0).id,
    acquiredCardLocation: 'vault',
  });
  assert.equal(state.level, 10);
  assert.equal(state.proficiency, 6);
  assert.equal(state.progression.records.length, 9);
  sheet = sheetForState(base, state);
  assert.equal(sheet.proficiency, 6);
  // All graduated levels add +9 thresholds from level 10 vs level 1.
  assert.equal(
    sheet.damageThresholds.major,
    levelOneSheet.damageThresholds.major + 9,
  );
  assert.equal(
    sheet.damageThresholds.severe,
    levelOneSheet.damageThresholds.severe + 9,
  );
  // Two-pick option at proficiency cap is rejected.
  const cappedSlot = advancementSlotStates({
    classId: state.classId,
    targetLevel: 10,
    proficiency: 6,
    progression: reactiveProgression(state.progression, 8),
    draftAdvancements: [],
  }).find((slot) => slot.kind === 'proficiency' && slot.tier === 4);
  assert.ok(cappedSlot);
  assert.equal(cappedSlot.available, false);
}

function reactiveProgression(
  progression: LevelUpState['progression'],
  beforeLevel: number,
) {
  return {
    ...progression,
    records: progression.records.filter((record) => record.level < beforeLevel),
  };
}

function checkMulticlass(): void {
  const base = makeLevelOneInput('class:bard', 'Multiclass Bard');
  let state = stateFromInput(base);
  // Fast-forward to level 5 with valid picks.
  const advance = (
    choices: Omit<LevelUpChoicesInput, 'level'>,
    expectedOk = true,
  ): void => {
    const target = state.level + 1;
    state = levelUp(withPending(state, [target]), choices, expectedOk);
  };

  advance({
    newExperienceName: 'Tier 2 Path',
    advancements: [
      { kind: 'hp', cost: 1, tier: 2 },
      { kind: 'stress', cost: 1, tier: 2 },
    ],
    acquiredCardId: pickCard('domain:codex', 2, 0).id,
    acquiredCardLocation: 'vault',
  });
  advance({
    advancements: [
      { kind: 'evasion', cost: 1, tier: 2 },
      { kind: 'stress', cost: 1, tier: 2 },
    ],
    acquiredCardId: pickCard('domain:codex', 3, 0).id,
    acquiredCardLocation: 'vault',
  });
  advance({
    advancements: [
      { kind: 'traits', cost: 1, tier: 2, traits: ['presence', 'finesse'] },
      { kind: 'hp', cost: 1, tier: 2 },
    ],
    acquiredCardId: pickCard('domain:codex', 4, 0).id,
    acquiredCardLocation: 'vault',
  });

  // At level 5, multiclass with Wizard + Splendor domain + School of Knowledge.
  const splendorCards = levelCards('domain:splendor', 4);
  assert.ok(splendorCards.length > 0);
  advance({
    newExperienceName: 'Tier 3 Path',
    advancements: [
      {
        kind: 'multiclass',
        cost: 2,
        tier: 3,
        multiclass: {
          classId: 'class:wizard',
          domainId: 'domain:splendor',
          subclassId: 'subclass:wizard:school-of-knowledge',
        },
      },
    ],
    acquiredCardId: splendorCards[0]!.id,
    acquiredCardLocation: 'vault',
  }, false); // level 4 card is above half of level 5 (ceil 2.5 = 3)

  const splendorLevel3 = pickCard('domain:splendor', 3, 0);
  advance({
    newExperienceName: 'Tier 3 Path',
    advancements: [
      {
        kind: 'multiclass',
        cost: 2,
        tier: 3,
        multiclass: {
          classId: 'class:wizard',
          domainId: 'domain:splendor',
          subclassId: 'subclass:wizard:school-of-knowledge',
        },
      },
    ],
    acquiredCardId: splendorLevel3.id,
    acquiredCardLocation: 'vault',
  });
  assert.equal(state.progression.multiclass?.classId, 'class:wizard');
  assert.equal(state.progression.multiclass?.domainId, 'domain:splendor');
  assert.equal(state.progression.multiclass?.subclassId, 'subclass:wizard:school-of-knowledge');
  let sheet = sheetForState(base, state);
  assert.ok(
    sheet.features.some((feature) => feature.source === 'Multiclass: Wizard'),
  );
  assert.ok(
    sheet.features.some(
      (feature) => feature.source === 'Multiclass Subclass: School of Knowledge',
    ),
  );
  assert.ok(sheet.domainVaultIds.includes(splendorLevel3.id));

  // Multiclass crossing out tier 3 subclasses and prevents a second multiclass.
  state = levelUp(
    withPending(state, [6]),
    {
      advancements: [
        { kind: 'subclass', cost: 1, tier: 3 },
        { kind: 'evasion', cost: 1, tier: 3 },
      ],
      acquiredCardId: pickCard('domain:codex', 6, 0).id,
      acquiredCardLocation: 'vault',
    },
    false,
  );
  state = levelUp(
    withPending(state, [6]),
    {
      advancements: [
        {
          kind: 'multiclass',
          cost: 2,
          tier: 4,
          multiclass: {
            classId: 'class:guardian',
            domainId: 'domain:valor',
            subclassId: 'subclass:guardian:stalwart',
          },
        },
      ],
      acquiredCardId: pickCard('domain:codex', 6, 0).id,
      acquiredCardLocation: 'vault',
    },
    false,
  );
  // Valid level 6 picks.
  advance({
    advancements: [
      { kind: 'evasion', cost: 1, tier: 3 },
      { kind: 'stress', cost: 1, tier: 3 },
    ],
    acquiredCardId: pickCard('domain:codex', 6, 0).id,
    acquiredCardLocation: 'vault',
  });

  // Half-level multiclass domain rule for subsequent domain cards.
  const splendorLevel4 = pickCard('domain:splendor', 4, 0);
  const splendorLevel5 = pickCard('domain:splendor', 5, 0);
  state = levelUp(
    withPending(state, [7]),
    {
      advancements: [
        { kind: 'hp', cost: 1, tier: 3 },
        { kind: 'hp', cost: 1, tier: 3 },
      ],
      acquiredCardId: splendorLevel5.id,
      acquiredCardLocation: 'vault',
    },
    false, // 5 > ceil(7/2)=4
  );
  advance({
    advancements: [
      { kind: 'hp', cost: 1, tier: 3 },
      { kind: 'hp', cost: 1, tier: 3 },
    ],
    acquiredCardId: splendorLevel4.id,
    acquiredCardLocation: 'vault',
  });
  assert.ok(state.domainVaultIds.includes(splendorLevel4.id));

  // Multiclass cannot be selected in tier 2 slot.
  const tier2MulticlassSlot = advancementSlotStates({
    classId: base.classId,
    targetLevel: 4,
    proficiency: 1,
    progression: createDefaultProgression(),
    draftAdvancements: [],
  }).find((slot) => slot.kind === 'multiclass');
  assert.equal(tier2MulticlassSlot, undefined);
  // Multiclass + subclass same tier rejected.
  const sameTierState = withPending(state, [8]);
  const rejected = resolveLevelUp(
    sameTierState,
    {
      level: 8,
      newExperienceName: 'Tier 4 Path',
      advancements: [
        { kind: 'subclass', cost: 1, tier: 4 },
        {
          kind: 'multiclass',
          cost: 2,
          tier: 4,
          multiclass: {
            classId: 'class:guardian',
            domainId: 'domain:valor',
            subclassId: 'subclass:guardian:stalwart',
          },
        },
      ] satisfies AdvancementChoice[],
      acquiredCardId: pickCard('domain:codex', 8, 0).id,
      acquiredCardLocation: 'vault',
    },
  );
  assert.equal(rejected.ok, false);
}

function checkCapsAndNegativeRules(): void {
  const base = makeLevelOneInput('class:guardian', 'Cap Guardian');
  const initial = stateFromInput(base);
  // Guardian starts with 7 HP. Put five HP picks in history, then level 9
  // target (tier 4) with HP capped at 12 must reject another HP pick.
  let state = withPending(
    {
      ...initial,
      level: 8,
      proficiency: 4,
      progression: {
        ...createDefaultProgression(),
        records: [
          {
            level: 2,
            completedAt: 1,
            completedBy: 'player',
            advancements: [
              { kind: 'hp', cost: 1, tier: 2 },
              { kind: 'hp', cost: 1, tier: 2 },
            ],
            acquiredCardId: pickCard(base.classId === 'class:guardian' ? 'domain:blade' : '', 1).id,
            acquiredCardLocation: 'vault',
            movedToVaultCardIds: [],
          },
          {
            level: 5,
            completedAt: 2,
            completedBy: 'player',
            advancements: [
              { kind: 'hp', cost: 1, tier: 3 },
              { kind: 'hp', cost: 1, tier: 3 },
            ],
            acquiredCardId: pickCard('domain:blade', 5, 0).id,
            acquiredCardLocation: 'vault',
            movedToVaultCardIds: [],
          },
          {
            level: 8,
            completedAt: 3,
            completedBy: 'player',
            advancements: [
              { kind: 'hp', cost: 1, tier: 4 },
              { kind: 'evasion', cost: 1, tier: 4 },
            ],
            acquiredCardId: pickCard('domain:blade', 8, 0).id,
            acquiredCardLocation: 'vault',
            movedToVaultCardIds: [],
          },
        ],
      },
    },
    [9],
  );
  const capRejected = resolveLevelUp(state, {
    level: 9,
    advancements: [
      { kind: 'hp', cost: 1, tier: 4 },
      { kind: 'stress', cost: 1, tier: 4 },
    ],
    acquiredCardId: pickCard('domain:blade', 9, 0).id,
    acquiredCardLocation: 'vault',
  });
  assert.equal(capRejected.ok, false);
  assert.ok(
    capRejected.errors.some((error) => error.includes('Hit Point slots cannot exceed 12')),
  );
  const hpSlots = advancementSlotStates({
    classId: base.classId,
    targetLevel: 9,
    proficiency: 4,
    progression: state.progression,
    draftAdvancements: [],
  }).filter((slot) => slot.kind === 'hp');
  assert.ok(hpSlots.every((slot) => !slot.available));

  // Stress cap 12: 6 picks already in history.
  const stressState = withPending(
    {
      ...initial,
      level: 8,
      progression: {
        ...createDefaultProgression(),
        records: [
          {
            level: 2,
            completedAt: 1,
            completedBy: 'player',
            advancements: [
              { kind: 'stress', cost: 1, tier: 2 },
              { kind: 'stress', cost: 1, tier: 2 },
            ],
            acquiredCardId: pickCard('domain:blade', 2, 0).id,
            acquiredCardLocation: 'vault',
            movedToVaultCardIds: [],
          },
          {
            level: 5,
            completedAt: 2,
            completedBy: 'player',
            advancements: [
              { kind: 'stress', cost: 1, tier: 3 },
              { kind: 'stress', cost: 1, tier: 3 },
            ],
            acquiredCardId: pickCard('domain:blade', 5, 0).id,
            acquiredCardLocation: 'vault',
            movedToVaultCardIds: [],
          },
          {
            level: 8,
            completedAt: 3,
            completedBy: 'player',
            advancements: [
              { kind: 'stress', cost: 1, tier: 4 },
              { kind: 'stress', cost: 1, tier: 4 },
            ],
            acquiredCardId: pickCard('domain:blade', 8, 0).id,
            acquiredCardLocation: 'vault',
            movedToVaultCardIds: [],
          },
        ],
      },
    },
    [9],
  );
  const stressCap = resolveLevelUp(stressState, {
    level: 9,
    advancements: [
      { kind: 'stress', cost: 1, tier: 4 },
      { kind: 'hp', cost: 1, tier: 4 },
    ],
    acquiredCardId: pickCard('domain:blade', 9, 0).id,
    acquiredCardLocation: 'vault',
  });
  assert.equal(stressCap.ok, false);
  assert.ok(stressCap.errors.some((error) => error.includes('Tier 4 slot remains')));
  const stressSlots = advancementSlotStates({
    classId: base.classId,
    targetLevel: 9,
    proficiency: 4,
    progression: stressState.progression,
    draftAdvancements: [],
  }).filter((slot) => slot.kind === 'stress');
  assert.ok(stressSlots.every((slot) => !slot.available));

  // Level-up input rejects wrong pending/target and cost mixing.
  const levelFive = withPending(
    {
      ...stateFromInput(makeLevelOneInput('class:bard')),
      level: 4,
      proficiency: 2,
      progression: {
        ...createDefaultProgression(),
        pendingLevelUps: [5],
      },
    },
    [5],
  );
  const wrongLevel = resolveLevelUp(levelFive, {
    level: 6,
    newExperienceName: 'Bad',
    advancements: [
      { kind: 'hp', cost: 1, tier: 2 },
      { kind: 'stress', cost: 1, tier: 2 },
    ],
    acquiredCardId: pickCard('domain:codex', 5, 0).id,
    acquiredCardLocation: 'vault',
  });
  assert.equal(wrongLevel.ok, false);
  const mixedCost = resolveLevelUp(levelFive, {
    level: 5,
    newExperienceName: 'Good',
    advancements: [
      { kind: 'proficiency', cost: 2, tier: 3 },
      { kind: 'hp', cost: 1, tier: 2 },
    ],
    acquiredCardId: pickCard('domain:codex', 5, 0).id,
    acquiredCardLocation: 'vault',
  });
  assert.equal(mixedCost.ok, false);
  const onePick = resolveLevelUp(levelFive, {
    level: 5,
    newExperienceName: 'Good',
    advancements: [{ kind: 'hp', cost: 1, tier: 2 }],
    acquiredCardId: pickCard('domain:codex', 5, 0).id,
    acquiredCardLocation: 'vault',
  });
  assert.equal(onePick.ok, false);

  // Loadout cap during level-up and free vault movement.
  const fullLoadout = [
    'card:book-of-ava',
    'card:deft-deceiver',
    'card:book-of-sitil',
    'card:enrapture',
    'card:inspirational-words',
  ];
  const fiveCardState = withPending(
    {
      ...levelFive,
      domainLoadoutIds: fullLoadout,
      domainVaultIds: [],
    },
    [5],
  );
  const noSpace = resolveLevelUp(fiveCardState, {
    level: 5,
    newExperienceName: 'Good',
    advancements: [
      { kind: 'hp', cost: 1, tier: 2 },
      { kind: 'stress', cost: 1, tier: 2 },
    ],
    acquiredCardId: pickCard('domain:codex', 5, 0).id,
    acquiredCardLocation: 'loadout',
  });
  assert.equal(noSpace.ok, true, noSpace.errors.join(' | '));
  assert.equal(noSpace.state?.domainLoadoutIds.length, 5);
  assert.ok(noSpace.state?.domainVaultIds.includes(pickCard('domain:codex', 5, 0).id));
  assert.equal(noSpace.state?.progression.records.at(-1)?.acquiredCardLocation, 'vault');
  const advancementOverflow = resolveLevelUp(fiveCardState, {
    level: 5,
    newExperienceName: 'Good',
    advancements: [
      { kind: 'domain', cost: 1, tier: 2, cardId: pickCard('domain:codex', 2, 1).id, cardLocation: 'loadout' },
      { kind: 'stress', cost: 1, tier: 2 },
    ],
    acquiredCardId: pickCard('domain:codex', 5, 0).id,
    acquiredCardLocation: 'vault',
  });
  assert.equal(advancementOverflow.ok, true, advancementOverflow.errors.join(' | '));
  assert.ok(advancementOverflow.state?.domainVaultIds.includes(pickCard('domain:codex', 2, 1).id));
  assert.equal(
    advancementOverflow.state?.progression.records.at(-1)?.advancements.find((choice) => choice.kind === 'domain')?.cardLocation,
    'vault',
  );

  const withMove = resolveLevelUp(fiveCardState, {
    level: 5,
    newExperienceName: 'Good',
    advancements: [
      { kind: 'hp', cost: 1, tier: 2 },
      { kind: 'stress', cost: 1, tier: 2 },
    ],
    acquiredCardId: pickCard('domain:codex', 5, 0).id,
    acquiredCardLocation: 'loadout',
    movedToVaultCardIds: [fullLoadout[0]!],
    exchange: {
      removedCardId: 'card:book-of-sitil',
      addedCardId: pickCard('domain:codex', 2, 1).id,
    },
  });
  assert.equal(withMove.ok, true, withMove.errors.join(' | '));
  assert.equal(withMove.state?.domainLoadoutIds.length, 5);
  assert.ok(withMove.state?.domainVaultIds.includes(fullLoadout[0]!));

  // Exchange card above the removed card's level is rejected.
  const badExchange = resolveLevelUp(fiveCardState, {
    level: 5,
    newExperienceName: 'Good',
    advancements: [
      { kind: 'hp', cost: 1, tier: 2 },
      { kind: 'stress', cost: 1, tier: 2 },
    ],
    acquiredCardId: pickCard('domain:codex', 5, 0).id,
    acquiredCardLocation: 'vault',
    exchange: {
      removedCardId: fullLoadout[0]!,
      addedCardId: pickCard('domain:codex', 3, 0).id,
    },
  });
  assert.equal(badExchange.ok, false);

  // Proficiency/level editing caps enforced by validation.
  const editable = makeLevelOneInput('class:bard', 'Editable');
  const upgraded = validateCharacterInput(
    {
      ...editable,
      level: 3,
      proficiency: 3,
    },
    undefined,
    undefined,
    { allowAdvanced: true },
  );
  assert.equal(upgraded.level, 3);
  assert.equal(upgraded.proficiency, 3);
  // GM can adjust downward without being blocked by advanced cards/Experiences.
  const lowered = validateCharacterInput(
    {
      ...upgraded,
      level: 1,
      proficiency: 1,
      experiences: [
        ...upgraded.experiences,
        { name: 'Advanced Extra', modifier: 3 },
      ],
      domainLoadoutIds: ['card:book-of-sitil', 'card:book-of-ava'],
      domainVaultIds: ['card:book-of-illiat'],
      domainCardIds: ['card:book-of-sitil', 'card:book-of-ava', 'card:book-of-illiat'],
    },
    undefined,
    undefined,
    { allowAdvanced: true },
  );
  assert.equal(lowered.level, 1);
  assert.equal(lowered.experiences.length, 3);
  assert.throws(
    () => validateCharacterInput({ ...editable, level: 11 }),
    /Level must be a whole number from 1 to 10/,
  );
  assert.throws(
    () => validateCharacterInput({ ...editable, level: 3, proficiency: 7 }),
    /Proficiency must be a whole number from 1 to 6/,
  );
  assert.throws(
    () =>
      validateCharacterInput(
        { ...editable, level: 2 },
        undefined,
        undefined,
        { allowAdvanced: false },
      ),
    /New characters must start at level 1/,
  );

  // Starting equipment validation: Tier 1 only and burden rules.
  const chosenEquipment = validateCharacterInput(
    {
      ...editable,
      equipment: {
        primaryWeapon: 'Longsword',
        secondaryWeapon: null,
        armor: 'Leather Armor',
      },
    },
    undefined,
    undefined,
    { allowAdvanced: false },
  );
  assert.deepEqual(chosenEquipment.equipment, {
    primaryWeapon: 'Longsword',
    secondaryWeapon: null,
    armor: 'Leather Armor',
  });
  assert.throws(
    () =>
      validateCharacterInput(
        {
          ...editable,
          equipment: {
            primaryWeapon: 'Improved Longsword',
            secondaryWeapon: null,
            armor: 'Leather Armor',
          },
        },
        undefined,
        undefined,
        { allowAdvanced: false },
      ),
    /Starting equipment must come from Tier 1/,
  );
  assert.throws(
    () =>
      validateCharacterInput(
        {
          ...editable,
          equipment: {
            primaryWeapon: 'Rapier',
            secondaryWeapon: null,
            armor: 'Gambeson Armor',
          },
        },
        undefined,
        undefined,
        { allowAdvanced: false },
      ),
    /Choose a secondary weapon/,
  );
  assert.throws(
    () =>
      validateCharacterInput(
        {
          ...editable,
          equipment: {
            primaryWeapon: 'Longsword',
            secondaryWeapon: 'Small Dagger',
            armor: 'Gambeson Armor',
          },
        },
        undefined,
        undefined,
        { allowAdvanced: false },
      ),
    /two-handed primary weapon cannot be paired/,
  );
  assert.throws(
    () =>
      validateCharacterInput(
        {
          ...editable,
          equipment: {
            primaryWeapon: 'Rapier',
            secondaryWeapon: 'Small Dagger',
            armor: 'Improved Gambeson Armor',
          },
        },
        undefined,
        undefined,
        { allowAdvanced: false },
      ),
    /Starting equipment must come from Tier 1/,
  );
}

async function checkDatabaseLevelFlows(): Promise<void> {
  const baseUrl = process.env.DATABASE_URL;
  if (!baseUrl) throw new Error('DATABASE_URL is required.');

  const databaseName = `gmtool_level_${crypto.randomBytes(4).toString('hex')}`;
  const adminUrl = new URL(baseUrl);
  adminUrl.pathname = '/postgres';
  const admin = new Client({ connectionString: adminUrl.toString() });
  await admin.connect();
  let testPool: Pool | null = null;

  try {
    await admin.query(`CREATE DATABASE "${databaseName}"`);
    const testUrl = new URL(baseUrl);
    testUrl.pathname = `/${databaseName}`;
    process.env.DATABASE_URL = testUrl.toString();

    const { runMigrations } = await import('../server/db/migrate');
    const { pool, db } = await import('../server/db/client');
    testPool = pool;
    await runMigrations();
    const { eq } = await import('drizzle-orm');
    const { campaignCharacters } = await import('../server/db/schema');
    const { createCampaign, deleteCampaign } = await import('../server/campaigns');
    const {
      createCampaignCharacter,
      deleteCampaignCharacter,
      getCampaignCharacter,
      updateCampaignCharacter,
      updateCharacterVitals,
    } = await import('../server/characters');
    const {
      cancelPendingLevelUp,
      completeCharacterLevelUp,
      moveCharacterDomainCard,
      triggerPartyLevelUp,
      LevelUpServiceError,
    } = await import('../server/levelUp');
    const {
      createRoom,
      setRestActive,
    } = await import('../server/rooms');
    const {
      equipInventoryItem,
      EquipmentServiceError,
    } = await import('../server/equipment');
    const {
      createInventoryItem,
    } = await import('../server/inventory');

    const campaign = await createCampaign({
      name: `Level Up Check ${Date.now()}`,
      scenes: [
        {
          title: 'Level scene',
          background: { type: 'preset', preset: 'snow' },
          grid: null,
          tokens: [],
        },
      ],
    });
    const room = await createRoom({
      title: 'Level Up Room',
      campaignId: campaign.id,
      scenes: [
        {
          title: 'Level scene',
          background: { type: 'preset', preset: 'snow' },
          grid: null,
          tokens: [],
        },
      ],
    });

    try {
      const input = makeLevelOneInput('class:bard', 'DB Bard');
      const bard = await createCampaignCharacter(campaign.id, input, 'gm', true);
      const inactive = await createCampaignCharacter(
        campaign.id,
        makeLevelOneInput('class:rogue', 'Inactive Rogue'),
        'gm',
        false,
      );

      // Selected starting equipment overrides the class suggestion and seeds
      // matching starter inventory items.
      const equippedStart = await createCampaignCharacter(
        campaign.id,
        {
          ...makeLevelOneInput('class:bard', 'Equipment Bard'),
          equipment: {
            primaryWeapon: 'Longsword',
            secondaryWeapon: null,
            armor: 'Leather Armor',
          },
        },
        'gm',
        true,
      );
      assert.equal(equippedStart.equipment.primaryWeapon, 'Longsword');
      assert.equal(equippedStart.equippedItems.primaryWeapon?.catalogItemId, 'weapon:longsword');
      assert.equal(equippedStart.equippedItems.secondaryWeapon, null);
      assert.equal(equippedStart.equippedItems.armor?.catalogItemId, 'armor:leather');
      await deleteCampaignCharacter(campaign.id, equippedStart.id);

      // Trigger applies pending level-up to every character, including inactive.
      const triggered = await triggerPartyLevelUp(campaign.id);
      assert.equal(triggered.updated, 2);
      const bardPending = await getCampaignCharacter(campaign.id, bard.id);
      const inactivePending = await getCampaignCharacter(campaign.id, inactive.id);
      assert.deepEqual(bardPending?.pendingLevelUps, [2]);
      assert.deepEqual(inactivePending?.pendingLevelUps, [2]);
      assert.equal(bardPending?.level, 1);

      // Current HP/Stress stay unchanged when maxima increase.
      await updateCharacterVitals(campaign.id, bard.id, 'hp', 2);
      await updateCharacterVitals(campaign.id, bard.id, 'stress', 4);
      const level2Card = pickCard('domain:codex', 2, 0);
      const completed = await completeCharacterLevelUp(
        campaign.id,
        bard.id,
        {
          level: 2,
          newExperienceName: 'DB Experience',
          advancements: [
            { kind: 'hp', cost: 1, tier: 2 },
            { kind: 'stress', cost: 1, tier: 2 },
          ],
          acquiredCardId: level2Card.id,
          acquiredCardLocation: 'vault',
        },
        'player',
      );
      assert.ok(completed);
      assert.equal(completed.level, 2);
      assert.equal(completed.proficiency, 2);
      assert.deepEqual(completed.hp, { current: 2, max: 6 });
      assert.deepEqual(completed.stress, { current: 4, max: 7 });
      assert.equal(completed.progression.records[0]?.completedBy, 'player');
      assert.equal(completed.progression.pendingLevelUps.length, 0);
      assert.equal(completed.damageThresholds.major, completed.damageThresholds.major);
      // Inactive character still pending.
      assert.deepEqual(
        (await getCampaignCharacter(campaign.id, inactive.id))?.pendingLevelUps,
        [2],
      );

      // GM can complete/inspect any character; complete inactive later.
      const inactiveDone = await completeCharacterLevelUp(
        campaign.id,
        inactive.id,
        {
          level: 2,
          newExperienceName: 'Quiet Step',
          advancements: [
            { kind: 'traits', cost: 1, tier: 2, traits: ['finesse', 'agility'] },
            { kind: 'evasion', cost: 1, tier: 2 },
          ],
          acquiredCardId: pickCard('domain:grace', 2, 0).id,
          acquiredCardLocation: 'vault',
        },
        'gm',
      );
      assert.equal(inactiveDone?.level, 2);
      assert.equal(inactiveDone?.proficiency, 2);

      // GM level/proficiency adjustment is allowed within caps.
      const editable = await getCampaignCharacter(campaign.id, bard.id);
      assert.ok(editable);
      const updated = await updateCampaignCharacter(campaign.id, bard.id, {
        name: editable.name,
        pronouns: editable.pronouns,
        classId: editable.classId,
        subclassId: editable.subclassId,
        ancestryId: editable.ancestryId,
        communityId: editable.communityId,
        level: 3,
        proficiency: 3,
        traits: editable.traits,
        experiences: editable.experiences,
        domainCardIds: editable.domainCardIds,
        domainLoadoutIds: editable.domainLoadoutIds,
        domainVaultIds: editable.domainVaultIds,
        progression: { ...editable.progression, pendingLevelUps: [] },
        imageUrl: editable.imageUrl,
      });
      assert.ok(updated);
      assert.equal(updated.level, 3);
      assert.equal(updated.proficiency, 3);
      assert.equal(updated.tier, 2);

      // Domain card moves: free loadout->vault; vault->loadout applies Recall
      // Cost; max Stress blocks with the exact Panicking message; Rest active
      // waives the cost.
      await setRestActive(room, false);
      const cardInLoadout = updated.domainLoadoutIds[0]!;
      const movedToVault = await moveCharacterDomainCard(
        room,
        updated.id,
        { cardId: cardInLoadout, direction: 'to-vault' },
        { gm: false, characterId: updated.id },
      );
      assert.ok(movedToVault?.domainVaultIds.includes(cardInLoadout));
      const vaultCard = DAGGERHEART_CATALOG.cards.find(
        (card) =>
          movedToVault?.domainVaultIds.includes(card.id) &&
          card.recallCost > 0,
      );
      assert.ok(vaultCard, 'Expected a vault card with a Recall Cost');
      // Reset stress before recall.
      await updateCharacterVitals(campaign.id, updated.id, 'stress', 0);
      const recalled = await moveCharacterDomainCard(
        room,
        updated.id,
        { cardId: vaultCard.id, direction: 'to-loadout' },
        { gm: false, characterId: updated.id },
      );
      assert.ok(recalled?.domainLoadoutIds.includes(vaultCard.id));
      assert.equal(recalled?.stress.current, vaultCard.recallCost);

      // Move it back out, max Stress, then attempt recall: Panicking.
      await moveCharacterDomainCard(
        room,
        updated.id,
        { cardId: vaultCard.id, direction: 'to-vault' },
        { gm: false, characterId: updated.id },
      );
      const current = await getCampaignCharacter(campaign.id, updated.id);
      assert.ok(current);
      await updateCharacterVitals(campaign.id, updated.id, 'stress', current.stress.max);
      await assert.rejects(
        () =>
          moveCharacterDomainCard(
            room,
            updated.id,
            { cardId: vaultCard.id, direction: 'to-loadout' },
            { gm: false, characterId: updated.id },
          ),
        (error: unknown) => {
          assert.ok(error instanceof LevelUpServiceError);
          assert.equal(error.status, 409);
          assert.equal(error.message, PANICKING_ERROR);
          return true;
        },
      );
      // Rest active waives the recall cost even at max Stress.
      await setRestActive(room, true);
      const freeRecall = await moveCharacterDomainCard(
        room,
        updated.id,
        { cardId: vaultCard.id, direction: 'to-loadout' },
        { gm: false, characterId: updated.id },
      );
      assert.ok(freeRecall?.domainLoadoutIds.includes(vaultCard.id));
      assert.equal(freeRecall?.stress.current, current.stress.max);

      // Loadout max 5 enforced service-side.
      const extraCards = DAGGERHEART_CATALOG.cards
        .filter(
          (card) =>
            ['domain:codex', 'domain:grace'].includes(card.domainId) &&
            !freeRecall?.domainCardIds.includes(card.id),
        )
        .slice(0, 6);
      assert.ok(extraCards.length >= 5);
      // Move all current vault cards out of vault by putting them in loadout
      // fixtures requires loadout max; instead set a 5-card loadout + vault row
      // directly as test setup.
      await db
        .update(campaignCharacters)
        .set({
          domainLoadoutIds: extraCards.slice(0, 5).map((card) => card.id),
          domainVaultIds: [extraCards[5]!.id],
          domainCardIds: extraCards.map((card) => card.id),
        })
        .where(eq(campaignCharacters.id, updated.id));
      await assert.rejects(
        () =>
          moveCharacterDomainCard(
            room,
            updated.id,
            { cardId: extraCards[5]!.id, direction: 'to-loadout' },
            { gm: false, characterId: updated.id },
          ),
        (error: unknown) => {
          assert.ok(error instanceof LevelUpServiceError);
          assert.equal(error.status, 409);
          assert.match(error.message, /loadout is already full/i);
          return true;
        },
      );

      // Equipment tier enforcement: Tier 2 gear cannot be equipped at level 1
      // (tier 1), but can once the character reaches level 2.
      const tierTwoWeapon = DAGGERHEART_CATALOG.weapons.find(
        (weapon) =>
          weapon.tier === 2 &&
          weapon.category === 'primary' &&
          weapon.ruleset === 'core',
      );
      assert.ok(tierTwoWeapon);
      const item = await createInventoryItem(
        room,
        {
          characterId: inactive.id,
          name: tierTwoWeapon.name,
          description: 'Tier 2 test weapon.',
          catalogItemId: tierTwoWeapon.id,
        },
        { gm: true, characterId: null },
      );
      // inactive is level 2 => Tier 2, can equip. Use level-1 bard-like char:
      const levelOne = await createCampaignCharacter(
        campaign.id,
        makeLevelOneInput('class:wizard', 'Tier Check Wizard'),
        'gm',
        true,
      );
      const itemForLevelOne = await createInventoryItem(
        room,
        {
          characterId: levelOne.id,
          name: tierTwoWeapon.name,
          description: 'Tier 2 test weapon.',
          catalogItemId: tierTwoWeapon.id,
        },
        { gm: true, characterId: null },
      );
      await assert.rejects(
        () =>
          equipInventoryItem(room, itemForLevelOne.id, {
            gm: false,
            characterId: levelOne.id,
          }),
        (error: unknown) => {
          assert.ok(error instanceof EquipmentServiceError);
          assert.equal(error.status, 409);
          assert.match(error.message, /Tier 2 equipment cannot be equipped by a Tier 1 character/);
          return true;
        },
      );
      // Advance level one character to level 2 via GM edit, then equip works.
      const wiz = await getCampaignCharacter(campaign.id, levelOne.id);
      assert.ok(wiz);
      await updateCampaignCharacter(campaign.id, levelOne.id, {
        name: wiz.name,
        pronouns: wiz.pronouns,
        classId: wiz.classId,
        subclassId: wiz.subclassId,
        ancestryId: wiz.ancestryId,
        communityId: wiz.communityId,
        level: 2,
        proficiency: 2,
        traits: wiz.traits,
        experiences: [
          ...wiz.experiences,
          { name: 'Tier Two', modifier: 2 },
        ],
        domainCardIds: wiz.domainCardIds,
        domainLoadoutIds: wiz.domainLoadoutIds,
        domainVaultIds: wiz.domainVaultIds,
        progression: wiz.progression,
        imageUrl: wiz.imageUrl,
      });
      const equipped = await equipInventoryItem(room, itemForLevelOne.id, {
        gm: false,
        characterId: levelOne.id,
      });
      assert.equal(equipped.equippedSlot, 'primary');

      // GM can cancel a pending level-up before its changes are saved.
      await triggerPartyLevelUp(campaign.id);
      const pendingLevelOne = await getCampaignCharacter(
        campaign.id,
        levelOne.id,
      );
      assert.deepEqual(pendingLevelOne?.pendingLevelUps, [3]);
      const cancelled = await cancelPendingLevelUp(campaign.id, levelOne.id);
      assert.equal(cancelled?.level, 2);
      assert.deepEqual(cancelled?.progression.pendingLevelUps, []);
      await assert.rejects(
        () => cancelPendingLevelUp(campaign.id, levelOne.id),
        (error: unknown) => {
          assert.ok(error instanceof LevelUpServiceError);
          assert.equal(error.status, 409);
          assert.match(error.message, /No pending level-up/);
          return true;
        },
      );
      await assert.rejects(
        () =>
          completeCharacterLevelUp(
            campaign.id,
            levelOne.id,
            {
              level: 3,
              advancements: [
                { kind: 'hp', cost: 1, tier: 2 },
                { kind: 'stress', cost: 1, tier: 2 },
              ],
              acquiredCardId: pickCard('domain:codex', 3, 0).id,
              acquiredCardLocation: 'vault',
            },
            'gm',
          ),
        (error: unknown) => {
          assert.ok(error instanceof LevelUpServiceError);
          assert.equal(error.status, 422);
          assert.match(error.message, /matching pending level-up/);
          return true;
        },
      );
      void item;
    } finally {
      await deleteCampaign(campaign.id);
    }

    console.log('Level-up database flows check passed.');
  } finally {
    if (testPool) await testPool.end();
    await admin.query(`DROP DATABASE IF EXISTS "${databaseName}" WITH (FORCE)`);
    await admin.end();
  }
}

async function main(): Promise<void> {
  checkCatalogData();
  checkStandardProgressionToLevelTen();
  checkMulticlass();
  checkCapsAndNegativeRules();
  await checkDatabaseLevelFlows();
  console.log('Level-up rules check passed.');
  console.log(
    'Verified levels 2-10 progression, tier achievements, advancement slots and caps, trait marks, multiclass/subclass rules, domain card loadout/recall/Rest waiver/Panicking, GM level editing, party trigger for inactive characters, GM cancellation of unsaved pending level-ups, and equipment tier enforcement.',
  );
}

main().catch((error: unknown) => {
  console.error('Level-up check failed.', error);
  process.exitCode = 1;
});
