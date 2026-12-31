import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import type {
  GridSettings,
  SceneBackground,
} from '../../src/shared/types';
import type {
  CharacterEquipment,
  CharacterExperience,
  CharacterProgression,
  CharacterTraits,
  CustomEquipmentDefinition,
} from '../../src/shared/daggerheart/types';

const PLAYER_SHAPES = [
  'circle',
  'square',
  'diamond',
  'hexagon',
  'star',
  'heart',
  'teardrop',
] as const;

const TOKEN_SHAPES = [
  ...PLAYER_SHAPES,
  'triangle-up',
  'triangle-down',
] as const;

export const tokenKindEnum = pgEnum('token_kind', [
  'player',
  'enemy',
  'npc',
]);

export const playerShapeEnum = pgEnum('player_shape', PLAYER_SHAPES);
export const tokenShapeEnum = pgEnum('token_shape', TOKEN_SHAPES);
export const roomStatusEnum = pgEnum('room_status', ['active', 'ended']);
export const spotlightModeEnum = pgEnum('spotlight_mode', ['players', 'gm']);
export const characterSourceEnum = pgEnum('character_source', ['gm', 'player']);

export const campaigns = pgTable(
  'campaigns',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    fear: integer('fear').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    check('campaigns_fear_check', sql`${table.fear} between 0 and 12`),
  ],
);

export const campaignScenes = pgTable(
  'campaign_scenes',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    campaignId: uuid('campaign_id')
      .notNull()
      .references(() => campaigns.id, { onDelete: 'cascade' }),
    position: integer('position').notNull(),
    title: text('title').notNull(),
    background: jsonb('background').$type<SceneBackground>().notNull(),
    grid: jsonb('grid').$type<GridSettings>(),
  },
  (table) => [
    uniqueIndex('campaign_scenes_position_unique').on(
      table.campaignId,
      table.position,
    ),
  ],
);

export const campaignTokens = pgTable(
  'campaign_tokens',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    sceneId: uuid('scene_id')
      .notNull()
      .references(() => campaignScenes.id, { onDelete: 'cascade' }),
    position: integer('position').notNull(),
    kind: tokenKindEnum('kind').notNull(),
    label: text('label').notNull(),
    color: text('color').notNull(),
    shape: tokenShapeEnum('shape').notNull(),
    cellCol: integer('cell_col'),
    cellRow: integer('cell_row'),
    hidden: boolean('hidden').notNull().default(false),
    adversaryId: text('adversary_id'),
    adversaryHpCurrent: integer('adversary_hp_current'),
    adversaryStressCurrent: integer('adversary_stress_current'),
  },
  (table) => [
    uniqueIndex('campaign_tokens_cell_unique')
      .on(table.sceneId, table.cellCol, table.cellRow)
      .where(sql`${table.cellCol} is not null`),
    check(
      'campaign_tokens_kind_check',
      sql`${table.kind} <> 'player'`,
    ),
    check(
      'campaign_tokens_cell_pair_check',
      sql`(${table.cellCol} is null) = (${table.cellRow} is null)`,
    ),
    check(
      'campaign_tokens_color_check',
      sql`${table.color} ~ '^#[0-9a-fA-F]{6}$'`,
    ),
    check(
      'campaign_tokens_adversary_id_check',
      sql`${table.adversaryId} is null or ${table.adversaryId} ~ '^adversary:[a-z0-9-]+$'`,
    ),
    check(
      'campaign_tokens_adversary_state_check',
      sql`(${table.adversaryId} is null and ${table.adversaryHpCurrent} is null and ${table.adversaryStressCurrent} is null) or (${table.adversaryId} is not null and ${table.adversaryHpCurrent} is not null and ${table.adversaryHpCurrent} >= 0 and (${table.adversaryStressCurrent} is null or ${table.adversaryStressCurrent} >= 0))`,
    ),
  ],
);

