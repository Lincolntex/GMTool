import 'dotenv/config';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  DAGGERHEART_CATALOG,
  PHASE_ONE_CATALOG,
  CharacterValidationError,
  deriveCharacterSheet,
} from '../src/shared/daggerheart';
import type { CharacterInput } from '../src/shared/daggerheart';
import {
  CharacterServiceError,
  createCampaignCharacter,
  deleteCampaignCharacter,
  getCampaignCharacter,
  listCampaignCharacters,
  updateCampaignCharacter,
  updateCharacterVitals,
} from '../server/characters';
import { createCampaign, deleteCampaign } from '../server/campaigns';
import { db, pool } from '../server/db/client';
import { campaignCharacters } from '../server/db/schema';

const IMAGE_URL =
  '/uploads/11111111-1111-4111-8111-111111111111.png';

function campaignInput(name: string) {
  return {
    name,
    scenes: [
      {
        title: 'Check scene',
        background: { type: 'preset' as const, preset: 'snow' as const },
        grid: null,
        tokens: [],
      },
    ],
  };
}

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
    name: 'Check Hero',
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

function characterRow(
  campaignId: string,
  input: CharacterInput,
  name: string,
) {
  const sheet = deriveCharacterSheet(input);
  const now = new Date();

  return {
    id: crypto.randomUUID(),
    campaignId,
    name,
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
    source: 'gm' as const,
    selectable: true,
    createdAt: now,
    updatedAt: now,
  };
}

function expectCharacterServiceError(
  error: unknown,
  status: number,
): boolean {
  assert.ok(error instanceof CharacterServiceError, 'Expected CharacterServiceError.');
  assert.equal(error.status, status);
  return true;
}

