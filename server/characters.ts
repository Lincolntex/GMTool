import crypto from 'node:crypto';
import { and, asc, count, eq } from 'drizzle-orm';
import {
  deriveCharacterSheet,
  isValidCharacterImageUrl,
  validateCharacterInput,
} from '../src/shared/daggerheart/derive';
import {
  emptyEquippedItems,
  maxDomainLoadoutForEquipped,
} from '../src/shared/daggerheart/equipment';
import {
  cloneProgression,
  createDefaultProgression,
  tierForLevel,
} from '../src/shared/daggerheart/progression';
import type {
  CampaignCharacter,
  CharacterDamageThresholds,
  CharacterEquipment,
  CharacterInput,
  CharacterRuleset,
  CharacterSource,
  CharacterVitalKey,
  EquippedItems,
  PublicCharacterSummary,
} from '../src/shared/daggerheart/types';
import { suggestedInventoryItems } from '../src/shared/inventory';
import { db } from './db/client';
import {
  campaignCharacters,
  campaigns,
  inventoryItems,
} from './db/schema';
import {
  loadEquippedItemsForCampaign,
  loadEquippedItemsForCharacter,
} from './equipment';
import {
  deriveCharacterSheetFromRow,
  derivedColumnsFromSheet,
} from './characterDerive';

export const MAX_CHARACTERS_PER_CAMPAIGN = 100;

export type CampaignCharacterSummary = PublicCharacterSummary & {
  selectable: boolean;
  level: number;
  proficiency: number;
  pendingLevelUps: number[];
  evasion: number;
  damageThresholds: CharacterDamageThresholds;
  equipment: CharacterEquipment;
  equippedItems: EquippedItems;
};

export class CharacterServiceError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'CharacterServiceError';
    this.status = status;
  }
}

function storedProgression(
  row: typeof campaignCharacters.$inferSelect,
): CampaignCharacter['progression'] {
  const progression =
    row.progression ?? createDefaultProgression();
  return {
    ...createDefaultProgression(),
    ...progression,
    traitMarks: progression.traitMarks ?? [],
    records: progression.records ?? [],
    pendingLevelUps: progression.pendingLevelUps ?? [],
    vitalityBenefits: progression.vitalityBenefits ?? [],
  };
}

function mapCharacter(
  row: typeof campaignCharacters.$inferSelect,
  equippedItems: EquippedItems,
): CampaignCharacter {
  const progression = storedProgression(row);
  const domainLoadoutIds = row.domainLoadoutIds ?? row.domainCardIds ?? [];
  const domainVaultIds = row.domainVaultIds ?? [];
  const domainCardIds = Array.from(
    new Set([...domainLoadoutIds, ...domainVaultIds]),
  );
  return {
    id: row.id,
    campaignId: row.campaignId,
    name: row.name,
    pronouns: row.pronouns,
    ruleset: row.ruleset as CharacterRuleset,
    classId: row.classId,
    subclassId: row.subclassId,
    ancestryId: row.ancestryId,
    communityId: row.communityId,
    level: row.level,
    tier: tierForLevel(row.level),
    traits: row.traits,
    evasion: row.evasion,
    damageThresholds: {
      major: row.majorThreshold,
      severe: row.severeThreshold,
    },
    proficiency: row.proficiency,
    hp: { current: row.hpCurrent, max: row.hpMax },
    stress: { current: row.stressCurrent, max: row.stressMax },
    hope: { current: row.hopeCurrent, max: row.hopeMax },
    armor: {
      current: row.armorCurrent,
      max: row.armorMax,
      name: row.armorName || 'No armor equipped',
    },
    experiences: row.experiences,
    equipment: row.equipment,
    equippedItems,
    domainCardIds,
    domainLoadoutIds,
    domainVaultIds,
    progression,
    pendingLevelUps: [...progression.pendingLevelUps],
    imageUrl: row.imageUrl,
    source: row.source,
    selectable: row.selectable,
    createdAt: row.createdAt.getTime(),
    updatedAt: row.updatedAt.getTime(),
  };
}

