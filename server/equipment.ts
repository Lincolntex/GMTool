import { and, eq, isNotNull } from 'drizzle-orm';
import {
  emptyEquippedItems,
  equipmentSlotForCatalogItem,
  equipmentSlotForInventoryItem,
  findArmorByName,
  findWeaponByName,
  resolveArmorDefinition,
  resolveWeaponDefinition,
} from '../src/shared/daggerheart';
import {
  PANICKING_ERROR as PROGRESSION_PANICKING_ERROR,
  tierForLevel,
} from '../src/shared/daggerheart/progression';
import type {
  CharacterEquipment,
  EquippedItemInfo,
  EquippedItems,
  EquipmentSlot,
} from '../src/shared/daggerheart';
import {
  inventoryCatalogDefaults,
  type InventoryItem,
} from '../src/shared/inventory';
import { db, type Transaction } from './db/client';
import {
  campaignCharacters,
  campaigns,
  inventoryItems,
} from './db/schema';
import type { Room } from './rooms';
import {
  deriveCharacterSheetFromRow,
  derivedColumnsFromSheet,
  enforceDomainLoadoutCap,
  type CharacterDerivedColumns,
  type CharacterRow,
} from './characterDerive';

export const PANICKING_ERROR = PROGRESSION_PANICKING_ERROR;
export const ARMOR_COMBAT_ERROR =
  'Armor cannot be equipped or unequipped while Combat is active.';
export const EQUIPPED_TRANSFER_ERROR =
  'Unequip this item before transferring it.';
export const EQUIPPED_DELETE_ERROR =
  'Unequip this item before deleting it.';

export interface EquipmentActor {
  gm: boolean;
  characterId: string | null;
}

export type EquippedCharacterDerivedColumns = CharacterDerivedColumns;

export class EquipmentServiceError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'EquipmentServiceError';
    this.status = status;
  }
}

type InventoryRow = typeof inventoryItems.$inferSelect;
type Executor = typeof db | Transaction;

function mapInventoryRow(row: InventoryRow): InventoryItem {
  return {
    id: row.id,
    campaignId: row.campaignId,
    characterId: row.characterId,
    name: row.name,
    description: row.description,
    catalogItemId: row.catalogItemId,
    customEquipment: row.customEquipment ?? null,
    equippedSlot: (row.equippedSlot as EquipmentSlot | null) ?? null,
    createdAt: row.createdAt.getTime(),
    updatedAt: row.updatedAt.getTime(),
  };
}

export function mapEquippedItems(rows: InventoryRow[]): EquippedItems {
  const equipped = emptyEquippedItems();
  for (const row of rows) {
    if (!row.equippedSlot) continue;
    if (!row.catalogItemId && !row.customEquipment) continue;
    const slot = row.equippedSlot as EquipmentSlot;
    const info: EquippedItemInfo = {
      itemId: row.id,
      name: row.name,
      catalogItemId: row.catalogItemId,
      customEquipment: row.customEquipment ?? null,
      slot,
    };
    if (slot === 'primary') equipped.primaryWeapon = info;
    else if (slot === 'secondary') equipped.secondaryWeapon = info;
    else equipped.armor = info;
  }
  return equipped;
}

export async function loadEquippedItemsForCharacter(
  characterId: string,
  executor: Executor = db,
): Promise<EquippedItems> {
  const rows = await executor
    .select()
    .from(inventoryItems)
    .where(
      and(
        eq(inventoryItems.characterId, characterId),
        isNotNull(inventoryItems.equippedSlot),
      ),
    );
  return mapEquippedItems(rows);
}

