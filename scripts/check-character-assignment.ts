import 'dotenv/config';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import path from 'node:path';
import { Client, Pool } from 'pg';
import {
  DAGGERHEART_CATALOG,
  PHASE_ONE_CATALOG,
} from '../src/shared/daggerheart';
import type { CharacterInput } from '../src/shared/daggerheart';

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
    name: 'Assignment Hero',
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
        title: 'Scene One',
        background: { type: 'preset' as const, preset: 'snow' as const },
        grid: null,
        tokens: [],
      },
      {
        title: 'Scene Two',
        background: { type: 'preset' as const, preset: 'grass' as const },
        grid: null,
        tokens: [],
      },
    ],
  };
}

async function main(): Promise<void> {
  const baseUrl = process.env.DATABASE_URL;
  if (!baseUrl) throw new Error('DATABASE_URL is required.');

  const databaseName = `gmtool_phase4_${crypto.randomBytes(4).toString('hex')}`;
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
    const { pool } = await import('../server/db/client');
    testPool = pool;

    await runMigrations();

    const { createCampaign, deleteCampaign } = await import(
      '../server/campaigns'
    );
    const {
      addParticipant,
      clearParticipantCharacter,
      createRoom,
      getActiveRoom,
      hydrateActiveRoom,
      publicParticipants,
      removeParticipant,
      setParticipantCharacter,
      setRoomScene,
    } = await import('../server/rooms');
    const {
      createCampaignCharacter,
      updateCampaignCharacter,
      CharacterServiceError,
    } = await import('../server/characters');
    const { getRoomCharacter, listRoomCharacters } = await import(
      '../server/roomCharacters'
    );

    const campaign = await createCampaign(
      campaignInput(`Phase 4 Assignment ${Date.now()}`),
    );

    try {
      let room = await createRoom({
        title: 'Assignment Check',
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

      const initial = await listRoomCharacters(room, false);
      assert.equal(initial.length, 2);
      assert.ok(initial.every((character) => character.assignedTo === null));

      const first = await setParticipantCharacter(
        room,
        alice.participant.id,
        char1.id,
      );
      assert.equal(first.participant.character?.id, char1.id);
      assert.equal(first.character.name, char1.name);

      for (const scene of room.scenes) {
        for (const token of scene.tokens.filter(
          (entry) => entry.ownerId === alice.participant.id,
        )) {
          assert.equal(token.label, char1.name);
        }
      }

      const firstTokens = await testPool.query<{ label: string }>(
        'select label from room_tokens where owner_participant_id = $1',
        [alice.participant.id],
      );
      assert.ok(firstTokens.rows.length > 0);
      assert.ok(firstTokens.rows.every((row) => row.label === char1.name));

      await setRoomScene(room, 1);
      const secondSceneTokens = room.scenes[1]?.tokens.filter(
        (entry) => entry.ownerId === alice.participant.id,
      );
      assert.ok(secondSceneTokens && secondSceneTokens.length > 0);
      assert.ok(secondSceneTokens.every((token) => token.label === char1.name));
      await setRoomScene(room, 0);

      await assert.rejects(
        () => setParticipantCharacter(room, bob.participant.id, char1.id),
        (error: unknown) =>
          error instanceof CharacterServiceError &&
          error.status === 409 &&
          error.message.includes('already selected'),
      );

      const switched = await setParticipantCharacter(
        room,
        alice.participant.id,
        char2.id,
      );
      assert.equal(switched.participant.character?.id, char2.id);

      const bobAssigned = await setParticipantCharacter(
        room,
        bob.participant.id,
        char1.id,
      );
      assert.equal(bobAssigned.participant.character?.id, char1.id);

      for (const scene of room.scenes) {
        for (const token of scene.tokens) {
          if (token.ownerId === alice.participant.id) {
            assert.equal(token.label, char2.name);
          }
          if (token.ownerId === bob.participant.id) {
            assert.equal(token.label, char1.name);
          }
        }
      }

      await hydrateActiveRoom();
      const hydrated = getActiveRoom();
      assert.ok(hydrated);
      assert.equal(hydrated.id, room.id);
      room = hydrated;
      assert.equal(
        room.participants.get(alice.participant.id)?.character?.id,
        char2.id,
      );
      assert.equal(
        room.participants.get(bob.participant.id)?.character?.id,
        char1.id,
      );

      const assignedList = await listRoomCharacters(room, false);
      const assignedById = new Map(
        assignedList.map((character) => [character.id, character]),
      );
      assert.equal(
        assignedById.get(char1.id)?.assignedTo?.participantId,
        bob.participant.id,
      );
      assert.equal(
        assignedById.get(char2.id)?.assignedTo?.participantId,
        alice.participant.id,
      );

      await updateCampaignCharacter(
        campaign.id,
        char2.id,
        buildInput('class:guardian', { name: char2.name }),
        { selectable: false },
      );

      const playerList = await listRoomCharacters(room, false);
      assert.ok(!playerList.some((character) => character.id === char2.id));
      const gmList = await listRoomCharacters(room, true);
      assert.ok(gmList.some((character) => character.id === char2.id));
      assert.equal((await getRoomCharacter(room, char2.id))?.id, char2.id);

      await assert.rejects(
        () => setParticipantCharacter(room, bob.participant.id, char2.id),
        (error: unknown) =>
          error instanceof CharacterServiceError &&
          error.status === 409 &&
          error.message.includes('not selectable'),
      );

      const cleared = await clearParticipantCharacter(
        room,
        alice.participant.id,
      );
      assert.equal(cleared.character, null);
      for (const scene of room.scenes) {
        for (const token of scene.tokens) {
          if (token.ownerId === alice.participant.id) {
            assert.equal(token.label, alice.participant.name);
          }
        }
      }

      const publicAlice = publicParticipants(room).find(
        (participant) => participant.id === alice.participant.id,
      );
      assert.ok(publicAlice);
      assert.equal(publicAlice.character, null);

      await removeParticipant(room, bob.participant.id);
      assert.equal(room.participants.has(bob.participant.id), false);
      const afterKick = await listRoomCharacters(room, true);
      assert.equal(
        afterKick.find((character) => character.id === char1.id)?.assignedTo,
        null,
      );

      const otherCampaign = await createCampaign(
        campaignInput(`Phase 4 Other ${Date.now()}`),
      );
      try {
        const otherCharacter = await createCampaignCharacter(
          otherCampaign.id,
          buildInput('class:bard', { name: 'Other Bard' }),
          'gm',
        );
        assert.equal(await getRoomCharacter(room, otherCharacter.id), null);
      } finally {
        await deleteCampaign(otherCampaign.id);
      }
    } finally {
      await deleteCampaign(campaign.id);
    }

    console.log('Character assignment check passed.');
    console.log(
      'Selection, exclusivity, switching, reload hydration, scene token labels, non-selectable filtering, clearing, kick cleanup, and cross-campaign isolation verified.',
    );
  } finally {
    if (testPool) await testPool.end();
    await admin.query(`DROP DATABASE IF EXISTS "${databaseName}" WITH (FORCE)`);
    await admin.end();
  }
}

main().catch((error: unknown) => {
  console.error('Character assignment check failed.', error);
  process.exitCode = 1;
});