function mapSummary(
  row: typeof campaignCharacters.$inferSelect,
  equippedItems: EquippedItems,
): CampaignCharacterSummary {
  const progression = storedProgression(row);
  return {
    id: row.id,
    name: row.name,
    classId: row.classId,
    subclassId: row.subclassId,
    ancestryId: row.ancestryId,
    communityId: row.communityId,
    imageUrl: row.imageUrl,
    source: row.source,
    selectable: row.selectable,
    level: row.level,
    pendingLevelUps: [...progression.pendingLevelUps],
    evasion: row.evasion,
    damageThresholds: {
      major: row.majorThreshold,
      severe: row.severeThreshold,
    },
    proficiency: row.proficiency,
    equipment: row.equipment,
    equippedItems,
  };
}

export function publicCharacterSummary(
  character: PublicCharacterSummary,
): PublicCharacterSummary {
  return {
    id: character.id,
    name: character.name,
    classId: character.classId,
    subclassId: character.subclassId,
    ancestryId: character.ancestryId,
    communityId: character.communityId,
    imageUrl: character.imageUrl,
    source: character.source,
  };
}

async function campaignExists(campaignId: string): Promise<boolean> {
  const [row] = await db
    .select({ id: campaigns.id })
    .from(campaigns)
    .where(eq(campaigns.id, campaignId))
    .limit(1);
  return Boolean(row);
}

async function requireCampaign(campaignId: string): Promise<void> {
  if (!(await campaignExists(campaignId))) {
    throw new CharacterServiceError(404, 'Campaign not found.');
  }
}

async function findCharacterRow(
  campaignId: string,
  characterId: string,
): Promise<typeof campaignCharacters.$inferSelect | null> {
  const [row] = await db
    .select()
    .from(campaignCharacters)
    .where(eq(campaignCharacters.id, characterId))
    .limit(1);

  if (!row) return null;
  if (row.campaignId !== campaignId) {
    throw new CharacterServiceError(
      403,
      'That character belongs to a different campaign.',
    );
  }
  return row;
}

function characterValues(
  campaignId: string,
  input: CharacterInput,
  equippedOverride?: EquippedItems,
  options: { stressCurrent?: number } = {},
) {
  const sheet = deriveCharacterSheet(input, equippedOverride, options);

  return {
    campaignId,
    name: input.name,
    pronouns: input.pronouns,
    ruleset: sheet.ruleset,
    classId: input.classId,
    subclassId: input.subclassId,
    ancestryId: input.ancestryId,
    communityId: input.communityId,
    level: input.level,
    proficiency: sheet.proficiency,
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
    domainLoadoutIds: sheet.domainLoadoutIds,
    domainVaultIds: sheet.domainVaultIds,
    progression: sheet.progression,
    imageUrl: input.imageUrl,
  };
}

export async function listCampaignCharacters(
  campaignId: string,
): Promise<CampaignCharacterSummary[]> {
  await requireCampaign(campaignId);

  const rows = await db
    .select()
    .from(campaignCharacters)
    .where(eq(campaignCharacters.campaignId, campaignId))
    .orderBy(asc(campaignCharacters.createdAt), asc(campaignCharacters.name));
  const equippedByCharacter = await loadEquippedItemsForCampaign(campaignId);

  return rows.map((row) =>
    mapSummary(row, equippedByCharacter.get(row.id) ?? emptyEquippedItems()),
  );
}

export async function getCampaignCharacter(
  campaignId: string,
  characterId: string,
): Promise<CampaignCharacter | null> {
  const row = await findCharacterRow(campaignId, characterId);
  if (!row) return null;
  const equippedItems = await loadEquippedItemsForCharacter(characterId);
  return mapCharacter(row, equippedItems);
}

