import { deriveCharacterSheet } from '../src/shared/daggerheart/derive';
import { maxDomainLoadoutForEquipped } from '../src/shared/daggerheart/equipment';
import { createDefaultProgression } from '../src/shared/daggerheart/progression';
import type {
  CharacterInput,
  CharacterProgression,
  EquippedItems,
} from '../src/shared/daggerheart/types';
import type { campaignCharacters } from './db/schema';

export type CharacterRow = typeof campaignCharacters.$inferSelect;

export function storedProgressionFromRow(
  row: Pick<CharacterRow, 'progression'>,
): CharacterProgression {
  const progression = row.progression ?? createDefaultProgression();
  return {
    ...createDefaultProgression(),
    ...progression,
    traitMarks: progression.traitMarks ?? [],
    records: progression.records ?? [],
    pendingLevelUps: progression.pendingLevelUps ?? [],
    vitalityBenefits: progression.vitalityBenefits ?? [],
  };
}

export function rowDomainCards(row: Pick<CharacterRow, 'domainCardIds' | 'domainLoadoutIds' | 'domainVaultIds'>): {
  loadout: string[];
  vault: string[];
  all: string[];
} {
  const loadout =
    row.domainLoadoutIds && row.domainLoadoutIds.length > 0
      ? [...row.domainLoadoutIds]
      : [...(row.domainCardIds ?? [])];
  const vault = row.domainVaultIds ? [...row.domainVaultIds] : [];
  return {
    loadout,
    vault,
    all: Array.from(new Set([...loadout, ...vault])),
  };
}

export interface DomainLoadoutCapUpdate {
  domainLoadoutIds: string[];
  domainVaultIds: string[];
  domainCardIds: string[];
  movedToVaultIds: string[];
}

/**
 * When equipped modifiers reduce the loadout cap (Attuned armor), move the
 * last loadout card(s) to the vault so play can continue without blocking the
 * equipment change.
 */
export function enforceDomainLoadoutCap(
  row: Pick<
    CharacterRow,
    'domainCardIds' | 'domainLoadoutIds' | 'domainVaultIds'
  >,
  equipped: EquippedItems,
): DomainLoadoutCapUpdate | null {
  const cards = rowDomainCards(row);
  const maxLoadout = maxDomainLoadoutForEquipped(equipped);
  if (cards.loadout.length <= maxLoadout) return null;
  const movedToVaultIds = cards.loadout.slice(maxLoadout);
  const domainLoadoutIds = cards.loadout.slice(0, maxLoadout);
  const domainVaultIds = [...cards.vault, ...movedToVaultIds];
  return {
    domainLoadoutIds,
    domainVaultIds,
    domainCardIds: Array.from(new Set([...domainLoadoutIds, ...domainVaultIds])),
    movedToVaultIds,
  };
}

export function characterInputFromRow(row: CharacterRow): CharacterInput {
  const cards = rowDomainCards(row);
  return {
    name: row.name,
    pronouns: row.pronouns,
    classId: row.classId,
    subclassId: row.subclassId,
    ancestryId: row.ancestryId,
    communityId: row.communityId,
    level: row.level,
    traits: row.traits,
    experiences: row.experiences,
    domainCardIds: cards.all,
    equipment: row.equipment ?? undefined,
    domainLoadoutIds: cards.loadout,
    domainVaultIds: cards.vault,
    progression: storedProgressionFromRow(row),
    proficiency: row.proficiency,
    imageUrl: row.imageUrl,
  };
}

export function deriveCharacterSheetFromRow(
  row: CharacterRow,
  equipped: EquippedItems,
  options: { stressCurrent?: number } = {},
) {
  return deriveCharacterSheet(characterInputFromRow(row), equipped, {
    stressCurrent: options.stressCurrent ?? row.stressCurrent,
  });
}

export interface CharacterDerivedColumns {
  hpMax: number;
  stressMax: number;
  evasion: number;
  majorThreshold: number;
  severeThreshold: number;
  armorMax: number;
  armorName: string;
  equipment: CharacterInput['equipment'];
}

export function derivedColumnsFromSheet(
  sheet: ReturnType<typeof deriveCharacterSheet>,
): CharacterDerivedColumns {
  return {
    hpMax: sheet.hp.max,
    stressMax: sheet.stress.max,
    evasion: sheet.evasion,
    majorThreshold: sheet.damageThresholds.major,
    severeThreshold: sheet.damageThresholds.severe,
    armorMax: sheet.armor.max,
    armorName: sheet.armor.name,
    equipment: sheet.equipment,
  };
}
