import { and, eq } from 'drizzle-orm';
import { deriveCharacterSheet } from '../src/shared/daggerheart/derive';
import { findCard } from '../src/shared/daggerheart/catalog';
import {
  loadEquippedItemsForCharacter,
} from './equipment';
import { maxDomainLoadoutForEquipped } from '../src/shared/daggerheart/equipment';
import {
  MASTER_OF_THE_CRAFT_CARD_ID,
  VITALITY_BENEFIT_OPTIONS,
  VITALITY_CARD_ID,
  applyExperienceBonuses,
  cloneExperiences,
  isPassiveDomainCard,
  stripExperienceBonusSource,
} from '../src/shared/daggerheart/choices';
import {
  deriveCharacterSheetFromRow,
  derivedColumnsFromSheet,
} from './characterDerive';
import {
  MAX_LEVEL,
  PANICKING_ERROR,
  cloneProgression,
  createDefaultProgression,
  resolveLevelUp,
  type LevelUpState,
} from '../src/shared/daggerheart/progression';
import type {
  CampaignCharacter,
  CharacterInput,
  CharacterProgression,
  VitalityBenefit,
} from '../src/shared/daggerheart/types';
import {
  getCampaignCharacter,
} from './characters';
import { db, type Transaction } from './db/client';
import { campaignCharacters, campaigns } from './db/schema';
import type { Room } from './rooms';

export class LevelUpServiceError extends Error {
  readonly status: number;
  readonly errors?: string[];

  constructor(status: number, message: string, errors?: string[]) {
    super(message);
    this.name = 'LevelUpServiceError';
    this.status = status;
    this.errors = errors;
  }
}

type CharacterRow = typeof campaignCharacters.$inferSelect;
type Executor = typeof db | Transaction;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function rowProgression(row: CharacterRow): CharacterProgression {
  const progression = row.progression ?? createDefaultProgression();
  return {
    ...createDefaultProgression(),
    ...progression,
    traitMarks: progression.traitMarks ?? [],
    records: progression.records ?? [],
    pendingLevelUps: progression.pendingLevelUps ?? [],
  };
}

function rowDomainCards(row: CharacterRow): {
  loadout: string[];
  vault: string[];
} {
  const loadout =
    row.domainLoadoutIds && row.domainLoadoutIds.length > 0
      ? [...row.domainLoadoutIds]
      : [...(row.domainCardIds ?? [])];
  const vault = row.domainVaultIds ? [...row.domainVaultIds] : [];
  return { loadout, vault };
}

function levelUpStateFromRow(row: CharacterRow): LevelUpState {
  const progression = rowProgression(row);
  const cards = rowDomainCards(row);
  return {
    classId: row.classId,
    subclassId: row.subclassId,
    level: row.level,
    proficiency: row.proficiency,
    traits: row.traits,
    experiences: row.experiences,
    domainLoadoutIds: cards.loadout,
    domainVaultIds: cards.vault,
    progression,
  };
}

export async function triggerPartyLevelUp(
  campaignId: string,
): Promise<{ updated: number; characters: CampaignCharacter[] }> {
  const [campaign] = await db
    .select({ id: campaigns.id })
    .from(campaigns)
    .where(eq(campaigns.id, campaignId))
    .limit(1);
  if (!campaign) {
    throw new LevelUpServiceError(404, 'Campaign not found.');
  }

  const updatedIds: string[] = [];
  const now = new Date();
  await db.transaction(async (tx) => {
    const rows = await tx
      .select()
      .from(campaignCharacters)
      .where(eq(campaignCharacters.campaignId, campaignId))
      .for('update');
    for (const row of rows) {
      if (row.level >= MAX_LEVEL) continue;
      const progression = cloneProgression(rowProgression(row));
      const highest = Math.max(
        row.level,
        ...progression.pendingLevelUps,
      );
      const nextLevel = highest + 1;
      if (nextLevel > MAX_LEVEL) continue;
      progression.pendingLevelUps = Array.from(
        new Set([...progression.pendingLevelUps, nextLevel]),
      ).sort((left, right) => left - right);
      await tx
        .update(campaignCharacters)
        .set({ progression, updatedAt: now })
        .where(eq(campaignCharacters.id, row.id));
      updatedIds.push(row.id);
    }
    if (updatedIds.length > 0) {
      await tx
        .update(campaigns)
        .set({ updatedAt: now })
        .where(eq(campaigns.id, campaignId));
    }
  });

  const characters: CampaignCharacter[] = [];
  for (const id of updatedIds) {
    const character = await getCampaignCharacter(campaignId, id);
    if (character) characters.push(character);
  }
  return { updated: updatedIds.length, characters };
}