export async function loadEquippedItemsForCampaign(
  campaignId: string,
): Promise<Map<string, EquippedItems>> {
  const rows = await db
    .select()
    .from(inventoryItems)
    .where(
      and(
        eq(inventoryItems.campaignId, campaignId),
        isNotNull(inventoryItems.characterId),
        isNotNull(inventoryItems.equippedSlot),
      ),
    );

  const byCharacter = new Map<string, InventoryRow[]>();
  for (const row of rows) {
    if (!row.characterId) continue;
    const list = byCharacter.get(row.characterId) ?? [];
    list.push(row);
    byCharacter.set(row.characterId, list);
  }

  const result = new Map<string, EquippedItems>();
  for (const [characterId, characterRows] of byCharacter) {
    result.set(characterId, mapEquippedItems(characterRows));
  }
  return result;
}

export function deriveCharacterEquipmentColumns(
  row: CharacterRow,
  equipped: EquippedItems,
  options: { stressCurrent?: number } = {},
): EquippedCharacterDerivedColumns {
  const sheet = deriveCharacterSheetFromRow(row, equipped, options);
  return derivedColumnsFromSheet(sheet);
}

function requireCampaignId(room: Room): string {
  if (!room.campaignId) {
    throw new EquipmentServiceError(
      400,
      'This session is not linked to a campaign.',
    );
  }
  return room.campaignId;
}

async function resyncCharacterRow(
  executor: Executor,
  row: CharacterRow,
  equipped: EquippedItems,
  options: {
    armorCurrent?: number | 'full';
    stressCurrent?: number;
    now: Date;
    equipmentInitialized?: boolean;
    domainLoadoutIds?: string[];
    domainVaultIds?: string[];
    domainCardIds?: string[];
  },
): Promise<CharacterRow> {
  const nextStress = options.stressCurrent ?? row.stressCurrent;
  const deriveRow =
    options.domainLoadoutIds !== undefined ||
    options.domainVaultIds !== undefined ||
    options.domainCardIds !== undefined
      ? {
          ...row,
          domainLoadoutIds:
            options.domainLoadoutIds ?? row.domainLoadoutIds ?? [],
          domainVaultIds: options.domainVaultIds ?? row.domainVaultIds ?? [],
          domainCardIds: options.domainCardIds ?? row.domainCardIds ?? [],
        }
      : row;
  const columns = deriveCharacterEquipmentColumns(deriveRow, equipped, {
    stressCurrent: nextStress,
  });
  const armorCurrent =
    options.armorCurrent === 'full'
      ? columns.armorMax
      : options.armorCurrent ?? Math.min(row.armorCurrent, columns.armorMax);
  const [updated] = await executor
    .update(campaignCharacters)
    .set({
      ...columns,
      hpCurrent: Math.min(row.hpCurrent, columns.hpMax),
      stressCurrent: Math.min(Math.max(nextStress, 0), columns.stressMax),
      armorCurrent,
      ...(options.domainLoadoutIds !== undefined
        ? {
            domainLoadoutIds: options.domainLoadoutIds,
            domainVaultIds: options.domainVaultIds ?? [],
            domainCardIds: options.domainCardIds ?? [],
          }
        : {}),
      ...(options.equipmentInitialized === undefined
        ? {}
        : { equipmentInitialized: options.equipmentInitialized }),
      updatedAt: options.now,
    })
    .where(eq(campaignCharacters.id, row.id))
    .returning();

  if (!updated) {
    throw new EquipmentServiceError(404, 'Character not found.');
  }
  await executor
    .update(campaigns)
    .set({ updatedAt: options.now })
    .where(eq(campaigns.id, row.campaignId));

  return updated;
}

/**
 * Recalculates equipment display names and derived stats after an equipped
 * item's instance fields (like its name) change.
 */
