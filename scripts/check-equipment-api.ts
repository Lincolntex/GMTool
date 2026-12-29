import 'dotenv/config';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { Client, Pool } from 'pg';
import {
  DAGGERHEART_CATALOG,
  PHASE_ONE_CATALOG,
  deriveCharacterSheet,
  deriveEquippedCharacterStats,
  deriveEquipmentEffects,
  emptyEquippedItems,
  equipmentFeatureInfo,
  equipmentSlotForCatalogItem,
  findClass,
  hasTwoHandedPrimaryBurden,
  suggestedEquippedItems,
} from '../src/shared/daggerheart';
import type {
  CharacterInput,
  CharacterTraits,
  EquippedItems,
} from '../src/shared/daggerheart';
import {
  inventoryCatalogDefaults,
  suggestedInventoryItems,
} from '../src/shared/inventory';

function buildInput(
  classId: string,
  overrides: Partial<CharacterInput> = {},
): CharacterInput {
  const classRecord = DAGGERHEART_CATALOG.classes.find(
    (entry) => entry.id === classId,
  );
  assert.ok(classRecord, `Missing class ${classId}.`);

  const domainCardIds = classRecord.domains.map((domainId) => {
    const card = DAGGERHEART_CATALOG.cards.find(
      (entry) =>
        entry.domainId === domainId &&
        entry.level === 1 &&
        PHASE_ONE_CATALOG.cardIds.includes(entry.id),
    );
    assert.ok(card, `Missing level-1 card for ${domainId}.`);
    return card.id;
  });

  return {
    name: 'Equipment Hero',
    pronouns: 'they/them',
    classId: classRecord.id,
    subclassId: classRecord.subclassIds[0],
    ancestryId: 'ancestry:human',
    communityId: 'community:highborne',
    level: 1,
    traits: { ...classRecord.suggestedTraits },
    experiences: [
      { name: 'Kept the Old Maps', modifier: 2 },
      { name: 'Talked Down a Crowd', modifier: 2 },
    ],
    domainCardIds,
    imageUrl: null,
    ...overrides,
  };
}

function campaignInput(name: string) {
  return {
    name,
    scenes: [
      {
        title: 'Equipment Scene',
        background: { type: 'preset' as const, preset: 'snow' as const },
        grid: null,
        tokens: [],
      },
    ],
  };
}

const BASE_TRAITS: CharacterTraits = {
  agility: 1,
  strength: 0,
  finesse: 2,
  instinct: -1,
  presence: 0,
  knowledge: 1,
};

function equippedSingle(
  slot: 'primary' | 'secondary' | 'armor',
  catalogItemId: string,
): EquippedItems {
  const equipped = emptyEquippedItems();
  const name =
    DAGGERHEART_CATALOG.weapons.find((entry) => entry.id === catalogItemId)
      ?.name ??
    DAGGERHEART_CATALOG.armor.find((entry) => entry.id === catalogItemId)
      ?.name ??
    catalogItemId;
  const info = {
    itemId: `test:${catalogItemId}`,
    name,
    catalogItemId,
    slot,
  };
  if (slot === 'primary') equipped.primaryWeapon = info;
  else if (slot === 'secondary') equipped.secondaryWeapon = info;
  else equipped.armor = info;
  return equipped;
}

