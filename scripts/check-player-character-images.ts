import 'dotenv/config';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { Client, Pool } from 'pg';
import {
  DAGGERHEART_CATALOG,
  PHASE_ONE_CATALOG,
  CharacterValidationError,
} from '../src/shared/daggerheart';
import type { CharacterInput } from '../src/shared/daggerheart';
import { playerCharacterBody } from '../server/playerCharacterBody';
import { CHARACTER_IMAGE_MAX_BYTES } from '../server/uploads';

const IMAGE_URL =
  '/uploads/22222222-2222-4222-8222-222222222222.png';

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
    name: 'Image Hero',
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
        title: 'Image Scene',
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

  assert.equal(CHARACTER_IMAGE_MAX_BYTES, 5 * 1024 * 1024);

  const databaseName = `gmtool_phase6_${crypto.randomBytes(4).toString('hex')}`;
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
      createRoom,
      refreshCharacterInRoom,
      setParticipantCharacter,
    } = await import('../server/rooms');
    const {
      CharacterServiceError,
      createCampaignCharacter,
      getCampaignCharacter,
      publicCharacterSummary,
      setCampaignCharacterImage,
      updateCampaignCharacter,
    } = await import('../server/characters');

    const campaign = await createCampaign(
      campaignInput(`Phase 6 Images ${Date.now()}`),
    );

    try {
      const room = await createRoom({
        title: 'Image Check',
        campaignId: campaign.id,
        scenes: campaign.scenes.map((scene) => ({
          title: scene.title,
          background: scene.background,
          grid: scene.grid,
          tokens: scene.tokens,
        })),
      });
      const player = await addParticipant(room, 'Player', '#112233', 'circle');

      const created = await createCampaignCharacter(
        campaign.id,
        buildInput('class:bard', { name: 'Image Hero' }),
        'player',
      );
      assert.equal(created.imageUrl, null);
      assert.equal(created.selectable, true);

      await setParticipantCharacter(room, player.participant.id, created.id);

      // The helper strips privileged fields and keeps a supplied image.
      const bodyWithImage = playerCharacterBody(
        {
          ...buildInput('class:bard', { imageUrl: IMAGE_URL }),
          source: 'gm',
          selectable: false,
        },
        created.imageUrl,
      );
      assert.equal(bodyWithImage.imageUrl, IMAGE_URL);
      assert.equal('source' in bodyWithImage, false);
      assert.equal('selectable' in bodyWithImage, false);

      const withImage = await updateCampaignCharacter(
        campaign.id,
        created.id,
        bodyWithImage,
      );
      assert.ok(withImage);
      assert.equal(withImage.imageUrl, IMAGE_URL);

      await refreshCharacterInRoom(room, publicCharacterSummary(withImage));
      assert.equal(
        room.participants.get(player.participant.id)?.character?.imageUrl,
        IMAGE_URL,
      );

      // Omitting imageUrl preserves the existing image.
      const { imageUrl: _omitted, ...renamedInput } = buildInput('class:bard', {
        name: 'Image Hero II',
      });
      const renamed = playerCharacterBody(renamedInput, withImage.imageUrl);
      assert.equal(renamed.imageUrl, IMAGE_URL);
      const kept = await updateCampaignCharacter(
        campaign.id,
        created.id,
        renamed,
      );
      assert.ok(kept);
      assert.equal(kept.name, 'Image Hero II');
      assert.equal(kept.imageUrl, IMAGE_URL);

      // Removing the image clears it.
      const removedBody = playerCharacterBody(
        buildInput('class:bard', { name: 'Image Hero II', imageUrl: null }),
        kept.imageUrl,
      );
      const removed = await updateCampaignCharacter(
        campaign.id,
        created.id,
        removedBody,
      );
      assert.ok(removed);
      assert.equal(removed.imageUrl, null);

      // A player cannot point the character at an arbitrary remote URL.
      await assert.rejects(
        () =>
          updateCampaignCharacter(
            campaign.id,
            created.id,
            playerCharacterBody(
              buildInput('class:bard', {
                imageUrl: 'https://example.com/hero.png',
              }),
              null,
            ),
          ),
        CharacterValidationError,
      );

      // An upload path is accepted on create.
      const createdWithImage = await createCampaignCharacter(
        campaign.id,
        buildInput('class:guardian', {
          name: 'Uploaded Guardian',
          imageUrl: IMAGE_URL,
        }),
        'player',
      );
      assert.equal(createdWithImage.imageUrl, IMAGE_URL);

      const fetched = await getCampaignCharacter(campaign.id, created.id);
      assert.equal(fetched?.imageUrl, null);

      // Image-only updates are the only writes a player keeps after creation.
      const imageOnly = await setCampaignCharacterImage(
        campaign.id,
        created.id,
        IMAGE_URL,
      );
      assert.ok(imageOnly);
      assert.equal(imageOnly.imageUrl, IMAGE_URL);
      assert.equal(imageOnly.name, 'Image Hero II');

      await assert.rejects(
        () =>
          setCampaignCharacterImage(
            campaign.id,
            created.id,
            'https://example.com/hero.png',
          ),
        CharacterServiceError,
      );

      const cleared = await setCampaignCharacterImage(
        campaign.id,
        created.id,
        null,
      );
      assert.ok(cleared);
      assert.equal(cleared.imageUrl, null);
    } finally {
      await deleteCampaign(campaign.id);
    }

    console.log('Player character image check passed.');
    console.log(
      'Image upload path, create, update, preserve, remove, remote URL rejection, room refresh, and the 5 MB limit constant verified.',
    );
  } finally {
    if (testPool) await testPool.end();
    await admin.query(`DROP DATABASE IF EXISTS "${databaseName}" WITH (FORCE)`);
    await admin.end();
  }
}

main().catch((error: unknown) => {
  console.error('Player character image check failed.', error);
  process.exitCode = 1;
});