export const campaignCharacters = pgTable(
  'campaign_characters',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    campaignId: uuid('campaign_id')
      .notNull()
      .references(() => campaigns.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    pronouns: text('pronouns'),
    ruleset: text('ruleset').notNull(),
    classId: text('class_id').notNull(),
    subclassId: text('subclass_id').notNull(),
    ancestryId: text('ancestry_id').notNull(),
    communityId: text('community_id').notNull(),
    level: integer('level').notNull().default(1),
    proficiency: integer('proficiency').notNull().default(1),
    traits: jsonb('traits').$type<CharacterTraits>().notNull(),
    evasion: integer('evasion').notNull(),
    majorThreshold: integer('major_threshold').notNull().default(0),
    severeThreshold: integer('severe_threshold').notNull().default(0),
    hpCurrent: integer('hp_current').notNull(),
    hpMax: integer('hp_max').notNull(),
    stressCurrent: integer('stress_current').notNull(),
    stressMax: integer('stress_max').notNull(),
    hopeCurrent: integer('hope_current').notNull(),
    hopeMax: integer('hope_max').notNull(),
    armorCurrent: integer('armor_current').notNull(),
    armorMax: integer('armor_max').notNull(),
    armorName: text('armor_name').notNull(),
    goldHandfuls: integer('gold_handfuls').notNull().default(0),
    goldBags: integer('gold_bags').notNull().default(0),
    goldChests: integer('gold_chests').notNull().default(0),
    experiences: jsonb('experiences').$type<CharacterExperience[]>().notNull(),
    equipment: jsonb('equipment').$type<CharacterEquipment>().notNull(),
    domainCardIds: jsonb('domain_card_ids').$type<string[]>().notNull(),
    domainLoadoutIds: jsonb('domain_loadout_ids')
      .$type<string[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    domainVaultIds: jsonb('domain_vault_ids')
      .$type<string[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    progression: jsonb('progression')
      .$type<CharacterProgression>()
      .notNull()
      .default(
        sql`'{"version":1,"traitMarks":[],"records":[],"subclassRank":"foundation","multiclass":null,"pendingLevelUps":[]}'::jsonb`,
      ),
    imageUrl: text('image_url'),
    source: characterSourceEnum('source').notNull(),
    selectable: boolean('selectable').notNull().default(true),
    equipmentInitialized: boolean('equipment_initialized')
      .notNull()
      .default(false),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('campaign_characters_campaign_idx').on(table.campaignId),
    check(
      'campaign_characters_name_check',
      sql`char_length(${table.name}) between 1 and 60`,
    ),
    check(
      'campaign_characters_pronouns_check',
      sql`${table.pronouns} is null or char_length(${table.pronouns}) <= 40`,
    ),
    check(
      'campaign_characters_ruleset_check',
      sql`${table.ruleset} in ('core', 'hope-and-fear')`,
    ),
    check(
      'campaign_characters_level_check',
      sql`${table.level} between 1 and 10`,
    ),
    check(
      'campaign_characters_proficiency_check',
      sql`${table.proficiency} between 1 and 6`,
    ),
    check(
      'campaign_characters_image_url_check',
      sql`${table.imageUrl} is null or ${table.imageUrl} ~ '^/uploads/[0-9a-f-]{36}[.](png|jpg|webp)$'`,
    ),
    check(
      'campaign_characters_gold_check',
      sql`${table.goldHandfuls} between 0 and 9 and ${table.goldBags} between 0 and 9 and ${table.goldChests} between 0 and 9`,
    ),
  ],
);

export const inventoryItems = pgTable(
  'inventory_items',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    campaignId: uuid('campaign_id')
      .notNull()
      .references(() => campaigns.id, { onDelete: 'cascade' }),
    characterId: uuid('character_id').references(
      () => campaignCharacters.id,
      { onDelete: 'cascade' },
    ),
    name: text('name').notNull(),
    description: text('description').notNull(),
    catalogItemId: text('catalog_item_id'),
    customEquipment: jsonb('custom_equipment').$type<CustomEquipmentDefinition>(),
    equippedSlot: text('equipped_slot'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('inventory_items_campaign_idx').on(table.campaignId),
    index('inventory_items_character_idx').on(
      table.campaignId,
      table.characterId,
    ),
    uniqueIndex('inventory_items_equipped_slot_unique')
      .on(table.characterId, table.equippedSlot)
      .where(
        sql`${table.characterId} is not null and ${table.equippedSlot} is not null`,
      ),
    check(
      'inventory_items_name_check',
      sql`char_length(${table.name}) between 1 and 80`,
    ),
    check(
      'inventory_items_description_check',
      sql`char_length(${table.description}) between 1 and 2000`,
    ),
    check(
      'inventory_items_catalog_item_check',
      sql`${table.catalogItemId} is null or ${table.catalogItemId} ~ '^(weapon|armor):[a-z0-9-]+$'`,
    ),
    check(
      'inventory_items_equipped_slot_check',
      sql`${table.equippedSlot} is null or ${table.equippedSlot} in ('primary', 'secondary', 'armor')`,
    ),
    check(
      'inventory_items_equipped_character_check',
      sql`${table.equippedSlot} is null or (${table.characterId} is not null and (${table.catalogItemId} is not null or ${table.customEquipment} is not null))`,
    ),
  ],
);

export const rooms = pgTable(
  'rooms',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    campaignId: uuid('campaign_id').references(() => campaigns.id, {
      onDelete: 'set null',
    }),
    title: text('title').notNull(),
    pin: text('pin').notNull(),
    status: roomStatusEnum('status').notNull().default('active'),
    activeSceneIndex: integer('active_scene_index').notNull().default(0),
    gridVisible: boolean('grid_visible').notNull().default(false),
    spotlight: spotlightModeEnum('spotlight').notNull().default('players'),
    combat: boolean('combat').notNull().default(false),
    rest: boolean('rest').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    endedAt: timestamp('ended_at', { withTimezone: true }),
  },
  (table) => [
    uniqueIndex('rooms_one_active_unique')
      .on(table.status)
      .where(sql`${table.status} = 'active'`),
    check(
      'rooms_ended_at_check',
      sql`${table.status} = 'active' or ${table.endedAt} is not null`,
    ),
  ],
);

export const roomScenes = pgTable(
  'room_scenes',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    roomId: uuid('room_id')
      .notNull()
      .references(() => rooms.id, { onDelete: 'cascade' }),
    position: integer('position').notNull(),
    title: text('title').notNull(),
    background: jsonb('background').$type<SceneBackground>().notNull(),
    grid: jsonb('grid').$type<GridSettings>(),
  },
  (table) => [
    uniqueIndex('room_scenes_position_unique').on(
      table.roomId,
      table.position,
    ),
  ],
);