export async function syncEquippedCharacterState(
  characterId: string,
): Promise<void> {
  const [row] = await db
    .select()
    .from(campaignCharacters)
    .where(eq(campaignCharacters.id, characterId))
    .limit(1);
  if (!row) return;

  const equipped = await loadEquippedItemsForCharacter(characterId);
  const capUpdate = enforceDomainLoadoutCap(row, equipped);
  const deriveRow = capUpdate
    ? {
        ...row,
        domainLoadoutIds: capUpdate.domainLoadoutIds,
        domainVaultIds: capUpdate.domainVaultIds,
        domainCardIds: capUpdate.domainCardIds,
      }
    : row;
  const columns = deriveCharacterEquipmentColumns(deriveRow, equipped);
  const now = new Date();
  await db.transaction(async (tx) => {
    await tx
      .update(campaignCharacters)
      .set({
        ...columns,
        hpCurrent: Math.min(row.hpCurrent, columns.hpMax),
        stressCurrent: Math.min(row.stressCurrent, columns.stressMax),
        armorCurrent: Math.min(row.armorCurrent, columns.armorMax),
        ...(capUpdate
          ? {
              domainLoadoutIds: capUpdate.domainLoadoutIds,
              domainVaultIds: capUpdate.domainVaultIds,
              domainCardIds: capUpdate.domainCardIds,
            }
          : {}),
        updatedAt: now,
      })
      .where(eq(campaignCharacters.id, row.id));
    await tx
      .update(campaigns)
      .set({ updatedAt: now })
      .where(eq(campaigns.id, row.campaignId));
  });
}

async function initializeCharacterEquipmentRow(
  tx: Transaction,
  row: CharacterRow,
): Promise<void> {
  const now = new Date();
  const equipment = row.equipment;
  const entries: Array<{ slot: EquipmentSlot; name: string }> = [
    { slot: 'primary', name: equipment?.primaryWeapon ?? '' },
    { slot: 'secondary', name: equipment?.secondaryWeapon ?? '' },
    { slot: 'armor', name: equipment?.armor ?? '' },
  ];
  const legacyPrimaryWeapon = equipment?.primaryWeapon
    ? findWeaponByName(equipment.primaryWeapon)
    : undefined;
  const legacyPrimaryIsTwoHanded =
    legacyPrimaryWeapon?.category === 'primary' &&
    legacyPrimaryWeapon.burden === 'two-handed';

  const itemRows: Array<typeof inventoryItems.$inferInsert> = [];
  for (const entry of entries) {
    const name = entry.name.trim();
    if (!name) continue;
    const catalog =
      entry.slot === 'armor'
        ? findArmorByName(name)
        : findWeaponByName(name);
    const validCatalog =
      catalog && equipmentSlotForCatalogItem(catalog.id) === entry.slot
        ? catalog
        : undefined;
    const defaults = validCatalog
      ? inventoryCatalogDefaults(validCatalog.id)
      : null;

    if (validCatalog && defaults) {
      itemRows.push({
        campaignId: row.campaignId,
        characterId: row.id,
        name: defaults.name,
        description: defaults.description,
        catalogItemId: validCatalog.id,
        equippedSlot:
          entry.slot === 'secondary' && legacyPrimaryIsTwoHanded
            ? null
            : entry.slot,
        createdAt: now,
        updatedAt: now,
      });
    } else {
      itemRows.push({
        campaignId: row.campaignId,
        characterId: row.id,
        name,
        description: 'Carried over from previous character equipment.',
        catalogItemId: null,
        equippedSlot: null,
        createdAt: now,
        updatedAt: now,
      });
    }
  }

  if (itemRows.length > 0) {
    await tx.insert(inventoryItems).values(itemRows);
  }

  const equippedRows = await tx
    .select()
    .from(inventoryItems)
    .where(
      and(
        eq(inventoryItems.characterId, row.id),
        isNotNull(inventoryItems.equippedSlot),
      ),
    );
  const equipped = mapEquippedItems(equippedRows);
  const columns = deriveCharacterEquipmentColumns(row, equipped);

  await resyncCharacterRow(tx, row, equipped, {
    now,
    armorCurrent: Math.min(row.armorCurrent, columns.armorMax),
    equipmentInitialized: true,
  });
}

/**
 * Recalculates dynamic sheet stats for every character at startup so changes
 * to ancestry, subclass, domain-card, or equipment automation reach existing
 * campaigns. Current vitals are preserved and clamped to the derived maxima.
 */
