import 'dotenv/config';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { Client, Pool } from 'pg';
import { DAGGERHEART_ADVERSARIES } from '../src/shared/adversaries/data';
import {
  filterAdversaries,
  findAdversaryById,
} from '../src/shared/adversaries/helpers';
import { GM_TOKEN_COLORS, gmTokenShape } from '../src/shared/shapes';

function checkCatalogData(): void {
  assert.equal(
    DAGGERHEART_ADVERSARIES.length,
    264,
    'Expected all 264 SRD 2.0 adversaries.',
  );
  const ids = new Set<string>();
  for (const adversary of DAGGERHEART_ADVERSARIES) {
    assert.ok(adversary.id.startsWith('adversary:'));
    assert.ok(!ids.has(adversary.id), `Duplicate id ${adversary.id}`);
    ids.add(adversary.id);
    assert.ok(adversary.name.length > 0);
    assert.ok(adversary.intro.length > 0);
    assert.ok(adversary.motives.length > 0);
    assert.ok([1, 2, 3, 4].includes(adversary.tier));
    assert.ok(adversary.type.length > 0);
    assert.ok(Number.isInteger(adversary.difficulty));
    assert.ok(Number.isInteger(adversary.hp) && adversary.hp >= 1);
    assert.ok(
      adversary.stress === null ||
        (Number.isInteger(adversary.stress) && adversary.stress >= 1),
    );
    assert.match(adversary.attackModifier, /^[+-]?\d+(?:d\d+)?$/);
    assert.ok(adversary.attack.name.length > 0);
    assert.ok(adversary.attack.range.length > 0);
    assert.ok(adversary.attack.damage.length > 0);
    if (adversary.thresholds) {
      assert.ok(adversary.thresholds.major < adversary.thresholds.severe);
    }
    assert.ok(adversary.features.length > 0);
    for (const feature of adversary.features) {
      assert.ok(['Passive', 'Action', 'Reaction'].includes(feature.kind));
      assert.ok(feature.name.length > 0);
    }
  }

  const acid = findAdversaryById(DAGGERHEART_ADVERSARIES, 'adversary:acid-burrower');
  assert.ok(acid);
  assert.equal(acid.tier, 1);
  assert.equal(acid.type, 'Solo');
  assert.equal(acid.difficulty, 14);
  assert.deepEqual(acid.thresholds, { major: 8, severe: 15 });
  assert.equal(acid.hp, 8);
  assert.equal(acid.stress, 3);
  assert.equal(acid.attackModifier, '+3');
  assert.deepEqual(acid.attack, {
    name: 'Claws',
    range: 'Very Close',
    damage: '1d12+2 phy',
  });
  assert.deepEqual(acid.experiences, ['Tremor Sense +2']);
  assert.equal(acid.features[0]?.kind, 'Passive');
  assert.equal(acid.features[0]?.name, 'Relentless (3)');

  const minion = findAdversaryById(
    DAGGERHEART_ADVERSARIES,
    'adversary:apprentice-assassin',
  );
  assert.ok(minion);
  assert.equal(minion.thresholds, null);
  assert.equal(minion.thresholdsNote, 'Minion: any damage defeats it');
  assert.equal(minion.hp, 1);
  assert.equal(minion.stress, 1);

  const horde = findAdversaryById(
    DAGGERHEART_ADVERSARIES,
    'adversary:archer-squadron',
  );
  assert.ok(horde);
  assert.equal(horde.type, 'Horde (2/HP)');
  assert.equal(horde.hpNote, 'Horde: 2 per HP');

  const spellboundArmor = findAdversaryById(
    DAGGERHEART_ADVERSARIES,
    'adversary:spellbound-armor',
  );
  assert.ok(spellboundArmor);
  assert.equal(spellboundArmor.stress, null);

  const abomination = findAdversaryById(
    DAGGERHEART_ADVERSARIES,
    'adversary:outer-realms-abomination',
  );
  assert.ok(abomination);
  assert.equal(abomination.attackModifier, '+2d4');

  assert.ok(
    filterAdversaries(DAGGERHEART_ADVERSARIES, 'dragon').length > 0,
  );
  assert.ok(
    filterAdversaries(DAGGERHEART_ADVERSARIES, '', 4).every(
      (adversary) => adversary.tier === 4,
    ),
  );
}