export async function createCampaignCharacter(
  campaignId: string,
  input: unknown,
  source: CharacterSource,
  selectable = true,
): Promise<CampaignCharacter> {
  await requireCampaign(campaignId);

  const normalized = validateCharacterInput(input, undefined, undefined, {
    allowAdvanced: false,
  });
  const values = characterValues(campaignId, normalized);
  const now = new Date();

  const created = await db.transaction(async (tx) => {
    const [campaign] = await tx
      .select({ id: campaigns.id })
      .from(campaigns)
      .where(eq(campaigns.id, campaignId))
      .for('update');

    if (!campaign) {
      throw new CharacterServiceError(404, 'Campaign not found.');
    }

    const [countRow] = await tx
      .select({ value: count() })
      .from(campaignCharacters)
      .where(eq(campaignCharacters.campaignId, campaignId));

    if (Number(countRow?.value ?? 0) >= MAX_CHARACTERS_PER_CAMPAIGN) {
      throw new CharacterServiceError(
        422,
        `A campaign can have at most ${MAX_CHARACTERS_PER_CAMPAIGN} characters.`,
      );
    }

    const [row] = await tx
      .insert(campaignCharacters)
      .values({
        id: crypto.randomUUID(),
        ...values,
        source,
        selectable,
        equipmentInitialized: true,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    if (!row) {
      throw new Error('Character could not be loaded after creation.');
    }

    const starterItems = suggestedInventoryItems(row.equipment);
    if (starterItems.length > 0) {
      await tx.insert(inventoryItems).values(
        starterItems.map((item) => ({
          campaignId,
          characterId: row.id,
          name: item.name,
          description: item.description,
          catalogItemId: item.catalogItemId,
          equippedSlot: item.slot,
          createdAt: now,
          updatedAt: now,
        })),
      );
    }

    await tx
      .update(campaigns)
      .set({ updatedAt: now })
      .where(eq(campaigns.id, campaignId));

    return row;
  });

  const equippedItems = await loadEquippedItemsForCharacter(created.id);
  return mapCharacter(created, equippedItems);
}

function preservedVitalCurrent(
  existingCurrent: number,
  existingMax: number,
  nextMax: number,
  derivedCurrent: number,
): number {
  if (existingMax !== nextMax) return derivedCurrent;
  return Math.min(Math.max(existingCurrent, 0), nextMax);
}

export async function updateCampaignCharacter(
  campaignId: string,
  characterId: string,
  input: unknown,
  options: { selectable?: boolean } = {},
): Promise<CampaignCharacter | null> {
  const existing = await findCharacterRow(campaignId, characterId);
  if (!existing) return null;
  const existingEquipped = await loadEquippedItemsForCharacter(characterId);

  const normalized = validateCharacterInput(input, undefined, undefined, {
    allowAdvanced: true,
    maxDomainLoadout: maxDomainLoadoutForEquipped(existingEquipped),
  });
  const nextProgression = cloneProgression(
    normalized.progression ?? createDefaultProgression(),
  );
  nextProgression.pendingLevelUps = nextProgression.pendingLevelUps.filter(
    (level) => level > normalized.level,
  );
  normalized.progression = nextProgression;
  const provisional = deriveCharacterSheet(normalized, existingEquipped);
  const preservedStress = preservedVitalCurrent(
    existing.stressCurrent,
    existing.stressMax,
    provisional.stress.max,
    0,
  );
  const values = characterValues(campaignId, normalized, existingEquipped, {
    stressCurrent: preservedStress,
  });
  // Unrelated character edits must not erase in-play vital tracker changes.
  // When a change alters the maximum (class or armor), start that vital fresh.
  values.hpCurrent = preservedVitalCurrent(
    existing.hpCurrent,
    existing.hpMax,
    values.hpMax,
    values.hpCurrent,
  );
  values.stressCurrent = preservedVitalCurrent(
    existing.stressCurrent,
    existing.stressMax,
    values.stressMax,
    values.stressCurrent,
  );
  values.hopeCurrent = preservedVitalCurrent(
    existing.hopeCurrent,
    existing.hopeMax,
    values.hopeMax,
    values.hopeCurrent,
  );
  values.armorCurrent = preservedVitalCurrent(
    existing.armorCurrent,
    existing.armorMax,
    values.armorMax,
    values.armorCurrent,
  );
  const now = new Date();

  const updated = await db.transaction(async (tx) => {
    const [row] = await tx
      .update(campaignCharacters)
      .set({
        ...values,
        selectable: options.selectable ?? existing.selectable,
        equipmentInitialized: existing.equipmentInitialized,
        updatedAt: now,
      })
      .where(
        and(
          eq(campaignCharacters.id, characterId),
          eq(campaignCharacters.campaignId, campaignId),
        ),
      )
      .returning();

    if (!row) return null;

    await tx
      .update(campaigns)
      .set({ updatedAt: now })
      .where(eq(campaigns.id, campaignId));

    return row;
  });

  return updated ? mapCharacter(updated, existingEquipped) : null;
}

const VITAL_KEYS: CharacterVitalKey[] = ['hp', 'stress', 'hope', 'armor'];

export async function updateCharacterVitals(
  campaignId: string,
  characterId: string,
  stat: unknown,
  current: unknown,
): Promise<CampaignCharacter | null> {
  const existing = await findCharacterRow(campaignId, characterId);
  if (!existing) return null;

  if (typeof stat !== 'string' || !VITAL_KEYS.includes(stat as CharacterVitalKey)) {
    throw new CharacterServiceError(422, 'Invalid character stat.');
  }
  const vital = stat as CharacterVitalKey;
  const max =
    vital === 'hp'
      ? existing.hpMax
      : vital === 'stress'
        ? existing.stressMax
        : vital === 'hope'
          ? existing.hopeMax
          : existing.armorMax;
  const value = typeof current === 'number' ? current : Number.NaN;
  if (!Number.isInteger(value) || value < 0 || value > max) {
    throw new CharacterServiceError(
      422,
      `Character ${vital} must be a whole number between 0 and ${max}.`,
    );
  }

  const now = new Date();
  let equippedItems = emptyEquippedItems();
  const updated = await db.transaction(async (tx) => {
    const vitalValues =
      vital === 'hp'
        ? { hpCurrent: value }
        : vital === 'stress'
          ? { stressCurrent: value }
          : vital === 'hope'
            ? { hopeCurrent: value }
            : { armorCurrent: value };

    equippedItems = await loadEquippedItemsForCharacter(characterId, tx);
    const nextRow = { ...existing, ...vitalValues };
    const sheet = deriveCharacterSheetFromRow(nextRow, equippedItems, {
      stressCurrent: nextRow.stressCurrent,
    });

    const [row] = await tx
      .update(campaignCharacters)
      .set({
        ...vitalValues,
        ...derivedColumnsFromSheet(sheet),
        updatedAt: now,
      })
      .where(
        and(
          eq(campaignCharacters.id, characterId),
          eq(campaignCharacters.campaignId, campaignId),
        ),
      )
      .returning();

    if (!row) return null;

    await tx
      .update(campaigns)
      .set({ updatedAt: now })
      .where(eq(campaigns.id, campaignId));

    return row;
  });

  if (!updated) return null;
  return mapCharacter(updated, equippedItems);
}

/**
 * Updates only the image of a character. Players may change the image of the
 * character assigned to them after creation; every other field is GM-only.
 */
export async function setCampaignCharacterImage(
  campaignId: string,
  characterId: string,
  imageUrl: unknown,
): Promise<CampaignCharacter | null> {
  const existing = await findCharacterRow(campaignId, characterId);
  if (!existing) return null;

  let normalized: string | null = null;
  if (typeof imageUrl === 'string' && imageUrl !== '') {
    if (!isValidCharacterImageUrl(imageUrl)) {
      throw new CharacterServiceError(
        422,
        'Character image must be an uploaded PNG, JPEG, or WebP file.',
      );
    }
    normalized = imageUrl;
  }

  const now = new Date();
  const updated = await db.transaction(async (tx) => {
    const [row] = await tx
      .update(campaignCharacters)
      .set({ imageUrl: normalized, updatedAt: now })
      .where(
        and(
          eq(campaignCharacters.id, characterId),
          eq(campaignCharacters.campaignId, campaignId),
        ),
      )
      .returning();

    if (!row) return null;

    await tx
      .update(campaigns)
      .set({ updatedAt: now })
      .where(eq(campaigns.id, campaignId));

    return row;
  });

  if (!updated) return null;
  const equippedItems = await loadEquippedItemsForCharacter(characterId);
  return mapCharacter(updated, equippedItems);
}

export async function deleteCampaignCharacter(
  campaignId: string,
  characterId: string,
): Promise<CampaignCharacter | null> {
  const existing = await findCharacterRow(campaignId, characterId);
  if (!existing) return null;
  const equippedItems = await loadEquippedItemsForCharacter(characterId);

  const now = new Date();
  const deleted = await db.transaction(async (tx) => {
    const [row] = await tx
      .delete(campaignCharacters)
      .where(
        and(
          eq(campaignCharacters.id, characterId),
          eq(campaignCharacters.campaignId, campaignId),
        ),
      )
      .returning();

    if (!row) return null;

    await tx
      .update(campaigns)
      .set({ updatedAt: now })
      .where(eq(campaigns.id, campaignId));

    return row;
  });

  return deleted ? mapCharacter(deleted, equippedItems) : null;
}