async function checkCrudAndValidation(): Promise<void> {
  const campaign = await createCampaign(
    campaignInput(`Phase 3 API Check ${Date.now()}`),
  );
  let otherCampaignId: string | null = null;

  try {
    assert.deepEqual(await listCampaignCharacters(campaign.id), []);

    const created = await createCampaignCharacter(
      campaign.id,
      buildInput('class:bard', {
        name: 'Bard Check',
        imageUrl: IMAGE_URL,
      }),
      'gm',
      false,
    );

    assert.equal(created.campaignId, campaign.id);
    assert.equal(created.name, 'Bard Check');
    assert.equal(created.classId, 'class:bard');
    assert.equal(created.source, 'gm');
    assert.equal(created.selectable, false);
    assert.equal(created.imageUrl, IMAGE_URL);
    assert.equal(created.evasion, 11);
    assert.deepEqual(created.damageThresholds, { major: 6, severe: 12 });
    assert.equal(created.proficiency, 1);
    assert.deepEqual(created.hp, { current: 5, max: 5 });
    assert.equal(created.armor.name, 'Gambeson Armor');

    const listed = await listCampaignCharacters(campaign.id);
    assert.equal(listed.length, 1);
    assert.equal(listed[0]?.id, created.id);
    assert.equal(listed[0]?.selectable, false);
    assert.equal(listed[0]?.imageUrl, IMAGE_URL);

    const fetched = await getCampaignCharacter(campaign.id, created.id);
    assert.ok(fetched);
    assert.equal(fetched.name, 'Bard Check');

    const updated = await updateCampaignCharacter(
      campaign.id,
      created.id,
      buildInput('class:guardian', {
        name: 'Guardian Check',
        imageUrl: null,
      }),
      { selectable: true },
    );

    assert.ok(updated);
    assert.equal(updated.name, 'Guardian Check');
    assert.equal(updated.classId, 'class:guardian');
    assert.equal(updated.source, 'gm');
    assert.equal(updated.selectable, true);
    assert.equal(updated.imageUrl, null);
    // Equipped inventory equipment stays with the character across class edits.
    assert.equal(updated.evasion, 10);
    assert.deepEqual(updated.damageThresholds, { major: 6, severe: 12 });
    assert.deepEqual(updated.hp, { current: 7, max: 7 });
    assert.equal(updated.armor.name, 'Gambeson Armor');
    assert.equal(updated.equippedItems.primaryWeapon?.catalogItemId, 'weapon:rapier');
    assert.equal(updated.equippedItems.secondaryWeapon?.catalogItemId, 'weapon:small-dagger');
    assert.equal(updated.equippedItems.armor?.catalogItemId, 'armor:gambeson');

    const hpEdited = await updateCharacterVitals(campaign.id, created.id, 'hp', 4);
    assert.ok(hpEdited);
    assert.deepEqual(hpEdited.hp, { current: 4, max: 7 });
    const stressEdited = await updateCharacterVitals(
      campaign.id,
      created.id,
      'stress',
      5,
    );
    assert.ok(stressEdited);
    assert.deepEqual(stressEdited.stress, { current: 5, max: 6 });
    const hopeEdited = await updateCharacterVitals(campaign.id, created.id, 'hope', 1);
    assert.ok(hopeEdited);
    assert.deepEqual(hopeEdited.hope, { current: 1, max: 6 });
    const armorEdited = await updateCharacterVitals(
      campaign.id,
      created.id,
      'armor',
      2,
    );
    assert.ok(armorEdited);
    assert.equal(armorEdited.armor.current, 2);
    assert.equal(armorEdited.armor.max, 3);

    const preserved = await updateCampaignCharacter(
      campaign.id,
      created.id,
      buildInput('class:guardian', {
        name: 'Guardian Preserved',
        imageUrl: null,
      }),
      { selectable: true },
    );
    assert.ok(preserved);
    assert.deepEqual(preserved.hp, { current: 4, max: 7 });
    assert.deepEqual(preserved.stress, { current: 5, max: 6 });
    assert.deepEqual(preserved.hope, { current: 1, max: 6 });
    assert.equal(preserved.armor.current, 2);
    assert.equal(preserved.armor.max, 3);

    for (const [stat, current] of [
      ['mana', 1],
      ['hp', 8],
      ['stress', -1],
      ['hope', 1.5],
      ['armor', '2'],
    ] as const) {
      await assert.rejects(
        () => updateCharacterVitals(campaign.id, created.id, stat, current),
        (error: unknown) => expectCharacterServiceError(error, 422),
      );
    }
    assert.equal(
      await updateCharacterVitals(campaign.id, crypto.randomUUID(), 'hp', 1),
      null,
    );

    await assert.rejects(
      () =>
        updateCampaignCharacter(
          campaign.id,
          created.id,
          buildInput('class:guardian', {
            subclassId: 'subclass:bard:troubadour',
          }),
        ),
      CharacterValidationError,
    );

    await assert.rejects(
      () =>
        updateCampaignCharacter(
          campaign.id,
          created.id,
          buildInput('class:guardian', {
            imageUrl: 'https://example.com/hero.png',
          }),
        ),
      CharacterValidationError,
    );

    otherCampaignId = (
      await createCampaign(campaignInput(`Phase 3 Other ${Date.now()}`))
    ).id;

    await assert.rejects(
      () => getCampaignCharacter(otherCampaignId!, created.id),
      (error: unknown) => expectCharacterServiceError(error, 403),
    );
    await assert.rejects(
      () => updateCharacterVitals(otherCampaignId!, created.id, 'hp', 1),
      (error: unknown) => expectCharacterServiceError(error, 403),
    );
    await assert.rejects(
      () =>
        updateCampaignCharacter(
          otherCampaignId!,
          created.id,
          buildInput('class:bard'),
        ),
      (error: unknown) => expectCharacterServiceError(error, 403),
    );
    await assert.rejects(
      () => deleteCampaignCharacter(otherCampaignId!, created.id),
      (error: unknown) => expectCharacterServiceError(error, 403),
    );

    assert.equal(
      await getCampaignCharacter(campaign.id, crypto.randomUUID()),
      null,
    );

    const defaulted = await createCampaignCharacter(
      campaign.id,
      buildInput('class:witch'),
      'gm',
    );
    assert.equal(defaulted.selectable, true);

    const deleted = await deleteCampaignCharacter(campaign.id, created.id);
    assert.ok(deleted);
    assert.equal(deleted.id, created.id);
    assert.equal(
      await getCampaignCharacter(campaign.id, created.id),
      null,
    );
    assert.equal(
      await deleteCampaignCharacter(campaign.id, created.id),
      null,
    );

    const remaining = await listCampaignCharacters(campaign.id);
    assert.equal(remaining.length, 1);
    assert.equal(remaining[0]?.id, defaulted.id);

    await assert.rejects(
      () =>
        createCampaignCharacter(
          crypto.randomUUID(),
          buildInput('class:bard'),
          'gm',
        ),
      (error: unknown) => expectCharacterServiceError(error, 404),
    );
  } finally {
    if (otherCampaignId) await deleteCampaign(otherCampaignId);
    await deleteCampaign(campaign.id);
  }
}

async function checkCampaignLimit(): Promise<void> {
  const campaign = await createCampaign(
    campaignInput(`Phase 3 Limit ${Date.now()}`),
  );

  try {
    const input = buildInput('class:bard');
    const rows = Array.from({ length: 100 }, (_, index) =>
      characterRow(campaign.id, input, `Limit ${index + 1}`),
    );
    await db.insert(campaignCharacters).values(rows);

    await assert.rejects(
      () =>
        createCampaignCharacter(
          campaign.id,
          buildInput('class:bard'),
          'gm',
        ),
      (error: unknown) => expectCharacterServiceError(error, 422),
    );
  } finally {
    await deleteCampaign(campaign.id);
  }
}

async function main(): Promise<void> {
  await checkCrudAndValidation();
  await checkCampaignLimit();

  console.log('Character API check passed.');
  console.log(
    'CRUD, derivation, validation, image URL, selectable, 404/403, and campaign limit behavior verified.',
  );
}

try {
  await main();
} catch (error) {
  console.error('Character API check failed.', error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