async function checkDatabaseFlows(): Promise<void> {
  const baseUrl = process.env.DATABASE_URL;
  if (!baseUrl) throw new Error('DATABASE_URL is required.');

  const databaseName = `gmtool_adversary_${crypto.randomBytes(4).toString('hex')}`;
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
    const { campaignTokens, campaigns } = await import('../server/db/schema');
    const {
      copyCampaign,
      createCampaign,
      deleteCampaign,
      getCampaign,
      updateCampaign,
    } = await import('../server/campaigns');
    const {
      createGmToken,
      createRoom,
      endRoom,
      getActiveRoom,
      hydrateActiveRoom,
      publicRoom,
      publicTokens,
      setRoomFear,
      setTokenAdversary,
      updateAdversaryVital,
    } = await import('../server/rooms');

    const grid = { cellsAcross: 8, offsetX: 0, offsetY: 0 };
    const linkedCampaignTokenId = crypto.randomUUID();
    const linkedToken = {
      id: linkedCampaignTokenId,
      kind: 'enemy' as const,
      label: 'Acid Burrower',
      color: GM_TOKEN_COLORS.enemy,
      shape: gmTokenShape('enemy'),
      ownerId: null,
      cell: null,
      hidden: false,
      adversaryId: 'adversary:acid-burrower',
      adversaryHpCurrent: 6,
      adversaryStressCurrent: 2,
    };
    const genericToken = {
      id: crypto.randomUUID(),
      kind: 'npc' as const,
      label: 'Bystander',
      color: GM_TOKEN_COLORS.npc,
      shape: gmTokenShape('npc'),
      ownerId: null,
      cell: null,
      hidden: false,
    };

    const campaign = await createCampaign({
      name: `Adversary Check ${Date.now()}`,
      scenes: [
        {
          id: crypto.randomUUID(),
          title: 'Adversary Scene',
          background: { type: 'preset', preset: 'snow' },
          grid,
          tokens: [linkedToken, genericToken],
        },
      ],
    });

    await assert.rejects(
      () =>
        createCampaign({
          name: 'Bad Adversary Campaign',
          scenes: [
            {
              id: crypto.randomUUID(),
              title: 'Bad',
              background: { type: 'preset', preset: 'snow' },
              grid,
              tokens: [
                {
                  ...genericToken,
                  id: crypto.randomUUID(),
                  adversaryId: 'adversary:not-a-real-thing',
                },
              ],
            },
          ],
        }),
      /Unknown SRD adversary/,
    );
    await assert.rejects(
      () =>
        createCampaign({
          name: 'Bad HP Campaign',
          scenes: [
            {
              id: crypto.randomUUID(),
              title: 'Bad',
              background: { type: 'preset', preset: 'snow' },
              grid,
              tokens: [
                {
                  ...linkedToken,
                  id: crypto.randomUUID(),
                  adversaryHpCurrent: 99,
                },
              ],
            },
          ],
        }),
      /Adversary HP/,
    );

    let copyId: string | null = null;
    try {
      const loaded = await getCampaign(campaign.id);
      assert.ok(loaded);
      assert.equal(loaded.fear, 0, 'New campaigns start at Fear 0');
      const loadedLinked = loaded.scenes[0]?.tokens.find(
        (token) => token.id === linkedCampaignTokenId,
      );
      assert.equal(loadedLinked?.adversaryId, 'adversary:acid-burrower');
      assert.equal(loadedLinked?.adversaryHpCurrent, 6);
      assert.equal(loadedLinked?.adversaryStressCurrent, 2);
      const loadedGeneric = loaded.scenes[0]?.tokens.find(
        (token) => token.id === genericToken.id,
      );
      assert.equal(loadedGeneric?.adversaryId, null);

      // Campaign edits preserve assignment and current HP/Stress state.
      const edited = await updateCampaign(campaign.id, {
        name: loaded.name,
        scenes: loaded.scenes.map((scene) => ({
          ...scene,
          tokens: scene.tokens.map((token) =>
            token.id === linkedCampaignTokenId
              ? {
                  ...token,
                  adversaryHpCurrent: 4,
                  adversaryStressCurrent: 1,
                }
              : token,
          ),
        })),
      });
      assert.ok(edited);
      const afterEdit = await getCampaign(campaign.id);
      const editedLinked = afterEdit?.scenes[0]?.tokens.find(
        (token) => token.id === linkedCampaignTokenId,
      );
      assert.equal(editedLinked?.adversaryHpCurrent, 4);
      assert.equal(editedLinked?.adversaryStressCurrent, 1);

      const launchScenes = (afterEdit?.scenes ?? []).map((scene) => ({
        title: scene.title,
        background: scene.background,
        grid: scene.grid,
        tokens: scene.tokens.map((token) => ({
          ...token,
          campaignTokenId: token.id,
        })),
      }));
      let room = await createRoom({
        title: 'Adversary Session',
        campaignId: campaign.id,
        scenes: launchScenes,
      });
      assert.equal(room.fear, 0);
      assert.equal(publicRoom(room).fear, 0);

      const roomLinked = room.scenes[0]?.tokens.find(
        (token) => token.label === 'Acid Burrower',
      );
      assert.ok(roomLinked);
      assert.equal(roomLinked.adversaryId, 'adversary:acid-burrower');
      assert.equal(roomLinked.adversaryHpCurrent, 4);
      assert.equal(roomLinked.adversaryStressCurrent, 1);

      // Player-facing token payloads never expose adversary stats.
      const playerToken = publicTokens(room).find(
        (token) => token.id === roomLinked.id,
      );
      assert.ok(playerToken);
      assert.equal(playerToken.adversaryId, undefined);
      assert.equal(playerToken.adversaryHpCurrent, undefined);
      assert.equal(playerToken.adversaryStressCurrent, undefined);
      const gmToken = publicTokens(room, {
        includeAdversaryState: true,
      }).find((token) => token.id === roomLinked.id);
      assert.equal(gmToken?.adversaryId, 'adversary:acid-burrower');
      assert.equal(gmToken?.adversaryHpCurrent, 4);

      const gm = { role: 'gm' as const, participantId: 'gm' };
      const player = { role: 'player' as const, participantId: 'p1' };
      await assert.rejects(
        () => updateAdversaryVital(room, player, roomLinked.id, 'hp', 2),
        /Only the GM/,
      );
      await assert.rejects(
        () => updateAdversaryVital(room, gm, roomLinked.id, 'hp', 99),
        /between 0 and 8/,
      );
      const updatedLinked = await updateAdversaryVital(
        room,
        gm,
        roomLinked.id,
        'hp',
        3,
      );
      assert.equal(updatedLinked.adversaryHpCurrent, 3);
      await updateAdversaryVital(room, gm, roomLinked.id, 'stress', 0);
      assert.equal(roomLinked.adversaryStressCurrent, 0);

      // Live changes mirror back to the campaign token for future sessions.
      const persisted = await getCampaign(campaign.id);
      const persistedLinked = persisted?.scenes[0]?.tokens.find(
        (token) => token.id === linkedCampaignTokenId,
      );
      assert.equal(persistedLinked?.adversaryHpCurrent, 3);
      assert.equal(persistedLinked?.adversaryStressCurrent, 0);

      // Duplicate tokens with the same stat block keep independent state.
      const dupA = await createGmToken(
        room,
        'enemy',
        '',
        'adversary:acid-burrower',
      );
      const dupB = await createGmToken(
        room,
        'npc',
        'Second Burrower',
        'adversary:acid-burrower',
      );
      assert.equal(dupA.label, 'Acid Burrower');
      assert.equal(dupA.adversaryHpCurrent, 8);
      assert.equal(dupA.adversaryStressCurrent, 3);
      assert.equal(dupB.label, 'Second Burrower');
      assert.equal(dupB.adversaryId, 'adversary:acid-burrower');
      await updateAdversaryVital(room, gm, dupA.id, 'hp', 5);
      await updateAdversaryVital(room, gm, dupA.id, 'stress', 1);
      assert.equal(dupA.adversaryHpCurrent, 5);
      assert.equal(dupB.adversaryHpCurrent, 8);
      assert.equal(dupB.adversaryStressCurrent, 3);
      // Re-assigning the same stat block preserves current state.
      const sameAssignment = await setTokenAdversary(
        room,
        gm,
        dupA.id,
        'adversary:acid-burrower',
      );
      assert.equal(sameAssignment.adversaryHpCurrent, 5);
      assert.equal(sameAssignment.adversaryStressCurrent, 1);
      await assert.rejects(
        () => createGmToken(room, 'enemy', '', 'adversary:missing'),
        /Unknown SRD adversary/,
      );
      await assert.rejects(
        () => setTokenAdversary(room, player, dupA.id, null),
        /Only the GM/,
      );

      // Generic tokens can be assigned and unassigned.
      const roomGeneric = room.scenes[0]?.tokens.find(
        (token) => token.label === 'Bystander',
      );
      assert.ok(roomGeneric);
      await assert.rejects(
        () => updateAdversaryVital(room, gm, roomGeneric.id, 'hp', 1),
        /no assigned adversary/,
      );
      const assigned = await setTokenAdversary(
        room,
        gm,
        roomGeneric.id,
        'adversary:bear',
      );
      assert.equal(assigned.adversaryId, 'adversary:bear');
      assert.equal(assigned.adversaryHpCurrent, 7);
      assert.equal(assigned.adversaryStressCurrent, 2);
      const cleared = await setTokenAdversary(room, gm, roomGeneric.id, null);
      assert.equal(cleared.adversaryId, null);
      assert.equal(cleared.adversaryHpCurrent, null);
      assert.equal(cleared.adversaryStressCurrent, null);

      // Adversaries whose stat block prints Stress None have no Stress tracker.
      const stresslessToken = await createGmToken(
        room,
        'enemy',
        '',
        'adversary:spellbound-armor',
      );
      assert.equal(stresslessToken.adversaryHpCurrent, 6);
      assert.equal(stresslessToken.adversaryStressCurrent, null);
      await assert.rejects(
        () => updateAdversaryVital(room, gm, stresslessToken.id, 'stress', 0),
        /does not track Stress/,
      );

      // Fear is campaign-level and survives a new room / hydration.
      await assert.rejects(() => setRoomFear(room, 13), /between 0 and 12/);
      await assert.rejects(() => setRoomFear(room, -1), /between 0 and 12/);
      assert.equal(await setRoomFear(room, 7), 7);
      assert.equal(publicRoom(room).fear, 7);
      const [campaignFearRow] = await db
        .select({ fear: campaigns.fear })
        .from(campaigns)
        .where(eq(campaigns.id, campaign.id));
      assert.equal(campaignFearRow?.fear, 7);

      const copy = await copyCampaign(campaign.id);
      assert.ok(copy);
      copyId = copy.id;
      assert.equal(copy.fear, 7);
      const copiedLinked = copy.scenes[0]?.tokens.find(
        (token) => token.label === 'Acid Burrower',
      );
      assert.equal(copiedLinked?.adversaryId, 'adversary:acid-burrower');
      assert.equal(copiedLinked?.adversaryHpCurrent, 3);
      await deleteCampaign(copy.id);
      copyId = null;

      await endRoom(room.id);
      assert.equal(getActiveRoom(), null);
      const refreshed = await getCampaign(campaign.id);
      assert.ok(refreshed);
      const nextRoom = await createRoom({
        title: 'Next Adversary Session',
        campaignId: campaign.id,
        scenes: refreshed.scenes.map((scene) => ({
          title: scene.title,
          background: scene.background,
          grid: scene.grid,
          tokens: scene.tokens.map((token) => ({
            ...token,
            campaignTokenId: token.id,
          })),
        })),
      });
      assert.equal(nextRoom.fear, 7, 'Fear persists between sessions');
      const nextLinked = nextRoom.scenes[0]?.tokens.find(
        (token) => token.label === 'Acid Burrower',
      );
      assert.equal(nextLinked?.adversaryHpCurrent, 3);
      assert.equal(nextLinked?.adversaryStressCurrent, 0);
      await hydrateActiveRoom();
      assert.equal(getActiveRoom()?.fear, 7);
      await endRoom(nextRoom.id);

      const [tokenRow] = await db
        .select()
        .from(campaignTokens)
        .where(eq(campaignTokens.id, linkedCampaignTokenId));
      assert.equal(tokenRow?.adversaryHpCurrent, 3);
      assert.equal(tokenRow?.adversaryStressCurrent, 0);
    } finally {
      if (copyId) await deleteCampaign(copyId);
      await deleteCampaign(campaign.id);
    }

    console.log('Adversary API check passed.');
    console.log(
      'SRD 2.0 adversary catalog, campaign assignment/state validation, GM-only token payloads, per-token HP/Stress tracking, duplicate independence, cross-session persistence, and Fear persistence verified.',
    );
  } finally {
    if (testPool) await testPool.end();
    await admin.query(`DROP DATABASE IF EXISTS "${databaseName}" WITH (FORCE)`);
    await admin.end();
  }
}

async function main(): Promise<void> {
  checkCatalogData();
  await checkDatabaseFlows();
}

main().catch((error: unknown) => {
  console.error('Adversary API check failed.', error);
  process.exitCode = 1;
});