async function persistLevelUpResult(
  tx: Executor,
  row: CharacterRow,
  nextState: LevelUpState,
  now: Date,
): Promise<void> {
  const input: CharacterInput = {
    name: row.name,
    pronouns: row.pronouns,
    classId: row.classId,
    subclassId: row.subclassId,
    ancestryId: row.ancestryId,
    communityId: row.communityId,
    level: nextState.level,
    traits: nextState.traits,
    experiences: nextState.experiences,
    domainCardIds: Array.from(
      new Set([...nextState.domainLoadoutIds, ...nextState.domainVaultIds]),
    ),
    domainLoadoutIds: nextState.domainLoadoutIds,
    domainVaultIds: nextState.domainVaultIds,
    progression: nextState.progression,
    proficiency: nextState.proficiency,
    imageUrl: row.imageUrl,
  };
  const equipped = await loadEquippedItemsForCharacter(row.id, tx);
  const sheet = deriveCharacterSheet(input, equipped, {
    stressCurrent: row.stressCurrent,
  });
  const hpMax = sheet.hp.max;
  const stressMax = sheet.stress.max;

  await tx
    .update(campaignCharacters)
    .set({
      level: nextState.level,
      proficiency: nextState.proficiency,
      traits: nextState.traits,
      experiences: nextState.experiences,
      evasion: sheet.evasion,
      majorThreshold: sheet.damageThresholds.major,
      severeThreshold: sheet.damageThresholds.severe,
      hpCurrent: Math.min(row.hpCurrent, hpMax),
      hpMax,
      stressCurrent: Math.min(row.stressCurrent, stressMax),
      stressMax,
      hopeCurrent: Math.min(row.hopeCurrent, sheet.hope.max),
      hopeMax: sheet.hope.max,
      armorCurrent: Math.min(row.armorCurrent, sheet.armor.max),
      armorMax: sheet.armor.max,
      armorName: sheet.armor.name,
      equipment: sheet.equipment,
      domainCardIds: sheet.domainCardIds,
      domainLoadoutIds: sheet.domainLoadoutIds,
      domainVaultIds: sheet.domainVaultIds,
      progression: nextState.progression,
      updatedAt: now,
    })
    .where(eq(campaignCharacters.id, row.id));

  await tx
    .update(campaigns)
    .set({ updatedAt: now })
    .where(eq(campaigns.id, row.campaignId));
}

export async function cancelPendingLevelUp(
  campaignId: string,
  characterId: string,
): Promise<CampaignCharacter | null> {
  const now = new Date();
  const cancelled = await db.transaction(async (tx) => {
    const [row] = await tx
      .select()
      .from(campaignCharacters)
      .where(
        and(
          eq(campaignCharacters.id, characterId),
          eq(campaignCharacters.campaignId, campaignId),
        ),
      )
      .for('update');
    if (!row) return false;
    const progression = cloneProgression(rowProgression(row));
    if (progression.pendingLevelUps.length === 0) {
      throw new LevelUpServiceError(
        409,
        'No pending level-up to cancel.',
      );
    }
    const targetLevel =
      progression.pendingLevelUps[progression.pendingLevelUps.length - 1]!;
    if (progression.records.some((record) => record.level === targetLevel)) {
      throw new LevelUpServiceError(
        409,
        'That level-up has already been saved and cannot be cancelled.',
      );
    }
    progression.pendingLevelUps = progression.pendingLevelUps.slice(0, -1);
    await tx
      .update(campaignCharacters)
      .set({ progression, updatedAt: now })
      .where(eq(campaignCharacters.id, row.id));
    await tx
      .update(campaigns)
      .set({ updatedAt: now })
      .where(eq(campaigns.id, campaignId));
    return true;
  });
  if (!cancelled) return null;
  return getCampaignCharacter(campaignId, characterId);
}

export async function completeCharacterLevelUp(
  campaignId: string,
  characterId: string,
  choices: unknown,
  completedBy: 'player' | 'gm',
): Promise<CampaignCharacter | null> {
  const now = new Date();
  await db.transaction(async (tx) => {
    const [row] = await tx
      .select()
      .from(campaignCharacters)
      .where(
        and(
          eq(campaignCharacters.id, characterId),
          eq(campaignCharacters.campaignId, campaignId),
        ),
      )
      .for('update');
    if (!row) return;
    const state = levelUpStateFromRow(row);
    const equipped = await loadEquippedItemsForCharacter(row.id, tx);
    const resolution = resolveLevelUp(state, choices, {
      completedBy,
      completedAt: now.getTime(),
      maxDomainLoadout: maxDomainLoadoutForEquipped(equipped),
    });
    if (!resolution.ok || !resolution.state) {
      throw new LevelUpServiceError(
        422,
        resolution.errors[0] ?? 'Invalid level-up choices.',
        resolution.errors,
      );
    }
    await persistLevelUpResult(tx, row, resolution.state, now);
  });
  return getCampaignCharacter(campaignId, characterId);
}