export async function resyncAllCharacterDerivedStats(): Promise<number> {
  const rows = await db.select().from(campaignCharacters);
  let updated = 0;
  const now = new Date();

  for (const row of rows) {
    const equipped = await loadEquippedItemsForCharacter(row.id);
    const capUpdate = enforceDomainLoadoutCap(row, equipped);
    const deriveRow = capUpdate
      ? {
          ...row,
          domainLoadoutIds: capUpdate.domainLoadoutIds,
          domainVaultIds: capUpdate.domainVaultIds,
          domainCardIds: capUpdate.domainCardIds,
        }
      : row;
    const sheet = deriveCharacterSheetFromRow(deriveRow, equipped);
    const columns = derivedColumnsFromSheet(sheet);
    const hpCurrent = Math.min(row.hpCurrent, columns.hpMax);
    const stressCurrent = Math.min(row.stressCurrent, columns.stressMax);
    const armorCurrent = Math.min(row.armorCurrent, columns.armorMax);
    const changed =
      row.hpMax !== columns.hpMax ||
      row.stressMax !== columns.stressMax ||
      row.evasion !== columns.evasion ||
      row.majorThreshold !== columns.majorThreshold ||
      row.severeThreshold !== columns.severeThreshold ||
      row.armorMax !== columns.armorMax ||
      row.armorName !== columns.armorName ||
      JSON.stringify(row.equipment) !== JSON.stringify(columns.equipment) ||
      Boolean(capUpdate) ||
      row.hpCurrent !== hpCurrent ||
      row.stressCurrent !== stressCurrent ||
      row.armorCurrent !== armorCurrent;
    if (!changed) continue;

    await db.transaction(async (tx) => {
      await tx
        .update(campaignCharacters)
        .set({
          ...columns,
          hpCurrent,
          stressCurrent,
          armorCurrent,
          ...(capUpdate
            ? {
                domainLoadoutIds: capUpdate.domainLoadoutIds,
                domainVaultIds: capUpdate.domainVaultIds,
                domainCardIds: capUpdate.domainCardIds,
              }
            : {}),
          updatedAt: now,
        })
        .where(eq(campaignCharacters.id, row.id));
      await tx
        .update(campaigns)
        .set({ updatedAt: now })
        .where(eq(campaigns.id, row.campaignId));
    });
    updated += 1;
  }

  return updated;
}

/**
 * Converts legacy character equipment strings into equipped inventory items
 * and recalculates derived stats. Safe to call at startup; only characters
 * that have not been initialized are processed.
 */
export async function initializePendingCharacterEquipment(): Promise<number> {
  const rows = await db
    .select()
    .from(campaignCharacters)
    .where(eq(campaignCharacters.equipmentInitialized, false));

  let initialized = 0;
  for (const row of rows) {
    await db.transaction(async (tx) => {
      const [locked] = await tx
        .select()
        .from(campaignCharacters)
        .where(eq(campaignCharacters.id, row.id))
        .for('update');
      if (!locked || locked.equipmentInitialized) return;
      await initializeCharacterEquipmentRow(tx, locked);
      initialized += 1;
    });
  }
  return initialized;
}