function checkSharedDerivations(): void {
  assert.equal(
    equipmentFeatureInfo('Heavy: -1 to Evasion')?.icon,
    'weight',
  );
  assert.equal(
    equipmentFeatureInfo('Flexible: +1 to Evasion.')?.automated,
    true,
  );
  assert.equal(equipmentFeatureInfo('Enchanted: Add your Spellcast trait.')?.automated, false);
  assert.equal(equipmentFeatureInfo('Enchanted: Add your Spellcast trait.')?.icon, 'star');
  assert.equal(equipmentFeatureInfo('Reliable: +1 to attack rolls')?.icon, 'thumbs-up');
  assert.equal(equipmentFeatureInfo('Quick: mark Stress')?.automated, false);
  assert.equal(equipmentFeatureInfo(null), null);

  for (const armor of DAGGERHEART_CATALOG.armor) {
    const stats = deriveEquippedCharacterStats({
      startingEvasion: 10,
      level: 1,
      baseTraits: BASE_TRAITS,
      equipped: equippedSingle('armor', armor.id),
    });
    assert.equal(
      stats.evasion - 10,
      armor.evasionModifier,
      `${armor.name} evasion modifier matches catalog`,
    );
    assert.equal(stats.armorScore, armor.baseScore, `${armor.name} armor score`);
    assert.deepEqual(
      stats.damageThresholds,
      {
        major: armor.majorThreshold + 1,
        severe: armor.severeThreshold + 1,
      },
      `${armor.name} thresholds`,
    );
  }

  const fullPlate = deriveEquippedCharacterStats({
    startingEvasion: 10,
    level: 1,
    baseTraits: BASE_TRAITS,
    equipped: equippedSingle('armor', 'armor:full-plate'),
  });
  assert.equal(fullPlate.effectiveTraits.agility, BASE_TRAITS.agility - 1);
  assert.equal(fullPlate.traitModifiers.agility, -1);
  assert.equal(fullPlate.evasion, 8);

  const scaleMail = deriveEquippedCharacterStats({
    startingEvasion: 10,
    level: 1,
    baseTraits: BASE_TRAITS,
    equipped: equippedSingle('armor', 'armor:scale-mail'),
  });
  assert.equal(scaleMail.effectiveTraits.finesse, BASE_TRAITS.finesse - 1);
  assert.equal(scaleMail.traitModifiers.finesse, -1);

  const warhammer = deriveEquippedCharacterStats({
    startingEvasion: 10,
    level: 1,
    baseTraits: BASE_TRAITS,
    equipped: equippedSingle('primary', 'weapon:warhammer'),
  });
  assert.equal(warhammer.evasion, 9, 'Heavy weapon -1 Evasion');

  const greatsword = deriveEquippedCharacterStats({
    startingEvasion: 10,
    level: 1,
    baseTraits: BASE_TRAITS,
    equipped: equippedSingle('primary', 'weapon:greatsword'),
  });
  assert.equal(greatsword.evasion, 9, 'Massive weapon -1 Evasion');

  const halberd = deriveEquippedCharacterStats({
    startingEvasion: 10,
    level: 1,
    baseTraits: BASE_TRAITS,
    equipped: equippedSingle('primary', 'weapon:halberd'),
  });
  assert.equal(halberd.effectiveTraits.finesse, BASE_TRAITS.finesse - 1);

  const towerShield = deriveEquippedCharacterStats({
    startingEvasion: 10,
    level: 1,
    baseTraits: BASE_TRAITS,
    equipped: {
      ...emptyEquippedItems(),
      secondaryWeapon: {
        itemId: 'test:tower-shield',
        name: 'Tower Shield',
        catalogItemId: 'weapon:tower-shield',
        slot: 'secondary',
      },
    },
  });
  assert.equal(towerShield.armorScore, 2);
  assert.equal(towerShield.evasion, 9);

  const roundShieldWithLeather = deriveEquippedCharacterStats({
    startingEvasion: 10,
    level: 1,
    baseTraits: BASE_TRAITS,
    equipped: {
      ...equippedSingle('armor', 'armor:leather'),
      secondaryWeapon: {
        itemId: 'test:round-shield',
        name: 'Round Shield',
        catalogItemId: 'weapon:round-shield',
        slot: 'secondary',
      },
    },
  });
  assert.equal(roundShieldWithLeather.armorScore, 4);

  const paddedUnarmored = deriveEquippedCharacterStats({
    startingEvasion: 10,
    level: 2,
    baseTraits: BASE_TRAITS,
    equipped: equippedSingle('secondary', 'weapon:fighting-cloak'),
  });
  assert.equal(paddedUnarmored.armorScore, 0);
  assert.deepEqual(paddedUnarmored.damageThresholds, { major: 4, severe: 6 });

  const unarmored = deriveEquippedCharacterStats({
    startingEvasion: 10,
    level: 3,
    baseTraits: BASE_TRAITS,
    equipped: emptyEquippedItems(),
  });
  assert.equal(unarmored.evasion, 10);
  assert.equal(unarmored.armorScore, 0);
  assert.deepEqual(unarmored.damageThresholds, { major: 3, severe: 6 });

  const twoHandedWithShield: EquippedItems = {
    ...emptyEquippedItems(),
    primaryWeapon: {
      itemId: 'test:longsword',
      name: 'Longsword',
      catalogItemId: 'weapon:longsword',
      slot: 'primary',
    },
    secondaryWeapon: {
      itemId: 'test:tower-shield',
      name: 'Tower Shield',
      catalogItemId: 'weapon:tower-shield',
      slot: 'secondary',
    },
  };
  assert.equal(hasTwoHandedPrimaryBurden(twoHandedWithShield), true);
  const burdenedStats = deriveEquippedCharacterStats({
    startingEvasion: 10,
    level: 1,
    baseTraits: BASE_TRAITS,
    equipped: twoHandedWithShield,
  });
  assert.equal(burdenedStats.armorScore, 0, 'Burdened secondary bonuses do not apply');
  assert.equal(burdenedStats.evasion, 10);
  assert.equal(
    deriveEquipmentEffects(twoHandedWithShield).applications.filter(
      (application) => application.slot === 'secondary',
    ).length,
    0,
  );
  assert.equal(
    hasTwoHandedPrimaryBurden({
      ...twoHandedWithShield,
      primaryWeapon: {
        itemId: 'test:rapier',
        name: 'Rapier',
        catalogItemId: 'weapon:rapier',
        slot: 'primary',
      },
    }),
    false,
  );

  const effects = deriveEquipmentEffects(
    equippedSingle('armor', 'armor:full-plate'),
  );
  assert.ok(
    effects.applications.some(
      (application) =>
        application.stat === 'agility' &&
        application.amount === -1 &&
        application.icon === 'weight',
    ),
  );
  assert.equal(equipmentSlotForCatalogItem('weapon:longsword'), 'primary');
  assert.equal(equipmentSlotForCatalogItem('weapon:small-dagger'), 'secondary');
  assert.equal(equipmentSlotForCatalogItem('armor:chainmail'), 'armor');
  assert.equal(equipmentSlotForCatalogItem('weapon:missing'), null);

  // Seeding matches suggested equipment and catalog defaults.
  for (const classRecord of DAGGERHEART_CATALOG.classes) {
    const seeded = suggestedInventoryItems(classRecord.suggestedEquipment);
    const suggested = suggestedEquippedItems(classRecord.suggestedEquipment);
    assert.ok(seeded.length > 0, `${classRecord.name} has starter items`);
    for (const item of seeded) {
      const defaults = inventoryCatalogDefaults(item.catalogItemId);
      assert.ok(defaults);
      assert.equal(item.name, defaults.name);
      assert.equal(item.description, defaults.description);
    }
    if (classRecord.suggestedEquipment.primaryWeapon) {
      assert.ok(suggested.primaryWeapon);
    }
    if (classRecord.suggestedEquipment.secondaryWeapon) {
      assert.ok(suggested.secondaryWeapon);
    }
  }
}