export const roomParticipants = pgTable(
  'room_participants',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    roomId: uuid('room_id')
      .notNull()
      .references(() => rooms.id, { onDelete: 'cascade' }),
    tokenHash: text('token_hash').notNull().unique(),
    name: text('name').notNull(),
    color: text('color').notNull(),
    shape: playerShapeEnum('shape').notNull(),
    joinedAt: timestamp('joined_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    characterId: uuid('character_id').references(
      () => campaignCharacters.id,
      { onDelete: 'set null' },
    ),
  },
  (table) => [
    uniqueIndex('room_participants_character_unique')
      .on(table.roomId, table.characterId)
      .where(sql`${table.characterId} is not null`),
    check(
      'room_participants_color_check',
      sql`${table.color} ~ '^#[0-9a-fA-F]{6}$'`,
    ),
  ],
);

export const roomTokens = pgTable(
  'room_tokens',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    sceneId: uuid('scene_id')
      .notNull()
      .references(() => roomScenes.id, { onDelete: 'cascade' }),
    position: integer('position').notNull(),
    kind: tokenKindEnum('kind').notNull(),
    label: text('label').notNull(),
    color: text('color').notNull(),
    shape: tokenShapeEnum('shape').notNull(),
    ownerParticipantId: uuid('owner_participant_id').references(
      () => roomParticipants.id,
      { onDelete: 'cascade' },
    ),
    cellCol: integer('cell_col'),
    cellRow: integer('cell_row'),
    hidden: boolean('hidden').notNull().default(false),
    campaignTokenId: uuid('campaign_token_id').references(
      () => campaignTokens.id,
      { onDelete: 'set null' },
    ),
    adversaryId: text('adversary_id'),
    adversaryHpCurrent: integer('adversary_hp_current'),
    adversaryStressCurrent: integer('adversary_stress_current'),
  },
  (table) => [
    uniqueIndex('room_tokens_visible_cell_unique')
      .on(table.sceneId, table.cellCol, table.cellRow)
      .where(sql`${table.cellCol} is not null and ${table.hidden} = false`),
    uniqueIndex('room_tokens_player_per_scene_unique')
      .on(table.sceneId, table.ownerParticipantId)
      .where(
        sql`${table.kind} = 'player' and ${table.ownerParticipantId} is not null`,
      ),
    check(
      'room_tokens_cell_pair_check',
      sql`(${table.cellCol} is null) = (${table.cellRow} is null)`,
    ),
    check(
      'room_tokens_player_owner_check',
      sql`${table.kind} <> 'player' or (${table.ownerParticipantId} is not null and ${table.hidden} = false)`,
    ),
    check(
      'room_tokens_gm_owner_check',
      sql`${table.kind} = 'player' or ${table.ownerParticipantId} is null`,
    ),
    check(
      'room_tokens_color_check',
      sql`${table.color} ~ '^#[0-9a-fA-F]{6}$'`,
    ),
    check(
      'room_tokens_campaign_token_check',
      sql`${table.kind} <> 'player' or ${table.campaignTokenId} is null`,
    ),
    check(
      'room_tokens_adversary_id_check',
      sql`${table.adversaryId} is null or ${table.adversaryId} ~ '^adversary:[a-z0-9-]+$'`,
    ),
    check(
      'room_tokens_adversary_state_check',
      sql`(${table.adversaryId} is null and ${table.adversaryHpCurrent} is null and ${table.adversaryStressCurrent} is null) or (${table.adversaryId} is not null and ${table.adversaryHpCurrent} is not null and ${table.adversaryHpCurrent} >= 0 and (${table.adversaryStressCurrent} is null or ${table.adversaryStressCurrent} >= 0))`,
    ),
  ],
);
