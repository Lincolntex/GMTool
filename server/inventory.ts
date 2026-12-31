import { and, asc, eq, isNull } from 'drizzle-orm';
import {
  GOLD_TRACK_KEYS,
  GOLD_TRACK_SLOTS,
  INVENTORY_DESCRIPTION_MAX,
  INVENTORY_NAME_MAX,
  findInventoryCatalogEntry,
  sortInventoryItems,
  type CharacterGold,
  type GoldTrackKey,
  type InventoryCharacterTab,
  type InventoryItem,
  type InventorySnapshot,
} from '../src/shared/inventory';
import {
  describeCustomEquipment,
  equipmentKindForCatalogItem,
  equipmentKindForInventoryItem,
  equipmentSlotForInventoryItem,
  parseCustomEquipmentInput,
} from '../src/shared/daggerheart';
import type {
  CustomEquipmentDefinition,
  EquipmentSlot,
} from '../src/shared/daggerheart/types';
import { db } from './db/client';
import { campaignCharacters, inventoryItems } from './db/schema';
import { EQUIPPED_DELETE_ERROR, EQUIPPED_TRANSFER_ERROR } from './equipment';
import type { Room } from './rooms';

export interface InventoryActor {
  gm: boolean;
  /** The actor's selected character, or null when no character is selected. */
  characterId: string | null;
}

export class InventoryServiceError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'InventoryServiceError';
    this.status = status;
  }
}

