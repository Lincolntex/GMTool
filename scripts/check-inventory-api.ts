import 'dotenv/config';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { Client, Pool } from 'pg';
import {
  DAGGERHEART_CATALOG,
  PHASE_ONE_CATALOG,
} from '../src/shared/daggerheart';
import type { CharacterInput } from '../src/shared/daggerheart';
import {
  INVENTORY_DESCRIPTION_MAX,
  INVENTORY_NAME_MAX,
  inventoryCatalogDefaults,
  listInventoryCatalogEntries,
  type InventorySnapshot,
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
    name: 'Inventory Hero',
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
        title: 'Inventory Scene',
        background: { type: 'preset' as const, preset: 'snow' as const },
        grid: null,
        tokens: [],
      },
    ],
  };
}

async function main(): Promise<void> {
  const baseUrl = process.env.DATABASE_URL;
  if (!baseUrl) throw new Error('DATABASE_URL is required.');

  const databaseName = `gmtool_inventory_${crypto.randomBytes(4).toString('hex')}`;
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
    const { campaignCharacters, inventoryItems } = await import(
      '../server/db/schema'
    );
    const { copyCampaign, createCampaign, deleteCampaign } = await import(
      '../server/campaigns'
    );
    const { addParticipant, createRoom, setParticipantCharacter } =
      await import('../server/rooms');
    const { createCampaignCharacter, deleteCampaignCharacter } = await import(
      '../server/characters'
    );
    const {
      InventoryServiceError,
      createInventoryItem,
      deleteInventoryItem,
      listRoomInventory,
      transferInventoryItem,
      updateInventoryCharacterGold,
      updateInventoryItem,
    } = await import('../server/inventory');

    const expectInventoryError = async (
      action: () => Promise<unknown>,
      status: number,
    ): Promise<void> => {
      await assert.rejects(action, (error: unknown) => {
        assert.ok(
          error instanceof InventoryServiceError,
          'Expected InventoryServiceError.',
        );
        assert.equal(error.status, status);
        return true;
      });
    };

    const gm = { gm: true, characterId: null };

    // Catalog defaults cover Core and Hope & Fear weapons and armor.
    const entries = listInventoryCatalogEntries();
    assert.equal(
      entries.length,
      DAGGERHEART_CATALOG.weapons.length + DAGGERHEART_CATALOG.armor.length,
    );
    assert.equal(
      entries.length,
      372,
      'The SRD 2.0 catalog has 303 weapons and 69 armor entries across tiers 1-4.',
    );
    assert.ok(entries.every((entry) => entry.tier >= 1 && entry.tier <= 4));
    assert.ok(entries.some((entry) => entry.kind === 'weapon'));
    assert.ok(entries.some((entry) => entry.kind === 'armor'));
    assert.ok(entries.some((entry) => entry.ruleset === 'core'));
    assert.ok(entries.some((entry) => entry.ruleset === 'hope-and-fear'));
    assert.equal(
      entries.filter((entry) => entry.kind === 'armor').length,
      DAGGERHEART_CATALOG.armor.length,
    );

    const swordDefaults = inventoryCatalogDefaults('weapon:longsword');
    assert.ok(swordDefaults);
    assert.equal(swordDefaults.name, 'Longsword');
    assert.match(swordDefaults.description, /Trait:/);
    assert.match(swordDefaults.description, /Damage:/);
    const armorDefaults = inventoryCatalogDefaults('armor:full-plate');
    assert.ok(armorDefaults);
    assert.match(armorDefaults.description, /Armor Score:/);
    assert.match(armorDefaults.description, /Evasion:/);
    assert.equal(inventoryCatalogDefaults('weapon:missing'), null);

    const campaign = await createCampaign(
      campaignInput(`Inventory Check ${Date.now()}`),
    );
    let copyId: string | null = null;

    try {
      const room = await createRoom({
        title: 'Inventory Check',
        campaignId: campaign.id,
        scenes: campaign.scenes.map((scene) => ({
          title: scene.title,
          background: scene.background,
          grid: scene.grid,
          tokens: scene.tokens,
        })),
      });
      const alice = await addParticipant(room, 'Alice', '#112233', 'circle');
      const bob = await addParticipant(room, 'Bob', '#445566', 'square');

      const char1 = await createCampaignCharacter(
        campaign.id,
        buildInput('class:bard', { name: 'Bard One' }),
        'player',
      );
      const char2 = await createCampaignCharacter(
        campaign.id,
        buildInput('class:guardian', { name: 'Guardian Two' }),
        'player',
      );
      const char3 = await createCampaignCharacter(
        campaign.id,
        buildInput('class:ranger', { name: 'Hidden Three' }),
        'gm',
        false,
      );

      await setParticipantCharacter(room, alice.participant.id, char1.id);

      const aliceActor = { gm: false, characterId: char1.id };
      const bobActor = { gm: false, characterId: null };

      // Initial snapshots: GM sees every campaign character, players see only
      // their own selected character.
      const gmInitial = await listRoomInventory(room, gm);
      assert.equal(gmInitial.isGm, true);
      assert.equal(gmInitial.selfCharacterId, null);
      assert.deepEqual(
        gmInitial.characters.map((character) => character.id),
        [char1.id, char2.id, char3.id],
      );
      assert.equal(
        gmInitial.characters.find((character) => character.id === char1.id)
          ?.assignedTo?.participantId,
        alice.participant.id,
      );
      assert.equal(
        gmInitial.characters.find((character) => character.id === char2.id)
          ?.assignedTo,
        null,
      );

      const aliceInitial = await listRoomInventory(room, aliceActor);
      assert.equal(aliceInitial.isGm, false);
      assert.equal(aliceInitial.selfCharacterId, char1.id);
      assert.deepEqual(
        aliceInitial.characters.map((character) => character.id),
        [char1.id],
      );
      assert.deepEqual(aliceInitial.party, []);
      assert.deepEqual(gmInitial.characters[0]?.gold, {
        handfuls: 0,
        bags: 0,
        chests: 0,
      });
      assert.deepEqual(aliceInitial.characters[0]?.gold, {
        handfuls: 0,
        bags: 0,
        chests: 0,
      });

      // Per-character gold tracker: owner and GM can update, other players
      // and out-of-range values are rejected, and snapshots stay in sync.
      const aliceGold = await updateInventoryCharacterGold(
        room,
        char1.id,
        'handfuls',
        4,
        aliceActor,
      );
      assert.deepEqual(aliceGold, { handfuls: 4, bags: 0, chests: 0 });
      const gmGold = await updateInventoryCharacterGold(
        room,
        char1.id,
        'bags',
        2,
        gm,
      );
      assert.deepEqual(gmGold, { handfuls: 4, bags: 2, chests: 0 });
      const gmGoldChests = await updateInventoryCharacterGold(
        room,
        char1.id,
        'chests',
        9,
        gm,
      );
      assert.deepEqual(gmGoldChests, { handfuls: 4, bags: 2, chests: 9 });
      await expectInventoryError(
        () =>
          updateInventoryCharacterGold(
            room,
            char2.id,
            'handfuls',
            1,
            aliceActor,
          ),
        403,
      );
      await expectInventoryError(
        () =>
          updateInventoryCharacterGold(
            room,
            char1.id,
            'coins',
            1,
            aliceActor,
          ),
        422,
      );
      await expectInventoryError(
        () =>
          updateInventoryCharacterGold(
            room,
            char1.id,
            'bags',
            10,
            aliceActor,
          ),
        422,
      );
      await expectInventoryError(
        () =>
          updateInventoryCharacterGold(
            room,
            char1.id,
            'bags',
            1.5,
            gm,
          ),
        422,
      );
      const goldSnapshot = await listRoomInventory(room, aliceActor);
      assert.deepEqual(goldSnapshot.characters[0]?.gold, {
        handfuls: 4,
        bags: 2,
        chests: 9,
      });
      await updateInventoryCharacterGold(
        room,
        char1.id,
        'handfuls',
        0,
        aliceActor,
      );

      // GM creates Party items; lists sort alphabetically.
      const zephyr = await createInventoryItem(
        room,
        { characterId: null, name: 'Zephyr Charm', description: 'A windy trinket.' },
        gm,
      );
      assert.equal(zephyr.characterId, null);
      assert.equal(zephyr.catalogItemId, null);
      const apple = await createInventoryItem(
        room,
        { characterId: null, name: 'apple', description: 'A crisp fruit.' },
        gm,
      );
      const banana = await createInventoryItem(
        room,
        { characterId: null, name: 'Banana', description: 'A yellow fruit.' },
        gm,
      );

      const gmWithParty = await listRoomInventory(room, gm);
      assert.deepEqual(
        gmWithParty.party.map((item) => item.name),
        ['apple', 'Banana', 'Zephyr Charm'],
      );

      // Manual creation requires name and description.
      await expectInventoryError(
        () =>
          createInventoryItem(
            room,
            { characterId: null, name: '  ', description: 'Missing name.' },
            gm,
          ),
        422,
      );
      await expectInventoryError(
        () =>
          createInventoryItem(
            room,
            { characterId: null, name: 'Missing description', description: '' },
            gm,
          ),
        422,
      );
      await expectInventoryError(
        () =>
          createInventoryItem(
            room,
            {
              characterId: null,
              name: 'Too long',
              description: 'x'.repeat(INVENTORY_DESCRIPTION_MAX + 1),
            },
            gm,
          ),
        422,
      );
      await expectInventoryError(
        () =>
          createInventoryItem(
            room,
            {
              characterId: null,
              name: 'x'.repeat(INVENTORY_NAME_MAX + 1),
              description: 'Description.',
            },
            gm,
          ),
        422,
      );
      await expectInventoryError(
        () =>
          createInventoryItem(
            room,
            {
              characterId: null,
              name: 'Bogus',
              description: 'Description.',
              catalogItemId: 'weapon:not-real',
            },
            gm,
          ),
        422,
      );

      // Players cannot create items, even directly in their own character tab.
      await expectInventoryError(
        () =>
          createInventoryItem(
            room,
            {
              characterId: char1.id,
              name: 'Player Item',
              description: 'Players cannot create items.',
            },
            aliceActor,
          ),
        403,
      );

      // GM can add catalog items to Party or directly into character tabs.
      assert.ok(swordDefaults);
      const sword = await createInventoryItem(
        room,
        {
          characterId: null,
          name: swordDefaults.name,
          description: swordDefaults.description,
          catalogItemId: 'weapon:longsword',
        },
        gm,
      );
      assert.equal(sword.catalogItemId, 'weapon:longsword');
      assert.equal(sword.description, swordDefaults.description);

      const hiddenItem = await createInventoryItem(
        room,
        {
          characterId: char3.id,
          name: 'Hidden Item',
          description: 'Lives in a non-selectable character inventory.',
        },
        gm,
      );
      assert.equal(hiddenItem.characterId, char3.id);
      const gmWithHidden = await listRoomInventory(room, gm);
      assert.ok(
        gmWithHidden.characters
          .find((character) => character.id === char3.id)
          ?.items.some((item) => item.id === hiddenItem.id),
      );

      // GM edits affect only that item instance; catalog defaults stay intact.
      const editedSword = await updateInventoryItem(
        room,
        sword.id,
        {
          name: 'Ancient Longsword',
          description: 'A custom description.',
        },
        gm,
      );
      assert.equal(editedSword.name, 'Ancient Longsword');
      assert.equal(editedSword.description, 'A custom description.');
      assert.equal(editedSword.catalogItemId, 'weapon:longsword');
      assert.deepEqual(inventoryCatalogDefaults('weapon:longsword'), swordDefaults);

      const freshSword = await createInventoryItem(
        room,
        {
          characterId: null,
          name: swordDefaults.name,
          description: swordDefaults.description,
          catalogItemId: 'weapon:longsword',
        },
        gm,
      );
      assert.equal(freshSword.name, 'Longsword');
      assert.equal(freshSword.description, swordDefaults.description);
      const originalAfterFresh = (
        await listRoomInventory(room, gm)
      ).party.find((item) => item.id === sword.id);
      assert.equal(originalAfterFresh?.name, 'Ancient Longsword');

      await expectInventoryError(
        () =>
          updateInventoryItem(
            room,
            sword.id,
            { name: 'Nope', description: 'No permission.' },
            aliceActor,
          ),
        403,
      );
      await expectInventoryError(
        () =>
          updateInventoryItem(
            room,
            sword.id,
            { name: '', description: 'Name is required.' },
            gm,
          ),
        422,
      );

      // Player transfer rules: only between Party and their own selected
      // character.
      const movedToChar1 = await transferInventoryItem(
        room,
        apple.id,
        { characterId: char1.id },
        aliceActor,
      );
      assert.equal(movedToChar1.characterId, char1.id);
      await expectInventoryError(
        () =>
          transferInventoryItem(
            room,
            apple.id,
            { characterId: char1.id },
            aliceActor,
          ),
        409,
      );
      const movedBackToParty = await transferInventoryItem(
        room,
        apple.id,
        { characterId: null },
        aliceActor,
      );
      assert.equal(movedBackToParty.characterId, null);
      await expectInventoryError(
        () =>
          transferInventoryItem(
            room,
            apple.id,
            { characterId: null },
            aliceActor,
          ),
        409,
      );
      await expectInventoryError(
        () =>
          transferInventoryItem(
            room,
            apple.id,
            { characterId: char2.id },
            aliceActor,
          ),
        403,
      );
      await expectInventoryError(
        () =>
          transferInventoryItem(
            room,
            apple.id,
            { characterId: char2.id },
            bobActor,
          ),
        403,
      );

      // GM can move between Party and any character, but character-to-character
      // goes through Party.
      const toChar2 = await transferInventoryItem(
        room,
        apple.id,
        { characterId: char2.id },
        gm,
      );
      assert.equal(toChar2.characterId, char2.id);
      await expectInventoryError(
        () =>
          transferInventoryItem(
            room,
            apple.id,
            { characterId: char1.id },
            gm,
          ),
        409,
      );
      await expectInventoryError(
        () =>
          transferInventoryItem(
            room,
            apple.id,
            { characterId: char2.id },
            gm,
          ),
        409,
      );
      const backFromChar2 = await transferInventoryItem(
        room,
        apple.id,
        { characterId: null },
        gm,
      );
      assert.equal(backFromChar2.characterId, null);

      // Transfers are atomic: only one of two concurrent moves succeeds.
      const concurrentItem = await createInventoryItem(
        room,
        {
          characterId: null,
          name: 'Contested Item',
          description: 'Two transfers race for this item.',
        },
        gm,
      );
      const race = await Promise.allSettled([
        transferInventoryItem(
          room,
          concurrentItem.id,
          { characterId: char1.id },
          gm,
        ),
        transferInventoryItem(
          room,
          concurrentItem.id,
          { characterId: char2.id },
          gm,
        ),
      ]);
      const fulfilled = race.filter((result) => result.status === 'fulfilled');
      const rejected = race.filter((result) => result.status === 'rejected');
      assert.equal(fulfilled.length, 1, 'Exactly one concurrent transfer wins.');
      assert.equal(rejected.length, 1, 'The losing concurrent transfer errors.');
      const rejectedReason = (
        rejected[0] as PromiseRejectedResult
      ).reason as unknown;
      assert.ok(rejectedReason instanceof InventoryServiceError);
      assert.ok([403, 409].includes(rejectedReason.status));
      const afterRace = await listRoomInventory(room, gm);
      const racedItem = [
        ...afterRace.party,
        ...afterRace.characters.flatMap((character) => character.items),
      ].find((item) => item.id === concurrentItem.id);
      assert.ok(racedItem);
      const winner = fulfilled[0] as PromiseFulfilledResult<{
        characterId: string | null;
      }>;
      assert.equal(racedItem.characterId, winner.value.characterId);

      // Delete permissions: players only from their own character inventory.
      await expectInventoryError(
        () => deleteInventoryItem(room, banana.id, aliceActor),
        403,
      );
      const aliceOwnItem = await createInventoryItem(
        room,
        {
          characterId: char1.id,
          name: 'Alice Own Item',
          description: 'Added by the GM for Alice.',
        },
        gm,
      );
      await expectInventoryError(
        () => deleteInventoryItem(room, aliceOwnItem.id, bobActor),
        403,
      );
      const deletedOwn = await deleteInventoryItem(
        room,
        aliceOwnItem.id,
        aliceActor,
      );
      assert.equal(deletedOwn.id, aliceOwnItem.id);
      await expectInventoryError(
        () => deleteInventoryItem(room, aliceOwnItem.id, aliceActor),
        404,
      );
      const deletedParty = await deleteInventoryItem(room, banana.id, gm);
      assert.equal(deletedParty.id, banana.id);

      // Moving/deleting an item that vanished reports an error for refresh.
      const vanished = await createInventoryItem(
        room,
        { characterId: null, name: 'Vanished', description: 'Temporary.' },
        gm,
      );
      await deleteInventoryItem(room, vanished.id, gm);
      await expectInventoryError(
        () =>
          transferInventoryItem(
            room,
            vanished.id,
            { characterId: char1.id },
            aliceActor,
          ),
        404,
      );

      // Character-bound inventory: switching selection changes what the player
      // sees and can manage.
      const char1Item = await createInventoryItem(
        room,
        {
          characterId: char1.id,
          name: 'Char One Relic',
          description: 'Bound to Bard One.',
        },
        gm,
      );
      const char2Item = await createInventoryItem(
        room,
        {
          characterId: char2.id,
          name: 'Char Two Relic',
          description: 'Bound to Guardian Two.',
        },
        gm,
      );
      await setParticipantCharacter(room, alice.participant.id, char2.id);
      const switchedActor = { gm: false, characterId: char2.id };
      const aliceSwitched = await listRoomInventory(room, switchedActor);
      assert.equal(aliceSwitched.selfCharacterId, char2.id);
      assert.deepEqual(
        aliceSwitched.characters.map((character) => character.id),
        [char2.id],
      );
      assert.ok(
        aliceSwitched.characters[0]?.items.some(
          (item) => item.id === char2Item.id,
        ),
      );
      assert.ok(
        !aliceSwitched.party.some((item) => item.id === char1Item.id),
      );
      await expectInventoryError(
        () =>
          transferInventoryItem(
            room,
            char1Item.id,
            { characterId: null },
            switchedActor,
          ),
        403,
      );
      await expectInventoryError(
        () => deleteInventoryItem(room, char1Item.id, switchedActor),
        403,
      );

      // GM snapshot reflects assignment changes and includes hidden characters.
      await setParticipantCharacter(room, bob.participant.id, char1.id);
      const gmAssigned = await listRoomInventory(room, gm);
      assert.equal(
        gmAssigned.characters.find((character) => character.id === char1.id)
          ?.assignedTo?.participantId,
        bob.participant.id,
      );
      assert.equal(
        gmAssigned.characters.find((character) => character.id === char2.id)
          ?.assignedTo?.participantId,
        alice.participant.id,
      );
      assert.ok(
        gmAssigned.characters.some((character) => character.id === char3.id),
      );

      // Campaign copy duplicates Party and character inventories with the new
      // character ids; deleting a campaign cascades its inventory.
      const sourceSnapshot: InventorySnapshot = await listRoomInventory(room, gm);
      const copy = await copyCampaign(campaign.id);
      assert.ok(copy);
      copyId = copy.id;
      const copiedRows = await db
        .select()
        .from(inventoryItems)
        .where(eq(inventoryItems.campaignId, copy.id));
      const sourceCount = (
        await db
          .select()
          .from(inventoryItems)
          .where(eq(inventoryItems.campaignId, campaign.id))
      ).length;
      assert.equal(copiedRows.length, sourceCount);
      assert.ok(
        copiedRows.some((row) => row.characterId === null),
        'Party inventory is copied.',
      );
      const copiedCharacters = await db
        .select()
        .from(campaignCharacters)
        .where(eq(campaignCharacters.campaignId, copy.id));
      const copiedCharIds = new Set(copiedCharacters.map((row) => row.id));
      const copiedSourceCharacter = copiedCharacters.find(
        (row) => row.name === 'Bard One',
      );
      assert.equal(copiedSourceCharacter?.goldHandfuls, 0);
      assert.equal(copiedSourceCharacter?.goldBags, 2);
      assert.equal(copiedSourceCharacter?.goldChests, 9);
      const copiedCharRows = copiedRows.filter(
        (row) => row.characterId !== null,
      );
      assert.ok(copiedCharRows.length > 0, 'Character inventory is copied.');
      assert.ok(
        copiedCharRows.every(
          (row) => row.characterId && copiedCharIds.has(row.characterId),
        ),
      );
      assert.ok(
        !copiedRows.some((row) =>
          [char1.id, char2.id, char3.id].includes(row.characterId ?? ''),
        ),
        'Copied inventory never references the source characters.',
      );
      const copiedSword = copiedRows.find(
        (row) => row.name === 'Ancient Longsword',
      );
      assert.ok(copiedSword, 'Edited item copies its current values.');
      assert.equal(copiedSword.description, 'A custom description.');
      assert.notEqual(copiedSword.id, sword.id);
      assert.equal(
        sourceSnapshot.party.length +
          sourceSnapshot.characters.reduce(
            (total, character) => total + character.items.length,
            0,
          ),
        sourceCount,
      );

      // Deleting a character cascades its inventory rows.
      const tempCharacter = await createCampaignCharacter(
        campaign.id,
        buildInput('class:witch', { name: 'Delete Me' }),
        'gm',
      );
      const tempItem = await createInventoryItem(
        room,
        {
          characterId: tempCharacter.id,
          name: 'Temp Item',
          description: 'Deleted with its character.',
        },
        gm,
      );
      const deletedCharacter = await deleteCampaignCharacter(
        campaign.id,
        tempCharacter.id,
      );
      assert.ok(deletedCharacter);
      const tempRows = await db
        .select()
        .from(inventoryItems)
        .where(eq(inventoryItems.id, tempItem.id));
      assert.equal(tempRows.length, 0);

      assert.equal(zephyr.name, 'Zephyr Charm');

      await deleteCampaign(copy.id);
      copyId = null;
      const afterCopyDelete = await db
        .select()
        .from(inventoryItems)
        .where(eq(inventoryItems.campaignId, copy.id));
      assert.equal(afterCopyDelete.length, 0);

      console.log('Inventory API check passed.');
      console.log(
        'Catalog defaults, alphabetical ordering, per-character gold tracker permissions and limits, GM-only create/edit, instance-level edits, transfer/delete permissions, character-bound selection switching, atomic concurrent transfers, campaign copy, and cascades verified.',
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
  console.error('Inventory API check failed.', error);
  process.exitCode = 1;
});