export async function moveCharacterDomainCard(
  room: Room,
  characterId: string,
  input: unknown,
  actor: { gm: boolean; characterId: string | null },
): Promise<CampaignCharacter | null> {
  if (!room.campaignId) {
    throw new LevelUpServiceError(
      400,
      'This session is not linked to a campaign.',
    );
  }
  if (!actor.gm && actor.characterId !== characterId) {
    throw new LevelUpServiceError(
      403,
      "You can only manage your own character's domain cards.",
    );
  }
  if (!isRecord(input)) {
    throw new LevelUpServiceError(422, 'Domain card move is required.');
  }
  const cardId = typeof input.cardId === 'string' ? input.cardId.trim() : '';
  const direction = input.direction;
  if (!cardId) {
    throw new LevelUpServiceError(422, 'Choose a domain card.');
  }
  if (direction !== 'to-loadout' && direction !== 'to-vault') {
    throw new LevelUpServiceError(422, 'Invalid domain card move.');
  }

  const now = new Date();
  await db.transaction(async (tx) => {
    const [row] = await tx
      .select()
      .from(campaignCharacters)
      .where(
        and(
          eq(campaignCharacters.id, characterId),
          eq(campaignCharacters.campaignId, room.campaignId!),
        ),
      )
      .for('update');
    if (!row) return;
    const cards = rowDomainCards(row);
    const equipped = await loadEquippedItemsForCharacter(row.id, tx);
    let loadout = cards.loadout;
    let vault = cards.vault;
    let stressCurrent = row.stressCurrent;

    if (direction === 'to-vault') {
      if (!loadout.includes(cardId)) {
        throw new LevelUpServiceError(
          409,
          'That card is not in your loadout.',
        );
      }
      loadout = loadout.filter((id) => id !== cardId);
      if (!vault.includes(cardId)) vault = [...vault, cardId];
    } else {
      if (!vault.includes(cardId)) {
        throw new LevelUpServiceError(409, 'That card is not in your vault.');
      }
      const card = findCard(cardId);
      if (!card) {
        throw new LevelUpServiceError(404, 'Domain card not found.');
      }
      if (isPassiveDomainCard(cardId)) {
        throw new LevelUpServiceError(
          409,
          `${card.name} is a passive domain card and cannot be equipped.`,
        );
      }
      const maxLoadout = maxDomainLoadoutForEquipped(equipped);
      if (loadout.length >= maxLoadout) {
        throw new LevelUpServiceError(
          409,
          `Your loadout is already full (${maxLoadout} cards). Move a card to your vault first.`,
        );
      }
      const recallCost = card.recallCost;
      if (!room.rest && recallCost > 0) {
        if (stressCurrent + recallCost > row.stressMax) {
          throw new LevelUpServiceError(409, PANICKING_ERROR);
        }
        stressCurrent += recallCost;
      }
      vault = vault.filter((id) => id !== cardId);
      loadout = [...loadout, cardId];
    }

    const allCards = Array.from(new Set([...loadout, ...vault]));
    const nextRow = {
      ...row,
      domainLoadoutIds: loadout,
      domainVaultIds: vault,
      domainCardIds: allCards,
      stressCurrent,
    };
    const sheet = deriveCharacterSheetFromRow(nextRow, equipped, {
      stressCurrent,
    });
    const columns = derivedColumnsFromSheet(sheet);
    await tx
      .update(campaignCharacters)
      .set({
        domainLoadoutIds: loadout,
        domainVaultIds: vault,
        domainCardIds: allCards,
        stressCurrent: sheet.stress.current,
        ...columns,
        hpCurrent: Math.min(row.hpCurrent, columns.hpMax),
        armorCurrent: Math.min(row.armorCurrent, columns.armorMax),
        updatedAt: now,
      })
      .where(eq(campaignCharacters.id, row.id));
    await tx
      .update(campaigns)
      .set({ updatedAt: now })
      .where(eq(campaigns.id, row.campaignId));
  });

  return getCampaignCharacter(room.campaignId, characterId);
}