export async function equipInventoryItem(
  room: Room,
  itemId: string,
  actor: EquipmentActor,
): Promise<InventoryItem> {
  const campaignId = requireCampaignId(room);
  const now = new Date();

  return db.transaction(async (tx) => {
    const [item] = await tx
      .select()
      .from(inventoryItems)
      .where(
        and(
          eq(inventoryItems.id, itemId),
          eq(inventoryItems.campaignId, campaignId),
        ),
      )
      .limit(1);

    if (!item) {
      throw new EquipmentServiceError(
        404,
        'Item not found. The inventory may have changed.',
      );
    }
    if (!item.characterId) {
      throw new EquipmentServiceError(
        403,
        'Only items in a character inventory can be equipped.',
      );
    }
    if (!actor.gm && actor.characterId !== item.characterId) {
      throw new EquipmentServiceError(
        403,
        'You can only equip items from your own character inventory.',
      );
    }
    const slot = equipmentSlotForInventoryItem(item);
    if (!slot) {
      throw new EquipmentServiceError(
        422,
        'Only weapons and equipment can be equipped.',
      );
    }

    const [character] = await tx
      .select()
      .from(campaignCharacters)
      .where(
        and(
          eq(campaignCharacters.id, item.characterId),
          eq(campaignCharacters.campaignId, campaignId),
        ),
      )
      .for('update');
    if (!character) {
      throw new EquipmentServiceError(404, 'Character not found.');
    }

    const itemDefinition =
      slot === 'armor'
        ? resolveArmorDefinition(item)
        : resolveWeaponDefinition(item);
    const itemTier = itemDefinition?.tier ?? 1;
    const characterTier = tierForLevel(character.level);
    if (itemTier > characterTier) {
      throw new EquipmentServiceError(
        409,
        `Tier ${itemTier} equipment cannot be equipped by a Tier ${characterTier} character.`,
      );
    }

    const [lockedItem] = await tx
      .select()
      .from(inventoryItems)
      .where(
        and(
          eq(inventoryItems.id, itemId),
          eq(inventoryItems.campaignId, campaignId),
        ),
      )
      .for('update');
    if (!lockedItem) {
      throw new EquipmentServiceError(
        409,
        'Item not found. The inventory has been refreshed.',
      );
    }
    if (lockedItem.characterId !== character.id) {
      throw new EquipmentServiceError(
        409,
        'That item was already moved. The inventory has been refreshed.',
      );
    }
    if (lockedItem.equippedSlot) {
      return mapInventoryRow(lockedItem);
    }

    const equippingWeapon = slot !== 'armor';
    const equippingTwoHandedPrimary =
      slot === 'primary' &&
      resolveWeaponDefinition(lockedItem)?.burden === 'two-handed';

    if (slot === 'armor') {
      if (room.combat) {
        throw new EquipmentServiceError(409, ARMOR_COMBAT_ERROR);
      }
    }
    if (
      equippingWeapon &&
      room.combat &&
      character.stressCurrent >= character.stressMax
    ) {
      // Future character abilities, domain cards, or traits can adjust the
      // stress/combat equip rules here without rewriting the equip flow.
      throw new EquipmentServiceError(409, PANICKING_ERROR);
    }

    // Equipping a secondary weapon auto-unequips a two-handed primary...
    const equippingSecondaryAgainstTwoHandedPrimary =
      slot === 'secondary' &&
      (
        await tx
          .select({
            catalogItemId: inventoryItems.catalogItemId,
            customEquipment: inventoryItems.customEquipment,
            name: inventoryItems.name,
          })
          .from(inventoryItems)
          .where(
            and(
              eq(inventoryItems.characterId, character.id),
              eq(inventoryItems.equippedSlot, 'primary'),
            ),
          )
          .limit(1)
      ).some(
        (primary) =>
          resolveWeaponDefinition(primary)?.burden === 'two-handed',
      );

    await tx
      .update(inventoryItems)
      .set({ equippedSlot: null, updatedAt: now })
      .where(
        and(
          eq(inventoryItems.characterId, character.id),
          eq(inventoryItems.equippedSlot, slot),
        ),
      );

    // ...and equipping a two-handed primary auto-unequips a secondary weapon.
    if (equippingSecondaryAgainstTwoHandedPrimary) {
      await tx
        .update(inventoryItems)
        .set({ equippedSlot: null, updatedAt: now })
        .where(
          and(
            eq(inventoryItems.characterId, character.id),
            eq(inventoryItems.equippedSlot, 'primary'),
          ),
        );
    }

    if (equippingTwoHandedPrimary) {
      await tx
        .update(inventoryItems)
        .set({ equippedSlot: null, updatedAt: now })
        .where(
          and(
            eq(inventoryItems.characterId, character.id),
            eq(inventoryItems.equippedSlot, 'secondary'),
          ),
        );
    }

    const [updatedItem] = await tx
      .update(inventoryItems)
      .set({ equippedSlot: slot, updatedAt: now })
      .where(eq(inventoryItems.id, lockedItem.id))
      .returning();
    if (!updatedItem) {
      throw new EquipmentServiceError(500, 'Could not equip that item.');
    }

    const afterRows = await tx
      .select()
      .from(inventoryItems)
      .where(
        and(
          eq(inventoryItems.characterId, character.id),
          isNotNull(inventoryItems.equippedSlot),
        ),
      );
    const equipped = mapEquippedItems(afterRows);
    const stressCurrent =
      slot !== 'armor' && room.combat
        ? character.stressCurrent + 1
        : character.stressCurrent;
    const capUpdate = enforceDomainLoadoutCap(character, equipped);

    await resyncCharacterRow(tx, character, equipped, {
      now,
      armorCurrent: slot === 'armor' ? 'full' : undefined,
      stressCurrent,
      ...(capUpdate
        ? {
            domainLoadoutIds: capUpdate.domainLoadoutIds,
            domainVaultIds: capUpdate.domainVaultIds,
            domainCardIds: capUpdate.domainCardIds,
          }
        : {}),
    });

    return mapInventoryRow(updatedItem);
  });
}

