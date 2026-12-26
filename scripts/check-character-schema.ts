import 'dotenv/config';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { count, eq, isNotNull } from 'drizzle-orm';
import {
  DAGGERHEART_CATALOG,
  PHASE_ONE_CATALOG,
  deriveCharacterSheet,
  validateCharacterInput,
} from '../src/shared/daggerheart';
import { copyCampaign, createCampaign, deleteCampaign } from '../server/campaigns';
import { db, pool } from '../server/db/client';
import { runMigrations } from '../server/db/migrate';
import {
  campaignCharacters,
  campaignScenes,
  campaignTokens,
  campaigns,
  roomParticipants,
  roomTokens,
  rooms,
} from '../server/db/schema';
import { getActiveRoom, hydrateActiveRoom } from '../server/rooms';

interface Snapshot {
  campaigns: number;
  campaignScenes: number;
  campaignTokens: number;
  rooms: number;
  roomParticipants: number;
  roomTokens: number;
  activeRoomId: string | null;
}

async function tableCount(
  table:
    | typeof campaigns
    | typeof campaignScenes
    | typeof campaignTokens
    | typeof rooms
    | typeof roomParticipants
    | typeof roomTokens,
): Promise<number> {
  const [row] = await db.select({ value: count() }).from(table);
  return Number(row?.value ?? 0);
}

async function snapshot(): Promise<Snapshot> {
  const [activeRoom] = await db
    .select({ id: rooms.id })
    .from(rooms)
    .where(eq(rooms.status, 'active'))
    .limit(1);

  return {
    campaigns: await tableCount(campaigns),
    campaignScenes: await tableCount(campaignScenes),
    campaignTokens: await tableCount(campaignTokens),
    rooms: await tableCount(rooms),
    roomParticipants: await tableCount(roomParticipants),
    roomTokens: await tableCount(roomTokens),
    activeRoomId: activeRoom?.id ?? null,
  };
}

function buildCharacterInput() {
  const classRecord = DAGGERHEART_CATALOG.classes.find(
    (entry) => entry.id === 'class:bard',
  );
  assert.ok(classRecord, 'Bard must exist in the catalog.');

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

  return validateCharacterInput({
    name: `Schema Check ${Date.now()}`,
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
    imageUrl: '/uploads/00000000-0000-4000-8000-000000000000.png',
  });
}

async function checkMigrationAndExistingData(): Promise<void> {
  const before = await snapshot();
  await runMigrations();
  const after = await snapshot();

  assert.deepEqual(
    after,
    before,
    'Applying the migration must not change existing campaign, scene, token, room, or participant rows.',
  );
}

async function checkHydration(): Promise<void> {
  const [assignedRow] = await db
    .select({ value: count() })
    .from(roomParticipants)
    .where(isNotNull(roomParticipants.characterId));

  await hydrateActiveRoom();
  const activeRoom = getActiveRoom();

  if (!activeRoom) {
    console.log('Hydration check skipped: no active room.');
    return;
  }

  if (Number(assignedRow?.value ?? 0) === 0) {
    for (const participant of activeRoom.participants.values()) {
      assert.equal(
        participant.character,
        null,
        'A room with no assignments must hydrate with character null.',
      );
    }
  }
}

async function checkCampaignCopy(): Promise<void> {
  const campaign = await createCampaign({
    name: `Phase 2 Check ${Date.now()}`,
    scenes: [
      {
        title: 'Check scene',
        background: { type: 'preset', preset: 'snow' },
        grid: null,
        tokens: [],
      },
    ],
  });

  let copyId: string | null = null;

  try {
    const input = buildCharacterInput();
    const sheet = deriveCharacterSheet(input);
    const characterId = crypto.randomUUID();
    const now = new Date();

    await db.insert(campaignCharacters).values({
      id: characterId,
      campaignId: campaign.id,
      name: input.name,
      pronouns: input.pronouns,
      ruleset: sheet.ruleset,
      classId: input.classId,
      subclassId: input.subclassId,
      ancestryId: input.ancestryId,
      communityId: input.communityId,
      level: input.level,
      traits: sheet.traits,
      evasion: sheet.evasion,
      majorThreshold: sheet.damageThresholds.major,
      severeThreshold: sheet.damageThresholds.severe,
      hpCurrent: sheet.hp.current,
      hpMax: sheet.hp.max,
      stressCurrent: sheet.stress.current,
      stressMax: sheet.stress.max,
      hopeCurrent: sheet.hope.current,
      hopeMax: sheet.hope.max,
      armorCurrent: sheet.armor.current,
      armorMax: sheet.armor.max,
      armorName: sheet.armor.name,
      experiences: sheet.experiences,
      equipment: sheet.equipment,
      domainCardIds: sheet.domainCardIds,
      imageUrl: input.imageUrl,
      source: 'gm',
      selectable: false,
      createdAt: now,
      updatedAt: now,
    });

    const copy = await copyCampaign(campaign.id);
    assert.ok(copy, 'Copying a campaign must return the new campaign.');
    copyId = copy.id;

    const copied = await db
      .select()
      .from(campaignCharacters)
      .where(eq(campaignCharacters.campaignId, copy.id));

    assert.equal(copied.length, 1, 'The copy must contain one character.');
    const character = copied[0];
    assert.ok(character, 'The copied character must exist.');
    assert.notEqual(character.id, characterId, 'The copied character needs a new id.');
    assert.equal(character.name, input.name);
    assert.equal(character.classId, input.classId);
    assert.equal(character.subclassId, input.subclassId);
    assert.equal(character.ancestryId, input.ancestryId);
    assert.equal(character.communityId, input.communityId);
    assert.equal(character.imageUrl, input.imageUrl, 'The image URL must be preserved.');
    assert.equal(character.selectable, false, 'The selectable flag must be preserved.');
    assert.equal(character.source, 'gm', 'The source must be preserved.');
    assert.equal(character.campaignId, copy.id);
  } finally {
    if (copyId) await deleteCampaign(copyId);
    await deleteCampaign(campaign.id);
  }
}

async function main(): Promise<void> {
  await checkMigrationAndExistingData();
  await checkHydration();
  await checkCampaignCopy();

  console.log('Character schema check passed.');
  console.log('Migration preserved existing campaigns, scenes, tokens, rooms, and participants.');
  console.log('Active-room hydration checked for unassigned participants.');
  console.log('Campaign copy duplicated the character with a new id and preserved image/selectable.');
}

try {
  await main();
} catch (error) {
  console.error('Character schema check failed.', error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