function mapItem(row: typeof inventoryItems.$inferSelect): InventoryItem {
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

function mapGold(row: {
  goldHandfuls: number;
  goldBags: number;
  goldChests: number;
}): CharacterGold {
  return {
    handfuls: row.goldHandfuls,
    bags: row.goldBags,
    chests: row.goldChests,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function cleanName(value: unknown): string {
  if (typeof value !== 'string') {
    throw new InventoryServiceError(422, 'Item name is required.');
  }
  const name = value.trim();
  if (!name) {
    throw new InventoryServiceError(422, 'Item name is required.');
  }
  if (name.length > INVENTORY_NAME_MAX) {
    throw new InventoryServiceError(
      422,
      `Item name must be ${INVENTORY_NAME_MAX} characters or fewer.`,
    );
  }
  return name;
}

function cleanDescription(value: unknown): string {
  if (typeof value !== 'string') {
    throw new InventoryServiceError(422, 'Item description is required.');
  }
  const description = value.trim();
  if (!description) {
    throw new InventoryServiceError(422, 'Item description is required.');
  }
  if (description.length > INVENTORY_DESCRIPTION_MAX) {
    throw new InventoryServiceError(
      422,
      `Item description must be ${INVENTORY_DESCRIPTION_MAX} characters or fewer.`,
    );
  }
  return description;
}

function cleanCatalogItemId(value: unknown): string | null {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value !== 'string' || !findInventoryCatalogEntry(value)) {
    throw new InventoryServiceError(422, 'Unknown catalog item.');
  }
  return value;
}

function cleanCustomEquipment(value: unknown): CustomEquipmentDefinition {
  const parsed = parseCustomEquipmentInput(value);
  if (!parsed.definition) {
    throw new InventoryServiceError(
      422,
      parsed.errors[0] ?? 'Invalid weapon or equipment data.',
    );
  }
  return parsed.definition;
}

function requireCampaignId(room: Room): string {
  if (!room.campaignId) {
    throw new InventoryServiceError(
      400,
      'This session is not linked to a campaign.',
    );
  }
  return room.campaignId;
}

function requireGmActor(actor: InventoryActor, action: string): void {
  if (!actor.gm) {
    throw new InventoryServiceError(403, `Only the GM can ${action}.`);
  }
}

async function findCharacterInCampaign(
  campaignId: string,
  characterId: string,
): Promise<{
  id: string;
  name: string;
  imageUrl: string | null;
  goldHandfuls: number;
  goldBags: number;
  goldChests: number;
} | null> {
  const [row] = await db
    .select({
      id: campaignCharacters.id,
      name: campaignCharacters.name,
      imageUrl: campaignCharacters.imageUrl,
      goldHandfuls: campaignCharacters.goldHandfuls,
      goldBags: campaignCharacters.goldBags,
      goldChests: campaignCharacters.goldChests,
    })
    .from(campaignCharacters)
    .where(
      and(
        eq(campaignCharacters.id, characterId),
        eq(campaignCharacters.campaignId, campaignId),
      ),
    )
    .limit(1);
  return row ?? null;
}

async function requireCharacterInCampaign(
  campaignId: string,
  characterId: string,
): Promise<{ id: string; name: string; imageUrl: string | null }> {
  const character = await findCharacterInCampaign(campaignId, characterId);
  if (!character) {
    throw new InventoryServiceError(404, 'Character not found.');
  }
  return character;
}

async function findItemInCampaign(
  campaignId: string,
  itemId: string,
): Promise<InventoryItem | null> {
  const [row] = await db
    .select()
    .from(inventoryItems)
    .where(
      and(
        eq(inventoryItems.id, itemId),
        eq(inventoryItems.campaignId, campaignId),
      ),
    )
    .limit(1);
  return row ? mapItem(row) : null;
}

export async function listRoomInventory(
  room: Room,
  actor: InventoryActor,
): Promise<InventorySnapshot> {
  const campaignId = room.campaignId;
  if (!campaignId) {
    return {
      party: [],
      characters: [],
      selfCharacterId: actor.gm ? null : actor.characterId,
      isGm: actor.gm,
    };
  }

  const itemRows = await db
    .select()
    .from(inventoryItems)
    .where(eq(inventoryItems.campaignId, campaignId))
    .orderBy(asc(inventoryItems.name), asc(inventoryItems.createdAt));
  const items = itemRows.map(mapItem);
  const party = sortInventoryItems(
    items.filter((item) => item.characterId === null),
  );

  if (!actor.gm) {
    if (!actor.characterId) {
      return { party, characters: [], selfCharacterId: null, isGm: false };
    }

    const character = await findCharacterInCampaign(
      campaignId,
      actor.characterId,
    );
    if (!character) {
      return { party, characters: [], selfCharacterId: null, isGm: false };
    }

    const assignments = new Map<
      string,
      { participantId: string; participantName: string }
    >();
    for (const participant of room.participants.values()) {
      if (participant.character) {
        assignments.set(participant.character.id, {
          participantId: participant.id,
          participantName: participant.name,
        });
      }
    }

    const tab: InventoryCharacterTab = {
      id: character.id,
      name: character.name,
      imageUrl: character.imageUrl,
      gold: mapGold(character),
      assignedTo: assignments.get(character.id) ?? null,
      items: sortInventoryItems(
        items.filter((item) => item.characterId === character.id),
      ),
    };
    return {
      party,
      characters: [tab],
      selfCharacterId: character.id,
      isGm: false,
    };
  }

  const characterRows = await db
    .select({
      id: campaignCharacters.id,
      name: campaignCharacters.name,
      imageUrl: campaignCharacters.imageUrl,
      goldHandfuls: campaignCharacters.goldHandfuls,
      goldBags: campaignCharacters.goldBags,
      goldChests: campaignCharacters.goldChests,
    })
    .from(campaignCharacters)
    .where(eq(campaignCharacters.campaignId, campaignId))
    .orderBy(asc(campaignCharacters.createdAt), asc(campaignCharacters.name));

  const assignments = new Map<
    string,
    { participantId: string; participantName: string }
  >();
  for (const participant of room.participants.values()) {
    if (participant.character) {
      assignments.set(participant.character.id, {
        participantId: participant.id,
        participantName: participant.name,
      });
    }
  }

  return {
    party,
    characters: characterRows.map((character) => ({
      id: character.id,
      name: character.name,
      imageUrl: character.imageUrl,
      gold: mapGold(character),
      assignedTo: assignments.get(character.id) ?? null,
      items: sortInventoryItems(
        items.filter((item) => item.characterId === character.id),
      ),
    })),
    selfCharacterId: null,
    isGm: true,
  };
}

export async function updateInventoryCharacterGold(
  room: Room,
  characterId: string,
  stat: unknown,
  current: unknown,
  actor: InventoryActor,
): Promise<CharacterGold> {
  const campaignId = requireCampaignId(room);
  if (!actor.gm && actor.characterId !== characterId) {
    throw new InventoryServiceError(
      403,
      "You can only update your own character's gold.",
    );
  }
  await requireCharacterInCampaign(campaignId, characterId);
  if (
    typeof stat !== 'string' ||
    !GOLD_TRACK_KEYS.includes(stat as GoldTrackKey)
  ) {
    throw new InventoryServiceError(422, 'Invalid gold denomination.');
  }
  const denomination = stat as GoldTrackKey;
  const value = typeof current === 'number' ? current : Number.NaN;
  if (
    !Number.isInteger(value) ||
    value < 0 ||
    value > GOLD_TRACK_SLOTS
  ) {
    throw new InventoryServiceError(
      422,
      `Gold ${denomination} must be a whole number between 0 and ${GOLD_TRACK_SLOTS}.`,
    );
  }
  const goldValues =
    denomination === 'handfuls'
      ? { goldHandfuls: value }
      : denomination === 'bags'
        ? { goldBags: value }
        : { goldChests: value };
  const [row] = await db
    .update(campaignCharacters)
    .set({ ...goldValues, updatedAt: new Date() })
    .where(
      and(
        eq(campaignCharacters.id, characterId),
        eq(campaignCharacters.campaignId, campaignId),
      ),
    )
    .returning({
      goldHandfuls: campaignCharacters.goldHandfuls,
      goldBags: campaignCharacters.goldBags,
      goldChests: campaignCharacters.goldChests,
    });
  if (!row) {
    throw new InventoryServiceError(404, 'Character not found.');
  }
  return mapGold(row);
}

export async function createInventoryItem(
  room: Room,
  input: unknown,
  actor: InventoryActor,
): Promise<InventoryItem> {
  requireGmActor(actor, 'add inventory items');
  const campaignId = requireCampaignId(room);
  if (!isRecord(input)) {
    throw new InventoryServiceError(422, 'Invalid inventory item.');
  }

  const rawCharacterId = input.characterId;
  let characterId: string | null = null;
  if (rawCharacterId !== null && rawCharacterId !== undefined) {
    if (typeof rawCharacterId !== 'string' || !rawCharacterId) {
      throw new InventoryServiceError(422, 'Invalid inventory target.');
    }
    await requireCharacterInCampaign(campaignId, rawCharacterId);
    characterId = rawCharacterId;
  }

  const name = cleanName(input.name);
  const catalogItemId = cleanCatalogItemId(input.catalogItemId);
  const hasCustomEquipment =
    input.customEquipment !== undefined && input.customEquipment !== null;
  let customEquipment: CustomEquipmentDefinition | null = null;
  let description: string;
  if (hasCustomEquipment) {
    customEquipment = cleanCustomEquipment(input.customEquipment);
    if (catalogItemId) {
      const catalogKind = equipmentKindForCatalogItem(catalogItemId);
      if (catalogKind !== customEquipment.kind) {
        throw new InventoryServiceError(
          422,
          'Equipment type does not match the selected catalog item.',
        );
      }
    }
    description = describeCustomEquipment(customEquipment);
  } else {
    description = cleanDescription(input.description);
  }
  const now = new Date();

  const [row] = await db
    .insert(inventoryItems)
    .values({
      campaignId,
      characterId,
      name,
      description,
      catalogItemId,
      customEquipment,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  if (!row) {
    throw new InventoryServiceError(
      500,
      'Could not create the inventory item.',
    );
  }
  return mapItem(row);
}

export async function updateInventoryItem(
  room: Room,
  itemId: string,
  input: unknown,
  actor: InventoryActor,
): Promise<InventoryItem> {
  requireGmActor(actor, 'edit inventory items');
  const campaignId = requireCampaignId(room);
  if (!isRecord(input)) {
    throw new InventoryServiceError(422, 'Invalid inventory item.');
  }

  const [existingRow] = await db
    .select()
    .from(inventoryItems)
    .where(
      and(
        eq(inventoryItems.id, itemId),
        eq(inventoryItems.campaignId, campaignId),
      ),
    )
    .limit(1);
  if (!existingRow) {
    throw new InventoryServiceError(
      404,
      'Item not found. The inventory may have changed.',
    );
  }
  const existing = mapItem(existingRow);
  const name = cleanName(input.name);
  const hasStructuredInput =
    input.customEquipment !== undefined && input.customEquipment !== null;
  const usesStructuredForm =
    existing.customEquipment !== null || hasStructuredInput;

  if (usesStructuredForm) {
    if (!hasStructuredInput) {
      throw new InventoryServiceError(
        422,
        'Structured weapon or equipment data is required to edit this item.',
      );
    }
    const customEquipment = cleanCustomEquipment(input.customEquipment);
    const existingKind = equipmentKindForInventoryItem(existing);
    if (!existingKind) {
      throw new InventoryServiceError(
        422,
        'Item type cannot be changed when editing.',
      );
    }
    if (customEquipment.kind !== existingKind) {
      throw new InventoryServiceError(
        422,
        'Equipment type cannot be changed when editing.',
      );
    }
    const nextSlot = equipmentSlotForInventoryItem({
      catalogItemId: existing.catalogItemId,
      customEquipment,
    });
    if (existing.equippedSlot && nextSlot !== existing.equippedSlot) {
      throw new InventoryServiceError(
        409,
        'Unequip this item before changing its equipment type.',
      );
    }
    const description = describeCustomEquipment(customEquipment);
    const now = new Date();
    return db.transaction(async (tx) => {
      const [row] = await tx
        .update(inventoryItems)
        .set({ name, description, customEquipment, updatedAt: now })
        .where(
          and(
            eq(inventoryItems.id, itemId),
            eq(inventoryItems.campaignId, campaignId),
          ),
        )
        .returning();
      if (!row) {
        throw new InventoryServiceError(
          404,
          'Item not found. The inventory may have changed.',
        );
      }
      // Editing an equipped primary weapon into a two-handed weapon follows
      // the same auto-unequip rule as equipping one.
      if (
        row.equippedSlot === 'primary' &&
        customEquipment.kind === 'weapon' &&
        customEquipment.burden === 'two-handed' &&
        row.characterId
      ) {
        await tx
          .update(inventoryItems)
          .set({ equippedSlot: null, updatedAt: now })
          .where(
            and(
              eq(inventoryItems.characterId, row.characterId),
              eq(inventoryItems.equippedSlot, 'secondary'),
            ),
          );
      }
      return mapItem(row);
    });
  }

  const description = cleanDescription(input.description);
  const [row] = await db
    .update(inventoryItems)
    .set({ name, description, updatedAt: new Date() })
    .where(
      and(
        eq(inventoryItems.id, itemId),
        eq(inventoryItems.campaignId, campaignId),
      ),
    )
    .returning();

  if (!row) {
    throw new InventoryServiceError(
      404,
      'Item not found. The inventory may have changed.',
    );
  }
  return mapItem(row);
}

export async function deleteInventoryItem(
  room: Room,
  itemId: string,
  actor: InventoryActor,
): Promise<InventoryItem> {
  const campaignId = requireCampaignId(room);
  const item = await findItemInCampaign(campaignId, itemId);
  if (!item) {
    throw new InventoryServiceError(
      404,
      'Item not found. The inventory may have changed.',
    );
  }

  if (!actor.gm) {
    if (item.characterId === null) {
      throw new InventoryServiceError(
        403,
        'Only the GM can delete items from Party inventory.',
      );
    }
    if (!actor.characterId || item.characterId !== actor.characterId) {
      throw new InventoryServiceError(
        403,
        'You can only delete items from your own character inventory.',
      );
    }
  }
  if (item.equippedSlot) {
    throw new InventoryServiceError(409, EQUIPPED_DELETE_ERROR);
  }

  const [row] = await db
    .delete(inventoryItems)
    .where(
      and(
        eq(inventoryItems.id, itemId),
        eq(inventoryItems.campaignId, campaignId),
        isNull(inventoryItems.equippedSlot),
      ),
    )
    .returning();

  if (!row) {
    throw new InventoryServiceError(
      409,
      'That item was already removed or equipped. The inventory has been refreshed.',
    );
  }
  return mapItem(row);
}

export async function transferInventoryItem(
  room: Room,
  itemId: string,
  input: unknown,
  actor: InventoryActor,
): Promise<InventoryItem> {
  const campaignId = requireCampaignId(room);
  if (!isRecord(input) || !Object.hasOwn(input, 'characterId')) {
    throw new InventoryServiceError(422, 'Choose where to transfer the item.');
  }

  const rawDestination = input.characterId;
  let destinationId: string | null;
  if (rawDestination === null) {
    destinationId = null;
  } else if (typeof rawDestination === 'string' && rawDestination) {
    destinationId = rawDestination;
  } else {
    throw new InventoryServiceError(422, 'Choose where to transfer the item.');
  }

  if (destinationId !== null) {
    // Players may only target their own selected character. This check runs
    // before revealing whether a random character id exists.
    if (!actor.gm) {
      if (!actor.characterId) {
        throw new InventoryServiceError(
          403,
          'Select a character before transferring items.',
        );
      }
      if (destinationId !== actor.characterId) {
        throw new InventoryServiceError(
          403,
          'You can only transfer items to your own character.',
        );
      }
    }
    await requireCharacterInCampaign(campaignId, destinationId);
  }

  const item = await findItemInCampaign(campaignId, itemId);
  if (!item) {
    throw new InventoryServiceError(
      404,
      'Item not found. It may have been moved or deleted; the inventory has been refreshed.',
    );
  }

  if (item.equippedSlot) {
    throw new InventoryServiceError(409, EQUIPPED_TRANSFER_ERROR);
  }

  if (item.characterId === destinationId) {
    throw new InventoryServiceError(
      409,
      destinationId === null
        ? 'Item is already in Party inventory.'
        : 'Item is already in that inventory.',
    );
  }

  if (!actor.gm) {
    if (!actor.characterId) {
      throw new InventoryServiceError(
        403,
        'Select a character before transferring items.',
      );
    }
    if (item.characterId !== null && item.characterId !== actor.characterId) {
      throw new InventoryServiceError(
        403,
        'You can only transfer items between Party inventory and your own character.',
      );
    }
  }

  if (
    item.characterId !== null &&
    destinationId !== null &&
    item.characterId !== destinationId
  ) {
    throw new InventoryServiceError(
      409,
      'Transfer the item to Party inventory before moving it to another character.',
    );
  }

  const sourceCondition =
    item.characterId === null
      ? isNull(inventoryItems.characterId)
      : eq(inventoryItems.characterId, item.characterId);

  const [row] = await db
    .update(inventoryItems)
    .set({ characterId: destinationId, updatedAt: new Date() })
    .where(
      and(
        eq(inventoryItems.id, itemId),
        eq(inventoryItems.campaignId, campaignId),
        sourceCondition,
        isNull(inventoryItems.equippedSlot),
      ),
    )
    .returning();

  if (!row) {
    throw new InventoryServiceError(
      409,
      'That item was already moved, removed, or equipped. The inventory has been refreshed.',
    );
  }
  return mapItem(row);
}