export async function unequipInventoryItem(
  room: Room,
  itemId: string,
  actor: EquipmentActor,
): Promise<InventoryItem> {
  const campaignId = requireCampaignId(room);
  const now = new Date();

  return db.transaction(async (tx) => {
    const [item] = await tx
      .select()
      .from(inventoryItems)
      .where(
        and(
          eq(inventoryItems.id, itemId),
          eq(inventoryItems.campaignId, campaignId),
        ),
      )
      .limit(1);

    if (!item) {
      throw new EquipmentServiceError(
        404,
        'Item not found. The inventory may have changed.',
      );
    }
    if (!item.characterId) {
      throw new EquipmentServiceError(
        403,
        'Only items in a character inventory can be unequipped.',
      );
    }
    if (!actor.gm && actor.characterId !== item.characterId) {
      throw new EquipmentServiceError(
        403,
        'You can only unequip items from your own character inventory.',
      );
    }

    const [character] = await tx
      .select()
      .from(campaignCharacters)
      .where(
        and(
          eq(campaignCharacters.id, item.characterId),
          eq(campaignCharacters.campaignId, campaignId),
        ),
      )
      .for('update');
    if (!character) {
      throw new EquipmentServiceError(404, 'Character not found.');
    }

    const [lockedItem] = await tx
      .select()
      .from(inventoryItems)
      .where(
        and(
          eq(inventoryItems.id, itemId),
          eq(inventoryItems.campaignId, campaignId),
        ),
      )
      .for('update');
    if (!lockedItem) {
      throw new EquipmentServiceError(
        409,
        'Item not found. The inventory has been refreshed.',
      );
    }
    if (lockedItem.characterId !== character.id) {
      throw new EquipmentServiceError(
        409,
        'That item was already moved. The inventory has been refreshed.',
      );
    }
    if (!lockedItem.equippedSlot) {
      return mapInventoryRow(lockedItem);
    }
    if (lockedItem.equippedSlot === 'armor' && room.combat) {
      throw new EquipmentServiceError(409, ARMOR_COMBAT_ERROR);
    }

    const [updatedItem] = await tx
      .update(inventoryItems)
      .set({ equippedSlot: null, updatedAt: now })
      .where(eq(inventoryItems.id, lockedItem.id))
      .returning();
    if (!updatedItem) {
      throw new EquipmentServiceError(500, 'Could not unequip that item.');
    }

    const afterRows = await tx
      .select()
      .from(inventoryItems)
      .where(
        and(
          eq(inventoryItems.characterId, character.id),
          isNotNull(inventoryItems.equippedSlot),
        ),
      );
    const equipped = mapEquippedItems(afterRows);

    await resyncCharacterRow(tx, character, equipped, {
      now,
    });

    return mapInventoryRow(updatedItem);
  });
}