export async function setCharacterDomainCardChoice(
  room: Room,
  characterId: string,
  input: unknown,
  actor: { gm: boolean; characterId: string | null },
): Promise<CampaignCharacter | null> {
  if (!room.campaignId) {
    throw new LevelUpServiceError(
      400,
      'This session is not linked to a campaign.',
    );
  }
  if (!actor.gm && actor.characterId !== characterId) {
    throw new LevelUpServiceError(
      403,
      "You can only manage your own character's domain card choices.",
    );
  }
  if (!isRecord(input)) {
    throw new LevelUpServiceError(422, 'Domain card choice is required.');
  }
  const cardId = typeof input.cardId === 'string' ? input.cardId.trim() : '';
  if (!cardId) {
    throw new LevelUpServiceError(422, 'Choose a domain card.');
  }
  if (
    cardId !== VITALITY_CARD_ID &&
    cardId !== MASTER_OF_THE_CRAFT_CARD_ID
  ) {
    throw new LevelUpServiceError(
      422,
      'That domain card has no options to configure.',
    );
  }

  const now = new Date();
  await db.transaction(async (tx) => {
    const [row] = await tx
      .select()
      .from(campaignCharacters)
      .where(
        and(
          eq(campaignCharacters.id, characterId),
          eq(campaignCharacters.campaignId, room.campaignId!),
        ),
      )
      .for('update');
    if (!row) return;

    const cards = rowDomainCards(row);
    const allCards = Array.from(new Set([...cards.loadout, ...cards.vault]));
    if (!allCards.includes(cardId)) {
      throw new LevelUpServiceError(
        409,
        'You can only configure choices for an owned domain card.',
      );
    }
    if (cardId === VITALITY_CARD_ID && cards.loadout.includes(cardId)) {
      throw new LevelUpServiceError(
        409,
        'Vitality is a passive domain card and cannot be equipped.',
      );
    }

    const nextProgression = cloneProgression(rowProgression(row));
    let nextExperiences = cloneExperiences(row.experiences);

    if (cardId === VITALITY_CARD_ID) {
      const rawBenefits = input.benefits;
      if (!Array.isArray(rawBenefits)) {
        throw new LevelUpServiceError(
          422,
          'Choose exactly two Vitality benefits.',
        );
      }
      const unique = Array.from(new Set(rawBenefits));
      if (
        unique.length !== 2 ||
        unique.some(
          (benefit) =>
            typeof benefit !== 'string' ||
            !VITALITY_BENEFIT_OPTIONS.includes(benefit as VitalityBenefit),
        )
      ) {
        throw new LevelUpServiceError(
          422,
          'Choose exactly two Vitality benefits.',
        );
      }
      nextProgression.vitalityBenefits = VITALITY_BENEFIT_OPTIONS.filter(
        (benefit) => unique.includes(benefit),
      );
    } else {
      const indexesRaw = input.experienceIndexes;
      const amount = input.experienceAmount;
      if (!Array.isArray(indexesRaw)) {
        throw new LevelUpServiceError(
          422,
          'Choose which Experiences receive the Master of the Craft bonus.',
        );
      }
      const indexes = indexesRaw.map((value) => Number(value));
      if (
        indexes.some(
          (index) =>
            !Number.isInteger(index) ||
            index < 0 ||
            index >= nextExperiences.length,
        ) ||
        new Set(indexes).size !== indexes.length
      ) {
        throw new LevelUpServiceError(
          422,
          'Choose valid Experiences for Master of the Craft.',
        );
      }
      const validAmount =
        (indexes.length === 1 && amount === 3) ||
        (indexes.length === 2 && amount === 2);
      if (!validAmount) {
        throw new LevelUpServiceError(
          422,
          'Master of the Craft must grant +3 to one Experience or +2 to two Experiences.',
        );
      }
      const baseExperiences = stripExperienceBonusSource(
        nextExperiences,
        'master-of-the-craft',
      );
      nextExperiences = applyExperienceBonuses(
        baseExperiences,
        'master-of-the-craft',
        indexes.map((index) => ({ index, amount: amount as 2 | 3 })),
      );
    }

    const nextRow = {
      ...row,
      experiences: nextExperiences,
      progression: nextProgression,
    };
    const equipped = await loadEquippedItemsForCharacter(row.id, tx);
    const sheet = deriveCharacterSheetFromRow(nextRow, equipped);
    const columns = derivedColumnsFromSheet(sheet);
    await tx
      .update(campaignCharacters)
      .set({
        experiences: nextExperiences,
        progression: nextProgression,
        ...columns,
        hpCurrent: Math.min(row.hpCurrent, columns.hpMax),
        stressCurrent: Math.min(row.stressCurrent, columns.stressMax),
        armorCurrent: Math.min(row.armorCurrent, columns.armorMax),
        updatedAt: now,
      })
      .where(eq(campaignCharacters.id, row.id));
    await tx
      .update(campaigns)
      .set({ updatedAt: now })
      .where(eq(campaigns.id, row.campaignId));
  });

  return getCampaignCharacter(room.campaignId, characterId);
}
