import 'dotenv/config';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { Client, Pool } from 'pg';
import {
  DAGGERHEART_CATALOG,
  PHASE_ONE_CATALOG,
  createDefaultProgression,
  deriveCharacterSheet,
  deriveEquippedCharacterStats,
  emptyEquippedItems,
  equipmentFeatureInfo,
  validateCharacterInput,
} from '../src/shared/daggerheart';
import type {
  CharacterInput,
  CharacterProgression,
  CharacterTraits,
  EquippedItems,
} from '../src/shared/daggerheart/types';
import { inventoryCatalogDefaults } from '../src/shared/inventory';

const BASE_TRAITS: CharacterTraits = {
  agility: 1,
  strength: 0,
  finesse: 2,
  instinct: -1,
  presence: 0,
  knowledge: 1,
};

function classById(id: string) {
  const record = DAGGERHEART_CATALOG.classes.find((entry) => entry.id === id);
  assert.ok(record, `Missing class ${id}`);
  return record;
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

function baseInput(
  overrides: Partial<CharacterInput> = {},
  options: { allowAdvanced?: boolean } = {},
): CharacterInput {
  const classRecord = classById(overrides.classId ?? 'class:bard');
  const raw = {
    name: 'Integration Hero',
    pronouns: 'they/them',
    classId: classRecord.id,
    subclassId: classRecord.subclassIds[0],
    ancestryId: 'ancestry:clank',
    communityId: 'community:highborne',
    level: 1,
    traits: { ...classRecord.suggestedTraits },
    experiences: [
      { name: 'Read the Room', modifier: 2 },
      { name: 'Kept the Maps', modifier: 2 },
    ],
    domainCardIds: classRecord.domains.map(firstEnabledCardForDomain),
    imageUrl: null,
    ...overrides,
  };
  return validateCharacterInput(raw, undefined, undefined, {
    allowAdvanced: options.allowAdvanced ?? true,
  });
}

function withLoadout(
  loadout: string[],
  vault: string[] = [],
): CharacterInput {
  return {
    ...baseInput(),
    domainCardIds: [...new Set([...loadout, ...vault])],
    domainLoadoutIds: loadout,
    domainVaultIds: vault,
  };
}

function armorItem(catalogItemId: string): EquippedItems {
  const catalog = DAGGERHEART_CATALOG.armor.find(
    (entry) => entry.id === catalogItemId,
  );
  assert.ok(catalog, `Missing armor ${catalogItemId}`);
  return {
    ...emptyEquippedItems(),
    armor: {
      itemId: `test:${catalogItemId}`,
      name: catalog.name,
      catalogItemId,
      slot: 'armor',
    },
  };
}

function weaponItem(catalogItemId: string): EquippedItems {
  const catalog = DAGGERHEART_CATALOG.weapons.find(
    (entry) => entry.id === catalogItemId,
  );
  assert.ok(catalog, `Missing weapon ${catalogItemId}`);
  return {
    ...emptyEquippedItems(),
    [catalog.category === 'primary' ? 'primaryWeapon' : 'secondaryWeapon']: {
      itemId: `test:${catalogItemId}`,
      name: catalog.name,
      catalogItemId,
      slot: catalog.category,
    },
  };
}

function progressionWith(
  overrides: Partial<CharacterProgression> = {},
): CharacterProgression {
  return { ...createDefaultProgression(), ...overrides };
}

function checkEquipmentAutomation(): void {
  for (const feature of [
    'Enchanted',
    'Magnificent',
    'Brave',
    'Difficult',
    'Destructive',
    'Double Duty',
    'Gilded',
    'Incendiary',
    'Vigilant',
    'Wall-Crawling',
  ]) {
    const info = equipmentFeatureInfo(`${feature}: test`);
    assert.ok(info, `Missing feature ${feature}`);
    assert.equal(info.automated, true, `${feature} should be automated`);
  }
  assert.equal(
    equipmentFeatureInfo('Enchanted: test')?.dynamicModifiers.length,
    2,
  );
  assert.deepEqual(
    equipmentFeatureInfo('Magnificent: test')?.dynamicModifiers,
    [{ stat: 'armorScore', trait: 'presence' }],
  );
  assert.equal(equipmentFeatureInfo('Quick: mark Stress')?.automated, false);

  const mageRobes = DAGGERHEART_CATALOG.armor.find(
    (entry) => entry.id === 'armor:mage-robes',
  );
  assert.ok(mageRobes);
  const withSpellcast = deriveEquippedCharacterStats({
    startingEvasion: 10,
    level: 1,
    baseTraits: { ...BASE_TRAITS, presence: 2 },
    equipped: armorItem('armor:mage-robes'),
    spellcastTrait: 'presence',
  });
  assert.deepEqual(withSpellcast.damageThresholds, {
    major: mageRobes.majorThreshold + 1 + 2,
    severe: mageRobes.severeThreshold + 1 + 2,
  });
  assert.equal(withSpellcast.armorScore, mageRobes.baseScore);
  assert.ok(
    withSpellcast.effects.applications.some(
      (application) =>
        application.feature === 'Enchanted' &&
        application.stat === 'majorThreshold' &&
        application.amount === 2 &&
        application.automated,
    ),
  );

  const withoutSpellcast = deriveEquippedCharacterStats({
    startingEvasion: 10,
    level: 1,
    baseTraits: { ...BASE_TRAITS, presence: 2 },
    equipped: armorItem('armor:mage-robes'),
  });
  assert.deepEqual(withoutSpellcast.damageThresholds, {
    major: mageRobes.majorThreshold + 1,
    severe: mageRobes.severeThreshold + 1,
  });

  // Trait modifiers from other sources feed the Enchanted calculation.
  const loweredSpellcast = deriveEquippedCharacterStats({
    startingEvasion: 10,
    level: 1,
    baseTraits: { ...BASE_TRAITS, presence: 2 },
    effectiveTraits: { ...BASE_TRAITS, presence: 1 },
    equipped: armorItem('armor:mage-robes'),
    spellcastTrait: 'presence',
  });
  assert.deepEqual(loweredSpellcast.damageThresholds, {
    major: mageRobes.majorThreshold + 1 + 1,
    severe: mageRobes.severeThreshold + 1 + 1,
  });

  const finery = deriveEquippedCharacterStats({
    startingEvasion: 10,
    level: 5,
    baseTraits: { ...BASE_TRAITS, presence: 2 },
    equipped: armorItem('armor:granminsters-finery'),
  });
  const fineryCatalog = DAGGERHEART_CATALOG.armor.find(
    (entry) => entry.id === 'armor:granminsters-finery',
  );
  assert.ok(fineryCatalog);
  assert.equal(finery.armorScore, fineryCatalog.baseScore + 2);
  assert.ok(
    finery.effects.applications.some(
      (application) =>
        application.feature === 'Magnificent' &&
        application.stat === 'armorScore' &&
        application.amount === 2,
    ),
  );

  for (const [armorId, expectedEvasion] of [
    ['armor:spidersilk-tunic', 1],
    ['armor:skywardens-lamellar', 2],
    ['armor:savior-chainmail', -1],
  ] as const) {
    const armor = DAGGERHEART_CATALOG.armor.find(
      (entry) => entry.id === armorId,
    );
    assert.ok(armor);
    const stats = deriveEquippedCharacterStats({
      startingEvasion: 10,
      level: 1,
      baseTraits: BASE_TRAITS,
      equipped: armorItem(armorId),
    });
    assert.equal(
      stats.evasion - 10,
      expectedEvasion,
      `${armor.name} total evasion`,
    );
    assert.equal(armor.evasionModifier, expectedEvasion);
  }

  const savior = deriveEquippedCharacterStats({
    startingEvasion: 10,
    level: 1,
    baseTraits: BASE_TRAITS,
    equipped: armorItem('armor:savior-chainmail'),
  });
  for (const trait of Object.keys(BASE_TRAITS) as Array<
    keyof CharacterTraits
  >) {
    assert.equal(savior.effectiveTraits[trait], BASE_TRAITS[trait] - 1);
  }

  const brave = deriveEquippedCharacterStats({
    startingEvasion: 10,
    level: 1,
    baseTraits: BASE_TRAITS,
    equipped: weaponItem('weapon:bravesword'),
  });
  const unarmed = deriveEquippedCharacterStats({
    startingEvasion: 10,
    level: 1,
    baseTraits: BASE_TRAITS,
    equipped: emptyEquippedItems(),
  });
  assert.equal(brave.evasion, unarmed.evasion - 1);
  assert.equal(brave.damageThresholds.severe, unarmed.damageThresholds.severe + 3);
  assert.equal(brave.damageThresholds.major, unarmed.damageThresholds.major);

  const destructive = deriveEquippedCharacterStats({
    startingEvasion: 10,
    level: 1,
    baseTraits: BASE_TRAITS,
    equipped: weaponItem('weapon:sledge-axe'),
  });
  assert.equal(
    destructive.effectiveTraits.agility,
    BASE_TRAITS.agility - 1,
  );

  const incendiary = deriveEquippedCharacterStats({
    startingEvasion: 10,
    level: 1,
    baseTraits: BASE_TRAITS,
    equipped: weaponItem('weapon:black-powder-serpentine'),
  });
  assert.equal(
    incendiary.effectiveTraits.agility,
    BASE_TRAITS.agility - 1,
  );

  const doubleDuty = deriveEquippedCharacterStats({
    startingEvasion: 10,
    level: 1,
    baseTraits: BASE_TRAITS,
    equipped: weaponItem('weapon:spiked-shield'),
  });
  assert.equal(doubleDuty.armorScore, unarmed.armorScore + 1);

  const gilded = deriveEquippedCharacterStats({
    startingEvasion: 10,
    level: 1,
    baseTraits: BASE_TRAITS,
    equipped: armorItem('armor:bellamoi-fine-armor'),
  });
  assert.equal(gilded.effectiveTraits.presence, BASE_TRAITS.presence + 1);
}

function checkAncestryAutomation(): void {
  const base = deriveCharacterSheet(baseInput());
  assert.equal(base.spellcastTrait, 'presence');
  assert.deepEqual(base.stress, { current: 0, max: 6 });

  const earthkin = deriveCharacterSheet(
    baseInput({ ancestryId: 'ancestry:earthkin' }),
  );
  assert.equal(earthkin.armor.max, base.armor.max + 1);
  assert.equal(earthkin.damageThresholds.major, base.damageThresholds.major + 1);
  assert.equal(earthkin.damageThresholds.severe, base.damageThresholds.severe + 1);

  const giant = deriveCharacterSheet(
    baseInput({ ancestryId: 'ancestry:giant' }),
  );
  assert.equal(giant.hp.max, base.hp.max + 1);
  assert.equal(giant.stress.max, base.stress.max);

  const human = deriveCharacterSheet(
    baseInput({ ancestryId: 'ancestry:human' }),
  );
  assert.equal(human.stress.max, base.stress.max + 1);
  assert.equal(human.hp.max, base.hp.max);

  const simiah = deriveCharacterSheet(
    baseInput({ ancestryId: 'ancestry:simiah' }),
  );
  assert.equal(simiah.evasion, base.evasion + 1);

  const galapa = deriveCharacterSheet(
    baseInput({ ancestryId: 'ancestry:galapa' }),
  );
  assert.equal(
    galapa.damageThresholds.major,
    base.damageThresholds.major + 1,
  );
  assert.equal(
    galapa.damageThresholds.severe,
    base.damageThresholds.severe + 1,
  );

  const galapaHigh = deriveCharacterSheet(
    baseInput({
      ancestryId: 'ancestry:galapa',
      level: 5,
      proficiency: 3,
    }),
  );
  const clankHigh = deriveCharacterSheet(
    baseInput({
      ancestryId: 'ancestry:clank',
      level: 5,
      proficiency: 3,
    }),
  );
  assert.equal(
    galapaHigh.damageThresholds.major,
    clankHigh.damageThresholds.major + 3,
  );
  assert.equal(
    galapaHigh.damageThresholds.severe,
    clankHigh.damageThresholds.severe + 3,
  );
}

function checkSubclassAutomation(): void {
  const stalwart = (rank: CharacterProgression['subclassRank']) =>
    deriveCharacterSheet(
      baseInput({
        classId: 'class:guardian',
        subclassId: 'subclass:guardian:stalwart',
        progression: progressionWith({ subclassRank: rank }),
      }),
    );
  const vengeance = deriveCharacterSheet(
    baseInput({
      classId: 'class:guardian',
      subclassId: 'subclass:guardian:vengeance',
    }),
  );
  const foundation = stalwart('foundation');
  const specialization = stalwart('specialization');
  const mastery = stalwart('mastery');
  assert.equal(
    foundation.damageThresholds.major,
    vengeance.damageThresholds.major + 1,
  );
  assert.equal(
    foundation.damageThresholds.severe,
    vengeance.damageThresholds.severe + 1,
  );
  assert.equal(
    specialization.damageThresholds.major,
    vengeance.damageThresholds.major + 3,
  );
  assert.equal(
    specialization.damageThresholds.severe,
    vengeance.damageThresholds.severe + 3,
  );
  assert.equal(
    mastery.damageThresholds.major,
    vengeance.damageThresholds.major + 6,
  );
  assert.equal(
    mastery.damageThresholds.severe,
    vengeance.damageThresholds.severe + 6,
  );
  assert.equal(vengeance.stress.max, foundation.stress.max + 1);

  const juggernaut = deriveCharacterSheet(
    baseInput({
      classId: 'class:brawler',
      subclassId: 'subclass:brawler:juggernaut',
    }),
  );
  const martialArtist = deriveCharacterSheet(
    baseInput({
      classId: 'class:brawler',
      subclassId: 'subclass:brawler:martial-artist',
    }),
  );
  assert.equal(
    juggernaut.damageThresholds.severe,
    martialArtist.damageThresholds.severe + 3,
  );
  assert.equal(
    juggernaut.damageThresholds.major,
    martialArtist.damageThresholds.major,
  );

  const battlemage = deriveCharacterSheet(
    baseInput({
      classId: 'class:wizard',
      subclassId: 'subclass:wizard:school-of-war',
    }),
  );
  const scholar = deriveCharacterSheet(
    baseInput({
      classId: 'class:wizard',
      subclassId: 'subclass:wizard:school-of-knowledge',
    }),
  );
  assert.equal(battlemage.hp.max, scholar.hp.max + 1);

  const nightwalkerSpec = deriveCharacterSheet(
    baseInput({
      classId: 'class:rogue',
      subclassId: 'subclass:rogue:nightwalker',
      progression: progressionWith({ subclassRank: 'specialization' }),
    }),
  );
  const nightwalkerMastery = deriveCharacterSheet(
    baseInput({
      classId: 'class:rogue',
      subclassId: 'subclass:rogue:nightwalker',
      progression: progressionWith({ subclassRank: 'mastery' }),
    }),
  );
  assert.equal(
    nightwalkerMastery.evasion,
    nightwalkerSpec.evasion + 1,
  );

  const sentinelSpec = deriveCharacterSheet(
    baseInput({
      classId: 'class:seraph',
      subclassId: 'subclass:seraph:winged-sentinel',
      progression: progressionWith({ subclassRank: 'specialization' }),
    }),
  );
  const sentinelMastery = deriveCharacterSheet(
    baseInput({
      classId: 'class:seraph',
      subclassId: 'subclass:seraph:winged-sentinel',
      progression: progressionWith({ subclassRank: 'mastery' }),
    }),
  );
  assert.equal(
    sentinelMastery.damageThresholds.severe,
    sentinelSpec.damageThresholds.severe + 4,
  );

  const multiclass = deriveCharacterSheet(
    baseInput({
      progression: progressionWith({
        multiclass: {
          classId: 'class:guardian',
          domainId: 'domain:valor',
          subclassId: 'subclass:guardian:stalwart',
        },
      }),
    }),
  );
  const noMulticlass = deriveCharacterSheet(baseInput());
  assert.equal(
    multiclass.damageThresholds.major,
    noMulticlass.damageThresholds.major + 1,
  );
  assert.equal(
    multiclass.damageThresholds.severe,
    noMulticlass.damageThresholds.severe + 1,
  );
}

function checkDomainCardAutomation(): void {
  const untouchableInput = {
    ...withLoadout(['card:untouchable']),
    traits: { ...BASE_TRAITS, agility: 2 },
  };
  const withoutUntouchable = deriveCharacterSheet({
    ...withLoadout([]),
    traits: { ...BASE_TRAITS, agility: 2 },
  });
  const untouchable = deriveCharacterSheet(untouchableInput);
  assert.equal(untouchable.evasion, withoutUntouchable.evasion + 1);

  const base = deriveCharacterSheet(withLoadout([]));
  const armoredFortified = deriveCharacterSheet(
    withLoadout(['card:fortified-armor']),
  );
  assert.equal(
    armoredFortified.damageThresholds.major,
    base.damageThresholds.major + 2,
  );
  assert.equal(
    armoredFortified.damageThresholds.severe,
    base.damageThresholds.severe + 2,
  );
  const unarmoredBase = deriveCharacterSheet(
    withLoadout([]),
    emptyEquippedItems(),
  );
  const unarmoredFortified = deriveCharacterSheet(
    withLoadout(['card:fortified-armor']),
    emptyEquippedItems(),
  );
  assert.deepEqual(
    unarmoredFortified.damageThresholds,
    unarmoredBase.damageThresholds,
  );

  const armoredArmorer = deriveCharacterSheet(
    withLoadout(['card:armorer']),
  );
  assert.equal(armoredArmorer.armor.max, base.armor.max + 1);
  const unarmoredArmorer = deriveCharacterSheet(
    withLoadout(['card:armorer']),
    emptyEquippedItems(),
  );
  assert.equal(unarmoredArmorer.armor.max, 0);

  const riseUp = deriveCharacterSheet(withLoadout(['card:rise-up']));
  assert.equal(
    riseUp.damageThresholds.severe,
    base.damageThresholds.severe + 1,
  );
  const riseUpHigh = deriveCharacterSheet({
    ...withLoadout(['card:rise-up']),
    level: 5,
    proficiency: 3,
  });
  const baseHigh = deriveCharacterSheet({
    ...withLoadout([]),
    level: 5,
    proficiency: 3,
  });
  assert.equal(
    riseUpHigh.damageThresholds.severe,
    baseHigh.damageThresholds.severe + 3,
  );

  const bareInput = {
    ...withLoadout(['card:bare-bones']),
    traits: { ...BASE_TRAITS, strength: 2 },
  };
  const bareBones = deriveCharacterSheet(bareInput, emptyEquippedItems());
  assert.equal(bareBones.armor.max, 5);
  assert.deepEqual(bareBones.damageThresholds, { major: 10, severe: 20 });
  const bareInVault = deriveCharacterSheet(
    {
      ...withLoadout([], ['card:bare-bones']),
      traits: { ...BASE_TRAITS, strength: 2 },
    },
    emptyEquippedItems(),
  );
  assert.equal(bareInVault.armor.max, 0);
  assert.deepEqual(bareInVault.damageThresholds, { major: 1, severe: 2 });
  const bareTier2 = deriveCharacterSheet(
    { ...bareInput, level: 4, proficiency: 2 },
    emptyEquippedItems(),
  );
  assert.deepEqual(bareTier2.damageThresholds, { major: 15, severe: 28 });

  const eldritchBase = deriveCharacterSheet(
    withLoadout(['card:eldritch-flesh']),
    undefined,
    { stressCurrent: 0 },
  );
  const eldritchStress = deriveCharacterSheet(
    withLoadout(['card:eldritch-flesh']),
    undefined,
    { stressCurrent: 3 },
  );
  assert.equal(
    eldritchStress.damageThresholds.major,
    eldritchBase.damageThresholds.major + 3,
  );
  assert.equal(
    eldritchStress.damageThresholds.severe,
    eldritchBase.damageThresholds.severe + 3,
  );

  const touchedDomainCards: Record<string, string> = {
    bone: 'card:bone-touched',
    blade: 'card:blade-touched',
    splendor: 'card:splendor-touched',
    valor: 'card:valor-touched',
  };
  for (const [domainKey, touchedId] of Object.entries(touchedDomainCards)) {
    const domainId = `domain:${domainKey}`;
    const touchedCard = DAGGERHEART_CATALOG.cards.find(
      (card) => card.id === touchedId,
    );
    assert.ok(touchedCard, `Missing ${touchedId}`);
    const fillers = DAGGERHEART_CATALOG.cards
      .filter(
        (card) =>
          card.domainId === domainId &&
          card.id !== touchedId &&
          ![
            'card:untouchable',
            'card:fortified-armor',
            'card:armorer',
            'card:rise-up',
            'card:eldritch-flesh',
            'card:bare-bones',
          ].includes(card.id) &&
          !card.id.endsWith('-touched'),
      )
      .slice(0, 3)
      .map((card) => card.id);
    assert.equal(fillers.length, 3, `Need 3 filler cards for ${domainId}`);

    const active = deriveCharacterSheet(
      withLoadout([touchedId, ...fillers]),
    );
    const inactive = deriveCharacterSheet(withLoadout(fillers));
    const short = deriveCharacterSheet(
      withLoadout([touchedId, ...fillers.slice(0, 2)]),
    );
    const shortBaseline = deriveCharacterSheet(
      withLoadout(fillers.slice(0, 2)),
    );
    const vaulted = deriveCharacterSheet(
      withLoadout(fillers, [touchedId]),
    );
    const vaultBaseline = deriveCharacterSheet(withLoadout(fillers));

    if (touchedId === 'card:bone-touched') {
      assert.equal(
        active.effectiveTraits.agility,
        inactive.effectiveTraits.agility + 1,
      );
      assert.equal(
        short.effectiveTraits.agility,
        shortBaseline.effectiveTraits.agility,
      );
      assert.equal(
        vaulted.effectiveTraits.agility,
        vaultBaseline.effectiveTraits.agility,
      );
    } else if (touchedId === 'card:blade-touched') {
      assert.equal(
        active.damageThresholds.severe,
        inactive.damageThresholds.severe + 4,
      );
      assert.equal(
        short.damageThresholds.severe,
        shortBaseline.damageThresholds.severe,
      );
    } else if (touchedId === 'card:splendor-touched') {
      assert.equal(
        active.damageThresholds.severe,
        inactive.damageThresholds.severe + 3,
      );
      assert.equal(
        short.damageThresholds.severe,
        shortBaseline.damageThresholds.severe,
      );
    } else if (touchedId === 'card:valor-touched') {
      assert.equal(active.armor.max, inactive.armor.max + 1);
      assert.equal(short.armor.max, shortBaseline.armor.max);
    }
  }
}

async function checkDatabaseIntegration(): Promise<void> {
  const baseUrl = process.env.DATABASE_URL;
  if (!baseUrl) throw new Error('DATABASE_URL is required.');

  const databaseName = `gmtool_dynamic_${crypto.randomBytes(4).toString('hex')}`;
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
    const { createCampaign, deleteCampaign } = await import(
      '../server/campaigns'
    );
    const { createRoom } = await import('../server/rooms');
    const {
      createCampaignCharacter,
      getCampaignCharacter,
      updateCharacterVitals,
    } = await import('../server/characters');
    const {
      createInventoryItem,
      listRoomInventory,
    } = await import('../server/inventory');
    const {
      equipInventoryItem,
      resyncAllCharacterDerivedStats,
      unequipInventoryItem,
    } = await import('../server/equipment');
    const { moveCharacterDomainCard } = await import('../server/levelUp');

    const gm = { gm: true, characterId: null };
    const campaign = await createCampaign({
      name: `Dynamic Check ${Date.now()}`,
      scenes: [
        {
          title: 'Dynamic Scene',
          background: { type: 'preset', preset: 'snow' },
          grid: null,
          tokens: [],
        },
      ],
    });
    const room = await createRoom({
      title: 'Dynamic Check',
      campaignId: campaign.id,
      scenes: campaign.scenes.map((scene) => ({
        title: scene.title,
        background: scene.background,
        grid: scene.grid,
        tokens: scene.tokens,
      })),
    });

    try {
      // Equipping Enchanted Mage Robes updates stored thresholds from the
      // character's Spellcast trait.
      const mage = await createCampaignCharacter(
        campaign.id,
        baseInput({ name: 'Mage Hero' }),
        'player',
      );
      const robesDefaults = inventoryCatalogDefaults('armor:mage-robes');
      assert.ok(robesDefaults);
      const robes = await createInventoryItem(
        room,
        {
          characterId: mage.id,
          name: robesDefaults.name,
          description: robesDefaults.description,
          catalogItemId: 'armor:mage-robes',
        },
        gm,
      );
      await equipInventoryItem(room, robes.id, gm);
      const mageWithRobes = await getCampaignCharacter(campaign.id, mage.id);
      assert.ok(mageWithRobes);
      assert.equal(mageWithRobes.armor.max, 2);
      assert.deepEqual(mageWithRobes.damageThresholds, {
        major: 4 + 1 + mage.traits.presence,
        severe: 10 + 1 + mage.traits.presence,
      });
      await unequipInventoryItem(room, robes.id, gm);
      const mageUnarmored = await getCampaignCharacter(campaign.id, mage.id);
      assert.deepEqual(mageUnarmored?.damageThresholds, {
        major: 1,
        severe: 2,
      });

      // Moving Bare Bones out of the loadout recalculates stored armor and
      // thresholds for the unequipped character.
      const brawler = await createCampaignCharacter(
        campaign.id,
        baseInput({
          name: 'Bare Bones Hero',
          classId: 'class:brawler',
          subclassId: 'subclass:brawler:juggernaut',
          domainCardIds: ['card:bare-bones', 'card:deft-maneuvers'],
          equipment: {
            primaryWeapon: 'Quarterstaff',
            secondaryWeapon: null,
            armor: 'Leather Armor',
          },
        }),
        'player',
      );
      const brawlerArmor = brawler.equippedItems.armor;
      assert.ok(brawlerArmor);
      await unequipInventoryItem(room, brawlerArmor.itemId, gm);
      const bare = await getCampaignCharacter(campaign.id, brawler.id);
      assert.ok(bare);
      assert.equal(bare.armor.max, 3 + bare.traits.strength);
      assert.deepEqual(bare.damageThresholds, {
        major: 10,
        severe: 23,
      });

      const movedOut = await moveCharacterDomainCard(
        room,
        brawler.id,
        { cardId: 'card:bare-bones', direction: 'to-vault' },
        gm,
      );
      assert.ok(movedOut);
      assert.equal(movedOut.armor.max, 0);
      assert.deepEqual(movedOut.damageThresholds, { major: 1, severe: 5 });

      const movedIn = await moveCharacterDomainCard(
        room,
        brawler.id,
        { cardId: 'card:bare-bones', direction: 'to-loadout' },
        gm,
      );
      assert.ok(movedIn);
      assert.equal(movedIn.armor.max, 3 + movedIn.traits.strength);
      assert.deepEqual(movedIn.damageThresholds, {
        major: 10,
        severe: 23,
      });

      // Current Stress changes recalculate Eldritch Flesh thresholds.
      const eldritch = await createCampaignCharacter(
        campaign.id,
        baseInput({ name: 'Eldritch Hero' }),
        'player',
      );
      await db
        .update(campaignCharacters)
        .set({
          level: 8,
          progression: createDefaultProgression(),
          domainCardIds: ['card:eldritch-flesh'],
          domainLoadoutIds: ['card:eldritch-flesh'],
          domainVaultIds: [],
        })
        .where(eq(campaignCharacters.id, eldritch.id));
      const eldritchZero = await updateCharacterVitals(
        campaign.id,
        eldritch.id,
        'stress',
        0,
      );
      assert.ok(eldritchZero);
      const eldritchThree = await updateCharacterVitals(
        campaign.id,
        eldritch.id,
        'stress',
        3,
      );
      assert.ok(eldritchThree);
      assert.deepEqual(eldritchThree.stress, { current: 3, max: 6 });
      assert.equal(
        eldritchThree.damageThresholds.major,
        eldritchZero.damageThresholds.major + 3,
      );
      assert.equal(
        eldritchThree.damageThresholds.severe,
        eldritchZero.damageThresholds.severe + 3,
      );

      // Startup resync repairs stale stored derived stats while preserving
      // current vitals.
      const resync = await createCampaignCharacter(
        campaign.id,
        baseInput({
          name: 'Resync Hero',
          ancestryId: 'ancestry:human',
          equipment: {
            primaryWeapon: 'Rapier',
            secondaryWeapon: 'Small Dagger',
            armor: 'Gambeson Armor',
          },
        }),
        'player',
      );
      assert.equal(resync.stress.max, 7);
      await db
        .update(campaignCharacters)
        .set({
          stressMax: 6,
          stressCurrent: 5,
          evasion: 1,
          majorThreshold: 99,
          severeThreshold: 99,
        })
        .where(eq(campaignCharacters.id, resync.id));
      const updatedCount = await resyncAllCharacterDerivedStats();
      assert.ok(updatedCount >= 1);
      const repaired = await getCampaignCharacter(campaign.id, resync.id);
      assert.ok(repaired);
      assert.deepEqual(repaired.stress, { current: 5, max: 7 });
      assert.equal(repaired.evasion, resync.evasion);
      assert.deepEqual(repaired.damageThresholds, resync.damageThresholds);

      const snapshot = await listRoomInventory(room, gm);
      assert.ok(snapshot);
    } finally {
      await deleteCampaign(campaign.id);
    }
  } finally {
    if (testPool) await testPool.end();
    await admin.query(`DROP DATABASE IF EXISTS "${databaseName}" WITH (FORCE)`);
    await admin.end();
  }
}

async function main(): Promise<void> {
  checkEquipmentAutomation();
  checkAncestryAutomation();
  checkSubclassAutomation();
  checkDomainCardAutomation();
  await checkDatabaseIntegration();
  console.log('Dynamic character sheet check passed.');
  console.log(
    'Equipment passive/dynamic features, ancestry bonuses, subclass permanent features, domain-card passive and loadout synergies, vital/loadout stat sync, and startup resync verified.',
  );
}

main().catch((error: unknown) => {
  console.error('Dynamic character sheet check failed.', error);
  process.exitCode = 1;
});