async function main(): Promise<void> {
  const baseUrl = process.env.DATABASE_URL;
  if (!baseUrl) throw new Error('DATABASE_URL is required.');

  checkSharedDerivations();

  const databaseName = `gmtool_equipment_${crypto.randomBytes(4).toString('hex')}`;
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
    const { campaignCharacters, campaigns, inventoryItems, rooms } =
      await import('../server/db/schema');
    const { copyCampaign, createCampaign, deleteCampaign } = await import(
      '../server/campaigns'
    );
    const {
      addParticipant,
      createRoom,
      getActiveRoom,
      hydrateActiveRoom,
      publicRoom,
      setCombatActive,
      setParticipantCharacter,
    } = await import('../server/rooms');
    const {
      createCampaignCharacter,
      getCampaignCharacter,
      updateCampaignCharacter,
      updateCharacterVitals,
    } = await import('../server/characters');
    const {
      InventoryServiceError,
      createInventoryItem,
      deleteInventoryItem,
      listRoomInventory,
      transferInventoryItem,
      updateInventoryItem,
    } = await import('../server/inventory');
    const {
      ARMOR_COMBAT_ERROR,
      EQUIPPED_DELETE_ERROR,
      EQUIPPED_TRANSFER_ERROR,
      EquipmentServiceError,
      PANICKING_ERROR,
      equipInventoryItem,
      initializePendingCharacterEquipment,
      syncEquippedCharacterState,
      unequipInventoryItem,
    } = await import('../server/equipment');

    const gm = { gm: true, characterId: null };
    const expectInventoryError = async (
      action: () => Promise<unknown>,
      status: number,
      message?: string,
    ): Promise<void> => {
      await assert.rejects(action, (error: unknown) => {
        assert.ok(error instanceof InventoryServiceError);
        assert.equal(error.status, status);
        if (message !== undefined) assert.equal(error.message, message);
        return true;
      });
    };
    const expectEquipmentError = async (
      action: () => Promise<unknown>,
      status: number,
      message?: string,
    ): Promise<void> => {
      await assert.rejects(action, (error: unknown) => {
        assert.ok(error instanceof EquipmentServiceError);
        assert.equal(error.status, status);
        if (message !== undefined) assert.equal(error.message, message);
        return true;
      });
    };
    const inventoryForCharacter = async (characterId: string) =>
      db
        .select()
        .from(inventoryItems)
        .where(eq(inventoryItems.characterId, characterId));

    // Combat toggle room state.
    const campaign = await createCampaign(
      campaignInput(`Equipment Check ${Date.now()}`),
    );
    let copyId: string | null = null;
    try {
      let room = await createRoom({
        title: 'Equipment Check',
        campaignId: campaign.id,
        scenes: campaign.scenes.map((scene) => ({
          title: scene.title,
          background: scene.background,
          grid: scene.grid,
          tokens: scene.tokens,
        })),
      });
      assert.equal(room.combat, false);
      assert.equal(publicRoom(room).combat, false);
      await setCombatActive(room, true);
      assert.equal(room.combat, true);
      assert.equal(publicRoom(room).combat, true);
      const [combatRow] = await db
        .select({ combat: rooms.combat })
        .from(rooms)
        .where(eq(rooms.id, room.id));
      assert.equal(combatRow?.combat, true);
      await hydrateActiveRoom();
      const hydrated = getActiveRoom();
      assert.ok(hydrated);
      assert.equal(hydrated.combat, true);
      room = hydrated;
      await setCombatActive(room, false);
      assert.equal(room.combat, false);

      const alice = await addParticipant(room, 'Alice', '#112233', 'circle');
      const bob = await addParticipant(room, 'Bob', '#445566', 'square');

      // New character seeding.
      const bard = await createCampaignCharacter(
        campaign.id,
        buildInput('class:bard', { name: 'Seed Bard' }),
        'player',
      );
      assert.equal(bard.equippedItems.primaryWeapon?.catalogItemId, 'weapon:rapier');
      assert.equal(bard.equippedItems.secondaryWeapon?.catalogItemId, 'weapon:small-dagger');
      assert.equal(bard.equippedItems.armor?.catalogItemId, 'armor:gambeson');
      const seeded = await inventoryForCharacter(bard.id);
      assert.equal(seeded.length, 3);
      assert.deepEqual(
        seeded.map((row) => row.equippedSlot).sort(),
        ['armor', 'primary', 'secondary'],
      );
      assert.equal(bard.evasion, 11);
      assert.deepEqual(bard.damageThresholds, { major: 6, severe: 12 });
      assert.equal(bard.armor.max, 3);
      assert.equal(bard.armor.current, 3);
      assert.equal(bard.stress.current, 0);

      const druid = await createCampaignCharacter(
        campaign.id,
        buildInput('class:druid', { name: 'Seed Druid', traits: { ...findClass('class:druid')!.suggestedTraits } }),
        'player',
      );
      assert.equal(druid.equippedItems.secondaryWeapon?.catalogItemId, 'weapon:round-shield');
      assert.equal(druid.armor.max, 4, 'Round Shield Protective adds +1 Armor Score');
      assert.equal(druid.armor.current, 4);

      await setParticipantCharacter(room, alice.participant.id, bard.id);
      await setParticipantCharacter(room, bob.participant.id, druid.id);
      const aliceActor = { gm: false, characterId: bard.id };
      const bobActor = { gm: false, characterId: druid.id };

      const longswordDefaults = inventoryCatalogDefaults('weapon:longsword')!;
      const longsword = await createInventoryItem(
        room,
        {
          characterId: bard.id,
          name: longswordDefaults.name,
          description: longswordDefaults.description,
          catalogItemId: 'weapon:longsword',
        },
        gm,
      );
      const smallDagger = seeded.find(
        (row) => row.catalogItemId === 'weapon:small-dagger',
      )!;
      const rapier = seeded.find((row) => row.catalogItemId === 'weapon:rapier')!;
      const gambeson = seeded.find(
        (row) => row.catalogItemId === 'armor:gambeson',
      )!;

      // Permissions and non-equippable items.
      const customItem = await createInventoryItem(
        room,
        {
          characterId: bard.id,
          name: 'Mystery Trinket',
          description: 'Not from the equipment catalog.',
        },
        gm,
      );
      await expectEquipmentError(
        () => equipInventoryItem(room, customItem.id, aliceActor),
        422,
        'Only catalog weapons and armor can be equipped.',
      );
      await expectEquipmentError(
        () => equipInventoryItem(room, longsword.id, bobActor),
        403,
        'You can only equip items from your own character inventory.',
      );
      const partyItem = await createInventoryItem(
        room,
        {
          characterId: null,
          name: 'Party Longsword',
          description: longswordDefaults.description,
          catalogItemId: 'weapon:longsword',
        },
        gm,
      );
      await expectEquipmentError(
        () => equipInventoryItem(room, partyItem.id, gm),
        403,
        'Only items in a character inventory can be equipped.',
      );
      await expectEquipmentError(
        () => equipInventoryItem(room, partyItem.id, aliceActor),
        403,
      );

      // Equipping a two-handed primary succeeds and auto-unequips the secondary
      // weapon so the inventory highlight is removed.
      const equippedLongsword = await equipInventoryItem(
        room,
        longsword.id,
        aliceActor,
      );
      assert.equal(equippedLongsword.equippedSlot, 'primary');
      const afterLongsword = await getCampaignCharacter(campaign.id, bard.id);
      assert.equal(afterLongsword?.equippedItems.primaryWeapon?.itemId, longsword.id);
      assert.equal(afterLongsword?.equippedItems.secondaryWeapon, null);
      assert.equal(afterLongsword?.stress.current, 0, 'No stress when combat inactive');
      const rowsAfterLongsword = await inventoryForCharacter(bard.id);
      const rapierRow = rowsAfterLongsword.find((row) => row.id === rapier.id);
      assert.equal(rapierRow?.equippedSlot, null);
      const daggerRow = rowsAfterLongsword.find((row) => row.id === smallDagger.id);
      assert.equal(
        daggerRow?.equippedSlot,
        null,
        'Secondary weapon loses equipped state and inventory highlight',
      );
      assert.equal(hasTwoHandedPrimaryBurden(afterLongsword!.equippedItems), true);

      // Equipping a secondary weapon while a two-handed primary is equipped
      // auto-unequips the two-handed primary instead of blocking.
      const equippedDagger = await equipInventoryItem(
        room,
        smallDagger.id,
        aliceActor,
      );
      assert.equal(equippedDagger.equippedSlot, 'secondary');
      const afterDaggerEquip = await getCampaignCharacter(campaign.id, bard.id);
      assert.equal(afterDaggerEquip?.equippedItems.primaryWeapon, null);
      assert.equal(
        afterDaggerEquip?.equippedItems.secondaryWeapon?.itemId,
        smallDagger.id,
      );
      const rowsAfterDagger = await inventoryForCharacter(bard.id);
      assert.equal(
        rowsAfterDagger.find((row) => row.id === longsword.id)?.equippedSlot,
        null,
        'Two-handed primary loses equipped state when secondary is equipped',
      );
      assert.equal(hasTwoHandedPrimaryBurden(afterDaggerEquip!.equippedItems), false);

      // Restore one-handed primary alongside the equipped secondary.
      await equipInventoryItem(room, rapier.id, aliceActor);
      const restoredOneHanded = await getCampaignCharacter(campaign.id, bard.id);
      assert.equal(restoredOneHanded?.equippedItems.primaryWeapon?.itemId, rapier.id);
      assert.equal(restoredOneHanded?.equippedItems.secondaryWeapon?.itemId, smallDagger.id);
      assert.equal(hasTwoHandedPrimaryBurden(restoredOneHanded!.equippedItems), false);

      const roundShieldDefaults = inventoryCatalogDefaults('weapon:round-shield')!;
      const roundShield = await createInventoryItem(
        room,
        {
          characterId: bard.id,
          name: roundShieldDefaults.name,
          description: roundShieldDefaults.description,
          catalogItemId: 'weapon:round-shield',
        },
        gm,
      );
      await equipInventoryItem(room, roundShield.id, aliceActor);
      const withRoundShield = await getCampaignCharacter(campaign.id, bard.id);
      assert.equal(withRoundShield?.armor.max, 4);
      assert.equal(withRoundShield?.armor.current, 3, 'Weapon score bonus preserves marks');
      assert.equal(withRoundShield?.equippedItems.secondaryWeapon?.itemId, roundShield.id);
      assert.equal(
        (await inventoryForCharacter(bard.id)).find((row) => row.id === smallDagger.id)
          ?.equippedSlot,
        null,
      );
      await unequipInventoryItem(room, roundShield.id, aliceActor);
      const afterRoundShield = await getCampaignCharacter(campaign.id, bard.id);
      assert.equal(afterRoundShield?.armor.max, 3);
      assert.equal(afterRoundShield?.armor.current, 3);

      const towerShieldDefaults = inventoryCatalogDefaults('weapon:tower-shield')!;
      const towerShield = await createInventoryItem(
        room,
        {
          characterId: bard.id,
          name: towerShieldDefaults.name,
          description: towerShieldDefaults.description,
          catalogItemId: 'weapon:tower-shield',
        },
        gm,
      );
      const fullPlateDefaults = inventoryCatalogDefaults('armor:full-plate')!;
      const fullPlate = await createInventoryItem(
        room,
        {
          characterId: bard.id,
          name: fullPlateDefaults.name,
          description: fullPlateDefaults.description,
          catalogItemId: 'armor:full-plate',
        },
        gm,
      );
      await equipInventoryItem(room, towerShield.id, aliceActor);
      const withTowerShield = await getCampaignCharacter(campaign.id, bard.id);
      assert.equal(withTowerShield?.armor.max, 5);
      assert.equal(withTowerShield?.evasion, 10);

      await equipInventoryItem(room, fullPlate.id, aliceActor);
      const withFullPlate = await getCampaignCharacter(campaign.id, bard.id);
      assert.equal(withFullPlate?.evasion, 7);
      assert.deepEqual(withFullPlate?.damageThresholds, { major: 9, severe: 18 });
      assert.equal(withFullPlate?.armor.max, 6);
      assert.equal(withFullPlate?.armor.current, 6, 'Equipping armor resets to full');
      assert.equal(withFullPlate?.armor.name, 'Full Plate Armor');
      assert.deepEqual(withFullPlate?.equippedItems.armor?.catalogItemId, 'armor:full-plate');
      const fullPlateEffects = deriveEquipmentEffects(
        withFullPlate!.equippedItems,
      );
      assert.equal(fullPlateEffects.traits.agility, -1);

      await unequipInventoryItem(room, fullPlate.id, aliceActor);
      const unarmoredWithTowerShield = await getCampaignCharacter(
        campaign.id,
        bard.id,
      );
      assert.equal(unarmoredWithTowerShield?.evasion, 9);
      assert.deepEqual(unarmoredWithTowerShield?.damageThresholds, {
        major: 1,
        severe: 2,
      });
      assert.equal(unarmoredWithTowerShield?.armor.max, 2);
      assert.equal(unarmoredWithTowerShield?.armor.current, 2);
      assert.equal(unarmoredWithTowerShield?.armor.name, 'No armor equipped');
      await unequipInventoryItem(room, towerShield.id, aliceActor);
      await equipInventoryItem(room, smallDagger.id, aliceActor);
      await equipInventoryItem(room, gambeson.id, aliceActor);
      const restoredBard = await getCampaignCharacter(campaign.id, bard.id);
      assert.equal(restoredBard?.armor.max, 3);
      assert.equal(restoredBard?.armor.current, 3);
      assert.equal(restoredBard?.evasion, 11);
      assert.deepEqual(restoredBard?.damageThresholds, { major: 6, severe: 12 });

      // Equipped items are locked from transfer/delete; editing name syncs sheet.
      await expectInventoryError(
        () => transferInventoryItem(room, rapier.id, { characterId: null }, gm),
        409,
        EQUIPPED_TRANSFER_ERROR,
      );
      await expectInventoryError(
        () => deleteInventoryItem(room, rapier.id, gm),
        409,
        EQUIPPED_DELETE_ERROR,
      );
      await expectInventoryError(
        () => deleteInventoryItem(room, rapier.id, aliceActor),
        409,
        EQUIPPED_DELETE_ERROR,
      );
      const editedGambeson = await updateInventoryItem(
        room,
        gambeson.id,
        { name: 'Old Reliable Gambeson', description: 'Keeps the rain off.' },
        gm,
      );
      assert.equal(editedGambeson.equippedSlot, 'armor');
      await syncEquippedCharacterState(bard.id);
      const renamed = await getCampaignCharacter(campaign.id, bard.id);
      assert.equal(renamed?.armor.name, 'Old Reliable Gambeson');
      assert.equal(renamed?.equippedItems.armor?.name, 'Old Reliable Gambeson');
      assert.equal(renamed?.evasion, 11);
      assert.equal(renamed?.armor.max, 3);

      // Combat restrictions.
      await setCombatActive(room, true);
      const leatherDefaults = inventoryCatalogDefaults('armor:leather')!;
      const leather = await createInventoryItem(
        room,
        {
          characterId: bard.id,
          name: leatherDefaults.name,
          description: leatherDefaults.description,
          catalogItemId: 'armor:leather',
        },
        gm,
      );
      await expectEquipmentError(
        () => equipInventoryItem(room, leather.id, aliceActor),
        409,
        ARMOR_COMBAT_ERROR,
      );
      assert.equal(
        (await getCampaignCharacter(campaign.id, bard.id))?.equippedItems.armor
          ?.itemId,
        gambeson.id,
      );

      await unequipInventoryItem(room, gambeson.id, aliceActor);
      const unarmoredInCombat = await getCampaignCharacter(campaign.id, bard.id);
      assert.equal(unarmoredInCombat?.armor.max, 0);
      assert.equal(unarmoredInCombat?.armor.current, 0);
      await expectEquipmentError(
        () => equipInventoryItem(room, leather.id, aliceActor),
        409,
        ARMOR_COMBAT_ERROR,
      );

      await unequipInventoryItem(room, smallDagger.id, aliceActor);
      await equipInventoryItem(room, longsword.id, aliceActor);
      let combatChar = await getCampaignCharacter(campaign.id, bard.id);
      assert.equal(combatChar?.stress.current, 1, 'Equipping weapon in combat adds 1 Stress');
      assert.equal(combatChar?.equippedItems.primaryWeapon?.itemId, longsword.id);
      assert.equal(combatChar?.equippedItems.secondaryWeapon, null);

      // Re-equipping an already-equipped item is a no-op without Stress.
      await equipInventoryItem(room, longsword.id, aliceActor);
      combatChar = await getCampaignCharacter(campaign.id, bard.id);
      assert.equal(combatChar?.stress.current, 1);

      await unequipInventoryItem(room, longsword.id, aliceActor);
      combatChar = await getCampaignCharacter(campaign.id, bard.id);
      assert.equal(combatChar?.stress.current, 1, 'Unequipping costs no Stress');
      await equipInventoryItem(room, longsword.id, aliceActor);
      combatChar = await getCampaignCharacter(campaign.id, bard.id);
      assert.equal(combatChar?.stress.current, 2);
      await unequipInventoryItem(room, longsword.id, aliceActor);

      await updateCharacterVitals(campaign.id, bard.id, 'stress', 5);
      await equipInventoryItem(room, longsword.id, aliceActor);
      combatChar = await getCampaignCharacter(campaign.id, bard.id);
      assert.equal(combatChar?.stress.current, 6);
      await unequipInventoryItem(room, longsword.id, aliceActor);
      await expectEquipmentError(
        () => equipInventoryItem(room, rapier.id, aliceActor),
        409,
        PANICKING_ERROR,
      );
      combatChar = await getCampaignCharacter(campaign.id, bard.id);
      assert.equal(combatChar?.stress.current, 6);
      assert.equal(combatChar?.equippedItems.primaryWeapon, null);

      await updateCharacterVitals(campaign.id, bard.id, 'stress', 0);
      await equipInventoryItem(room, rapier.id, aliceActor);
      combatChar = await getCampaignCharacter(campaign.id, bard.id);
      assert.equal(combatChar?.stress.current, 1);

      // Unequipping armor is allowed in combat; unequipping weapons is free.
      await equipInventoryItem(room, smallDagger.id, aliceActor);
      combatChar = await getCampaignCharacter(campaign.id, bard.id);
      assert.equal(combatChar?.stress.current, 2);

      await setCombatActive(room, false);
      await equipInventoryItem(room, leather.id, aliceActor);
      combatChar = await getCampaignCharacter(campaign.id, bard.id);
      assert.equal(combatChar?.equippedItems.armor?.catalogItemId, 'armor:leather');
      assert.equal(combatChar?.armor.max, 3);
      assert.equal(combatChar?.armor.current, 3);
      assert.equal(combatChar?.stress.current, 2, 'Out of combat equip costs no Stress');
      await unequipInventoryItem(room, leather.id, aliceActor);
      await equipInventoryItem(room, gambeson.id, aliceActor);

      // GM can equip/unequip any character's items; player cannot cross-equip.
      const bowDefaults = inventoryCatalogDefaults('weapon:shortbow')!;
      const shortbow = await createInventoryItem(
        room,
        {
          characterId: druid.id,
          name: bowDefaults.name,
          description: bowDefaults.description,
          catalogItemId: 'weapon:shortbow',
        },
        gm,
      );
      await expectEquipmentError(
        () => equipInventoryItem(room, shortbow.id, aliceActor),
        403,
      );
      const druidShield = druid.equippedItems.secondaryWeapon;
      assert.ok(druidShield);
      await equipInventoryItem(room, shortbow.id, gm);
      const druidAfterBow = await getCampaignCharacter(campaign.id, druid.id);
      assert.equal(druidAfterBow?.equippedItems.primaryWeapon?.itemId, shortbow.id);
      assert.equal(
        druidAfterBow?.equippedItems.secondaryWeapon,
        null,
        'Secondary weapon is auto-unequipped when a two-handed primary is equipped',
      );
      const druidRowsAfterBow = await inventoryForCharacter(druid.id);
      assert.equal(
        druidRowsAfterBow.find((row) => row.id === druidShield.itemId)
          ?.equippedSlot,
        null,
        'Round Shield inventory highlight is removed',
      );
      assert.equal(
        druidAfterBow?.armor.max,
        3,
        'Auto-unequipped Round Shield no longer contributes Protective',
      );
      await unequipInventoryItem(room, shortbow.id, gm);
      const druidAfterBowRemoved = await getCampaignCharacter(campaign.id, druid.id);
      assert.equal(druidAfterBowRemoved?.equippedItems.primaryWeapon, null);
      assert.equal(druidAfterBowRemoved?.equippedItems.secondaryWeapon, null);
      assert.equal(druidAfterBowRemoved?.armor.max, 3);

      // Editing a character preserves inventory equipment instead of resetting
      // to the new class's suggested equipment.
      const updatedBard = await updateCampaignCharacter(
        campaign.id,
        bard.id,
        buildInput('class:bard', { name: 'Renamed Bard' }),
      );
      assert.ok(updatedBard);
      assert.equal(updatedBard.name, 'Renamed Bard');
      assert.equal(updatedBard.equippedItems.primaryWeapon?.catalogItemId, 'weapon:rapier');
      assert.equal(updatedBard.equippedItems.armor?.catalogItemId, 'armor:gambeson');
      assert.equal(updatedBard.evasion, 11);
      assert.equal(updatedBard.armor.max, 3);

      // After unequip, transfer and delete succeed.
      await unequipInventoryItem(room, rapier.id, aliceActor);
      const movedRapier = await transferInventoryItem(
        room,
        rapier.id,
        { characterId: null },
        gm,
      );
      assert.equal(movedRapier.characterId, null);
      assert.equal(movedRapier.equippedSlot, null);
      const deletedPartySword = await deleteInventoryItem(room, partyItem.id, gm);
      assert.equal(deletedPartySword.id, partyItem.id);

      // Legacy backfill converts equipment strings into equipped inventory items.
      const legacyInput = buildInput('class:druid', {
        name: 'Legacy Druid',
        traits: { ...findClass('class:druid')!.suggestedTraits },
      });
      const legacySheet = deriveCharacterSheet(legacyInput);
      const legacyId = crypto.randomUUID();
      const legacyNow = new Date();
      await db.insert(campaignCharacters).values({
        id: legacyId,
        campaignId: campaign.id,
        name: legacyInput.name,
        pronouns: legacyInput.pronouns,
        ruleset: legacySheet.ruleset,
        classId: legacyInput.classId,
        subclassId: legacyInput.subclassId,
        ancestryId: legacyInput.ancestryId,
        communityId: legacyInput.communityId,
        level: legacyInput.level,
        traits: legacySheet.traits,
        evasion: 1,
        majorThreshold: 1,
        severeThreshold: 1,
        hpCurrent: legacySheet.hp.current,
        hpMax: legacySheet.hp.max,
        stressCurrent: 0,
        stressMax: legacySheet.stress.max,
        hopeCurrent: legacySheet.hope.current,
        hopeMax: legacySheet.hope.max,
        armorCurrent: 3,
        armorMax: 1,
        armorName: 'Old Armor',
        experiences: legacySheet.experiences,
        equipment: { ...legacySheet.equipment },
        domainCardIds: legacySheet.domainCardIds,
        imageUrl: null,
        source: 'gm',
        selectable: true,
        equipmentInitialized: false,
        createdAt: legacyNow,
        updatedAt: legacyNow,
      });
      const unknownLegacyId = crypto.randomUUID();
      await db.insert(campaignCharacters).values({
        id: unknownLegacyId,
        campaignId: campaign.id,
        name: 'Legacy Unknown Gear',
        pronouns: null,
        ruleset: legacySheet.ruleset,
        classId: 'class:bard',
        subclassId: 'subclass:bard:troubadour',
        ancestryId: 'ancestry:human',
        communityId: 'community:highborne',
        level: 1,
        traits: { ...findClass('class:bard')!.suggestedTraits },
        evasion: 1,
        majorThreshold: 1,
        severeThreshold: 1,
        hpCurrent: 5,
        hpMax: 5,
        stressCurrent: 0,
        stressMax: 6,
        hopeCurrent: 2,
        hopeMax: 6,
        armorCurrent: 2,
        armorMax: 1,
        armorName: '',
        experiences: legacySheet.experiences,
        equipment: {
          primaryWeapon: 'Mystery Blade',
          secondaryWeapon: null,
          armor: 'Chainmail Armor',
        },
        domainCardIds: legacySheet.domainCardIds,
        imageUrl: null,
        source: 'gm',
        selectable: true,
        equipmentInitialized: false,
        createdAt: legacyNow,
        updatedAt: legacyNow,
      });
      const initializedCount = await initializePendingCharacterEquipment();
      assert.ok(initializedCount >= 2);
      const initializedAgain = await initializePendingCharacterEquipment();
      assert.equal(initializedAgain, 0, 'Backfill is idempotent');

      const legacy = await getCampaignCharacter(campaign.id, legacyId);
      assert.ok(legacy);
      assert.equal(legacy.equippedItems.primaryWeapon?.catalogItemId, 'weapon:shortstaff');
      assert.equal(legacy.equippedItems.secondaryWeapon?.catalogItemId, 'weapon:round-shield');
      assert.equal(legacy.equippedItems.armor?.catalogItemId, 'armor:leather');
      assert.equal(legacy.armor.max, 4);
      assert.equal(legacy.armor.current, 3, 'Backfill preserves/clamps existing armor marks');
      assert.equal(legacy.armor.name, 'Leather Armor');
      assert.equal(legacy.evasion, 10);
      assert.deepEqual(legacy.damageThresholds, { major: 7, severe: 14 });
      const legacyRows = await inventoryForCharacter(legacyId);
      assert.equal(legacyRows.length, 3);
      assert.ok(legacyRows.every((row) => row.equippedSlot !== null));

      const unknownLegacy = await getCampaignCharacter(campaign.id, unknownLegacyId);
      assert.ok(unknownLegacy);
      assert.equal(unknownLegacy.equippedItems.primaryWeapon, null);
      assert.equal(unknownLegacy.equippedItems.armor?.catalogItemId, 'armor:chainmail');
      assert.equal(unknownLegacy.equipment.primaryWeapon, 'None');
      assert.equal(unknownLegacy.armor.name, 'Chainmail Armor');
      assert.equal(unknownLegacy.evasion, 9);
      assert.deepEqual(unknownLegacy.damageThresholds, { major: 8, severe: 16 });
      const unknownRows = await inventoryForCharacter(unknownLegacyId);
      const manualFallback = unknownRows.find((row) => row.name === 'Mystery Blade');
      assert.ok(manualFallback);
      assert.equal(manualFallback.catalogItemId, null);
      assert.equal(manualFallback.equippedSlot, null);
      const backfillRow = await db
        .select({ equipmentInitialized: campaignCharacters.equipmentInitialized })
        .from(campaignCharacters)
        .where(eq(campaignCharacters.id, legacyId));
      assert.equal(backfillRow[0]?.equipmentInitialized, true);

      // Campaign copy preserves equipped slots and links to copied items.
      const copy = await copyCampaign(campaign.id);
      assert.ok(copy);
      copyId = copy.id;
      const copiedItems = await db
        .select()
        .from(inventoryItems)
        .where(eq(inventoryItems.campaignId, copy.id));
      const sourceItems = await db
        .select()
        .from(inventoryItems)
        .where(eq(inventoryItems.campaignId, campaign.id));
      assert.equal(copiedItems.length, sourceItems.length);
      const sourceEquippedSlots = sourceItems
        .filter((row) => row.equippedSlot !== null)
        .map((row) => `${row.catalogItemId}:${row.equippedSlot}`)
        .sort();
      const copiedEquippedSlots = copiedItems
        .filter((row) => row.equippedSlot !== null)
        .map((row) => `${row.catalogItemId}:${row.equippedSlot}`)
        .sort();
      assert.deepEqual(copiedEquippedSlots, sourceEquippedSlots);
      const copiedCharacters = await db
        .select()
        .from(campaignCharacters)
        .where(eq(campaignCharacters.campaignId, copy.id));
      const copiedBard = copiedCharacters.find((row) => row.name === 'Renamed Bard');
      assert.ok(copiedBard);
      assert.notEqual(copiedBard.id, bard.id);
      const copiedBardItems = copiedItems.filter(
        (row) => row.characterId === copiedBard.id,
      );
      assert.ok(copiedBardItems.some((row) => row.equippedSlot === 'secondary'));
      assert.ok(
        copiedItems.every(
          (row) =>
            row.characterId === null ||
            copiedCharacters.some((character) => character.id === row.characterId),
        ),
      );
      const copiedBardView = await getCampaignCharacter(copy.id, copiedBard.id);
      assert.ok(copiedBardView?.equippedItems.armor);
      assert.equal(copiedBardView.equippedItems.armor.catalogItemId, 'armor:gambeson');
      assert.ok(
        copiedBardItems.some(
          (row) => row.id === copiedBardView.equippedItems.armor?.itemId,
        ),
      );

      // Inventory snapshot carries equipment state for UI.
      const snapshot = await listRoomInventory(room, gm);
      const bardTab = snapshot.characters.find((entry) => entry.id === bard.id);
      assert.ok(bardTab);
      assert.ok(
        bardTab.items.some(
          (item) => item.catalogItemId === 'weapon:small-dagger' && item.equippedSlot === 'secondary',
        ),
      );

      // Unused import checks for audit.
      assert.equal(aliceActor.gm, false);
      assert.equal(bobActor.gm, false);

      await deleteCampaign(copy.id);
      copyId = null;
      const afterCopyDelete = await db
        .select()
        .from(inventoryItems)
        .where(eq(inventoryItems.campaignId, copy.id));
      assert.equal(afterCopyDelete.length, 0);

      console.log('Equipment API check passed.');
      console.log(
        'Combat room state, starter seeding, catalog permissions, two-handed burden handling, dynamic stat/armor/evasion/threshold changes, trait modifiers, combat Stress and Panic restrictions, equipped transfer/delete locks, legacy backfill, and campaign copy equipment links verified.',
      );
    } finally {
      if (copyId) await deleteCampaign(copyId);
      await deleteCampaign(campaign.id);
    }
  } finally {
    if (testPool) await testPool.end();
    await admin.query(`DROP DATABASE IF EXISTS "${databaseName}" WITH (FORCE)`);
    await admin.end();
  }
}

main().catch((error: unknown) => {
  console.error('Equipment API check failed.', error);
  process.exitCode = 1;
});
