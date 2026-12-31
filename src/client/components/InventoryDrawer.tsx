import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { Backpack } from '@phosphor-icons/react';
import {
  CUSTOM_EQUIPMENT_DESCRIPTION_MAX,
  EQUIPMENT_STAT_MAX,
  EQUIPMENT_STAT_MIN,
  EQUIPMENT_TIERS,
  WEAPON_DAMAGE_DICE,
  WEAPON_RANGES,
  customEquipmentFromCatalogItem,
  listEquipmentFeaturesForKind,
  parseEquipmentFeature,
  type CustomEquipmentDefinition,
  type WeaponBurden,
  type WeaponCategory,
  type WeaponDamageDie,
  type WeaponDamageType,
  type WeaponRange,
} from '../../shared/daggerheart';
import type {
  CharacterTrait,
  EquipmentTier,
} from '../../shared/daggerheart/types';
import {
  EMPTY_GOLD,
  GOLD_TRACK_SLOTS,
  INVENTORY_DESCRIPTION_MAX,
  INVENTORY_NAME_MAX,
  findInventoryCatalogEntry,
  inventoryCatalogDefaults,
  isEquippableInventoryItem,
  listInventoryCatalogEntries,
  type CharacterGold,
  type GoldTrackKey,
  type InventoryCatalogEntry,
  type InventoryItem,
  type InventorySnapshot,
} from '../../shared/inventory';
import type { PublicParticipant, PublicRoom, Role } from '../../shared/types';
import { ApiError, api } from '../lib/api';
import { participantApi } from '../lib/participantApi';
import { getParticipantToken } from '../lib/storage';

interface InventoryDrawerProps {
  role: Role;
  room: PublicRoom;
  selfId: string | null;
  selfCharacterId: string | null;
  charactersVersion: number;
  inventoryVersion: number;
}

type PlayerTab = 'character' | 'party';

type StructuredTab = 'weapon' | 'armor';
type FormTab = 'item' | StructuredTab;

interface WeaponFormFields {
  tier: EquipmentTier;
  category: WeaponCategory;
  trait: CharacterTrait;
  range: WeaponRange;
  damageDie: WeaponDamageDie;
  damageModifier: string;
  damageType: WeaponDamageType;
  burden: WeaponBurden;
  feature: string;
  description: string;
}

interface ArmorFormFields {
  tier: EquipmentTier;
  armorScore: string;
  majorThreshold: string;
  severeThreshold: string;
  evasionModifier: string;
  feature: string;
  description: string;
}

type ItemFormState =
  | {
      mode: 'create';
      tab: 'item';
      characterId: string | null;
      catalogItemId: null;
      catalogName: null;
      name: string;
      description: string;
    }
  | {
      mode: 'create';
      tab: 'weapon';
      characterId: string | null;
      catalogItemId: string | null;
      catalogName: string | null;
      name: string;
      weapon: WeaponFormFields;
    }
  | {
      mode: 'create';
      tab: 'armor';
      characterId: string | null;
      catalogItemId: string | null;
      catalogName: string | null;
      name: string;
      armor: ArmorFormFields;
    }
  | {
      mode: 'edit';
      itemId: string;
      tab: 'item';
      catalogItemId: string | null;
      name: string;
      description: string;
    }
  | {
      mode: 'edit';
      itemId: string;
      tab: 'weapon';
      catalogItemId: string | null;
      name: string;
      weapon: WeaponFormFields;
    }
  | {
      mode: 'edit';
      itemId: string;
      tab: 'armor';
      catalogItemId: string | null;
      name: string;
      armor: ArmorFormFields;
    };

const CATALOG_ENTRIES = listInventoryCatalogEntries();
const WEAPON_FEATURES = listEquipmentFeaturesForKind('weapon');
const ARMOR_FEATURES = listEquipmentFeaturesForKind('armor');

const CHARACTER_TRAIT_OPTIONS: Array<{ value: CharacterTrait; label: string }> = [
  { value: 'agility', label: 'Agility' },
  { value: 'strength', label: 'Strength' },
  { value: 'finesse', label: 'Finesse' },
  { value: 'instinct', label: 'Instinct' },
  { value: 'presence', label: 'Presence' },
  { value: 'knowledge', label: 'Knowledge' },
];

const DAMAGE_TYPE_OPTIONS: Array<{ value: WeaponDamageType; label: string }> = [
  { value: 'physical', label: 'Physical' },
  { value: 'magic', label: 'Magic' },
  { value: 'physical-or-magic', label: 'Physical / Magic' },
];

function defaultWeaponFields(): WeaponFormFields {
  return {
    tier: 1,
    category: 'primary',
    trait: 'agility',
    range: 'Melee',
    damageDie: 'd8',
    damageModifier: '0',
    damageType: 'physical',
    burden: 'one-handed',
    feature: '',
    description: '',
  };
}

function defaultArmorFields(): ArmorFormFields {
  return {
    tier: 1,
    armorScore: '0',
    majorThreshold: '0',
    severeThreshold: '0',
    evasionModifier: '0',
    feature: '',
    description: '',
  };
}

function featureName(feature: string | null): string {
  return parseEquipmentFeature(feature)?.name ?? '';
}

function weaponFormFromDefinition(
  definition: Extract<CustomEquipmentDefinition, { kind: 'weapon' }>,
): WeaponFormFields {
  return {
    tier: definition.tier ?? 1,
    category: definition.category,
    trait: definition.trait,
    range: definition.range,
    damageDie: definition.damageDie,
    damageModifier: String(definition.damageModifier),
    damageType: definition.damageType,
    burden: definition.burden,
    feature: featureName(definition.feature),
    description: definition.description,
  };
}

function armorFormFromDefinition(
  definition: Extract<CustomEquipmentDefinition, { kind: 'armor' }>,
): ArmorFormFields {
  return {
    tier: definition.tier ?? 1,
    armorScore: String(definition.armorScore),
    majorThreshold: String(definition.majorThreshold),
    severeThreshold: String(definition.severeThreshold),
    evasionModifier: String(definition.evasionModifier),
    feature: featureName(definition.feature),
    description: definition.description,
  };
}

function parseBoundedIntegerInput(
  raw: string,
  label: string,
): { value: number } | { error: string } {
  const trimmed = raw.trim();
  if (!/^-?\d+$/.test(trimmed)) {
    return {
      error: `${label} must be a whole number between ${EQUIPMENT_STAT_MIN} and ${EQUIPMENT_STAT_MAX}.`,
    };
  }
  const value = Number(trimmed);
  if (
    !Number.isInteger(value) ||
    value < EQUIPMENT_STAT_MIN ||
    value > EQUIPMENT_STAT_MAX
  ) {
    return {
      error: `${label} must be a whole number between ${EQUIPMENT_STAT_MIN} and ${EQUIPMENT_STAT_MAX}.`,
    };
  }
  return { value };
}

function buildWeaponDefinition(
  fields: WeaponFormFields,
): { definition: CustomEquipmentDefinition } | { error: string } {
  const damageModifier = parseBoundedIntegerInput(
    fields.damageModifier,
    'Damage modifier',
  );
  if ('error' in damageModifier) return { error: damageModifier.error };
  if (fields.feature && !WEAPON_FEATURES.some((f) => f.name === fields.feature)) {
    return { error: 'Choose a valid weapon feature.' };
  }
  return {
    definition: {
      kind: 'weapon',
      tier: fields.tier,
      category: fields.category,
      trait: fields.trait,
      range: fields.range,
      damageDie: fields.damageDie,
      damageModifier: damageModifier.value,
      damageType: fields.damageType,
      burden: fields.burden,
      feature: fields.feature || null,
      description: fields.description.trim(),
    },
  };
}

function buildArmorDefinition(
  fields: ArmorFormFields,
): { definition: CustomEquipmentDefinition } | { error: string } {
  const armorScore = parseBoundedIntegerInput(fields.armorScore, 'Armor Score');
  if ('error' in armorScore) return { error: armorScore.error };
  const majorThreshold = parseBoundedIntegerInput(
    fields.majorThreshold,
    'Major Threshold',
  );
  if ('error' in majorThreshold) return { error: majorThreshold.error };
  const severeThreshold = parseBoundedIntegerInput(
    fields.severeThreshold,
    'Severe Threshold',
  );
  if ('error' in severeThreshold) return { error: severeThreshold.error };
  const evasionModifier = parseBoundedIntegerInput(
    fields.evasionModifier,
    'Evasion modifier',
  );
  if ('error' in evasionModifier) return { error: evasionModifier.error };
  if (fields.feature && !ARMOR_FEATURES.some((f) => f.name === fields.feature)) {
    return { error: 'Choose a valid equipment feature.' };
  }
  return {
    definition: {
      kind: 'armor',
      tier: fields.tier,
      armorScore: armorScore.value,
      majorThreshold: majorThreshold.value,
      severeThreshold: severeThreshold.value,
      evasionModifier: evasionModifier.value,
      feature: fields.feature || null,
      description: fields.description.trim(),
    },
  };
}

function structuredFieldsForItem(item: InventoryItem): ItemFormState | null {
  const definition =
    item.customEquipment ??
    (item.catalogItemId
      ? customEquipmentFromCatalogItem(item.catalogItemId)
      : null);
  if (!definition) return null;
  if (definition.kind === 'weapon') {
    return {
      mode: 'edit',
      itemId: item.id,
      tab: 'weapon',
      catalogItemId: item.catalogItemId,
      name: item.name,
      weapon: weaponFormFromDefinition(definition),
    };
  }
  return {
    mode: 'edit',
    itemId: item.id,
    tab: 'armor',
    catalogItemId: item.catalogItemId,
    name: item.name,
    armor: armorFormFromDefinition(definition),
  };
}

function messageFromError(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}

function isArmorInventoryItem(item: InventoryItem): boolean {
  if (item.customEquipment) return item.customEquipment.kind === 'armor';
  return item.catalogItemId?.startsWith('armor:') ?? false;
}

type GoldIconKind = 'coin' | 'bag' | 'chest';

const GOLD_TRACKS: Array<{
  key: GoldTrackKey;
  label: string;
  icon: GoldIconKind;
}> = [
  { key: 'handfuls', label: 'Handfuls', icon: 'coin' },
  { key: 'bags', label: 'Pursefulls', icon: 'bag' },
  { key: 'chests', label: 'Chests', icon: 'chest' },
];

function GoldSlotIcon({
  kind,
  filled,
}: {
  kind: GoldIconKind;
  filled: boolean;
}) {
  const paint = filled
    ? { fill: 'currentColor', stroke: 'currentColor' }
    : { fill: 'none', stroke: 'currentColor' };
  const detailStroke = filled ? 'rgba(13, 19, 27, 0.62)' : 'currentColor';
  return (
    <svg
      className="gold-slot-icon"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      {kind === 'coin' ? (
        <>
          <circle cx="12" cy="12" r="7.5" strokeWidth="1.6" {...paint} />
          <path
            d="M12 8.4v7.2M9.7 10.5h4.6M9.7 13.5h4.6"
            fill="none"
            stroke={detailStroke}
            strokeWidth="1.25"
            strokeLinecap="round"
          />
        </>
      ) : kind === 'bag' ? (
        <>
          <path
            d="M9 9c0-2.3 1.1-3.6 3-3.6s3 1.3 3 3.6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M8.6 9h6.8l2 4.1c1.3 2.6.1 5.8-2.8 6.8-1.8.6-3.4.6-5.2 0-2.9-1-4.1-4.2-2.8-6.8L8.6 9Z"
            strokeWidth="1.6"
            strokeLinejoin="round"
            {...paint}
          />
        </>
      ) : (
        <>
          <path
            d="M4 10.5h16v8.5H4z"
            strokeWidth="1.6"
            strokeLinejoin="round"
            {...paint}
          />
          <path
            d="M3.5 10.5V9c0-2 1.5-3.5 3.5-3.5h10c2 0 3.5 1.5 3.5 3.5v1.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M10 12.5h4v3.5h-4z"
            fill={filled ? 'rgba(13, 19, 27, 0.62)' : 'none'}
            stroke="currentColor"
            strokeWidth="1.25"
          />
        </>
      )}
    </svg>
  );
}

function GoldTracker({
  gold,
  onChange,
}: {
  gold: CharacterGold;
  onChange: (stat: GoldTrackKey, current: number) => void;
}) {
  return (
    <section className="gold-tracker" aria-label="Gold tracker">
      <div className="gold-tracker-head">
        <span className="eyebrow">Gold</span>
        <span className="muted small">
          Click a coin, bag, or chest to update the total.
        </span>
      </div>
      <div className="gold-meters">
        {GOLD_TRACKS.map((track) => {
          const raw = gold[track.key] ?? 0;
          const filled = Math.min(Math.max(raw, 0), GOLD_TRACK_SLOTS);
          return (
            <div
              className={`gold-meter gold-meter-${track.key}`}
              key={track.key}
            >
              <div className="gold-meter-head">
                <span className="gold-meter-label">{track.label}</span>
                <span className="gold-meter-count">
                  {filled} / {GOLD_TRACK_SLOTS}
                </span>
              </div>
              <div
                className="gold-slots"
                role="group"
                aria-label={`${track.label}: ${filled} of ${GOLD_TRACK_SLOTS} filled`}
              >
                {Array.from({ length: GOLD_TRACK_SLOTS }, (_, index) => {
                  const isFilled = index < filled;
                  return (
                    <button
                      className={
                        isFilled
                          ? 'gold-slot is-filled'
                          : 'gold-slot is-empty'
                      }
                      key={index}
                      type="button"
                      aria-label={`${track.label} slot ${index + 1}: ${
                        isFilled ? 'filled' : 'empty'
                      }`}
                      aria-pressed={isFilled}
                      onClick={() =>
                        onChange(track.key, isFilled ? index : index + 1)
                      }
                    >
                      <GoldSlotIcon kind={track.icon} filled={isFilled} />
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function InventoryDrawer({
  role,
  room,
  selfId,
  selfCharacterId,
  charactersVersion,
  inventoryVersion,
}: InventoryDrawerProps) {
  const participantToken =
    role === 'player' ? getParticipantToken(room.id) : null;
  const [snapshot, setSnapshot] = useState<InventorySnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const [playerTab, setPlayerTab] = useState<PlayerTab>(() =>
    selfCharacterId ? 'character' : 'party',
  );
  const [gmTab, setGmTab] = useState('party');
  const [form, setForm] = useState<ItemFormState | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [formBusy, setFormBusy] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [catalogQuery, setCatalogQuery] = useState('');
  const [catalogTierFilter, setCatalogTierFilter] = useState<
    'all' | EquipmentTier
  >('all');
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const goldSaveQueue = useRef<Promise<void>>(Promise.resolve());

  const refresh = useCallback(() => {
    setRefreshTick((current) => current + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    let request: Promise<{ inventory: InventorySnapshot }>;
    if (role === 'player') {
      if (!participantToken) {
        setLoadError('Join the session to view the inventory.');
        setLoading(false);
        return;
      }
      request = participantApi<{ inventory: InventorySnapshot }>(
        participantToken,
        `/api/rooms/${room.id}/inventory`,
      );
    } else {
      request = api<{ inventory: InventorySnapshot }>(
        `/api/rooms/${room.id}/inventory`,
      );
    }

    request
      .then((response) => {
        if (cancelled) return;
        setSnapshot(response.inventory);
        setLoadError(null);
        setLoading(false);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setLoadError(messageFromError(error, 'Could not load the inventory.'));
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    room.id,
    role,
    participantToken,
    charactersVersion,
    inventoryVersion,
    selfCharacterId,
    refreshTick,
  ]);

  useEffect(() => {
    if (
      role === 'gm' &&
      snapshot &&
      gmTab !== 'party' &&
      !snapshot.characters.some((character) => character.id === gmTab)
    ) {
      setGmTab('party');
      setForm(null);
      setCatalogOpen(false);
    }
  }, [gmTab, role, snapshot]);

  useEffect(() => {
    if (form) formRef.current?.scrollIntoView({ block: 'nearest' });
  }, [form !== null]);

  const assignmentByCharacterId = useMemo(() => {
    const map = new Map<string, PublicParticipant>();
    for (const participant of room.participants) {
      if (participant.character) {
        map.set(participant.character.id, participant);
      }
    }
    return map;
  }, [room.participants]);

  const selfParticipant =
    room.participants.find((participant) => participant.id === selfId) ?? null;
  const selfCharacterFromSnapshot =
    role === 'player'
      ? (snapshot?.characters.find(
          (character) => character.id === selfCharacterId,
        ) ?? null)
      : null;

  const isPartyView =
    role === 'gm' ? gmTab === 'party' : playerTab === 'party';
  const activeCharacterId =
    role === 'gm'
      ? gmTab === 'party'
        ? null
        : gmTab
      : playerTab === 'character'
        ? selfCharacterId
        : null;
  const activeCharacter =
    role === 'gm'
      ? activeCharacterId
        ? (snapshot?.characters.find(
            (character) => character.id === activeCharacterId,
          ) ?? null)
        : null
      : selfCharacterFromSnapshot;
  const activeCharacterName =
    activeCharacter?.name ??
    (role === 'player'
      ? (selfCharacterFromSnapshot?.name ??
        selfParticipant?.character?.name ??
        'Character')
      : 'Character');
  const items = isPartyView
    ? (snapshot?.party ?? [])
    : (activeCharacter?.items ?? []);
  const gmCharacters = snapshot?.characters ?? [];
  const targetCharacterId =
    role === 'gm' ? (gmTab === 'party' ? null : gmTab) : null;
  const playerHasNoCharacter =
    role === 'player' && !isPartyView && !selfCharacterId;
  const characterPending =
    !isPartyView && Boolean(activeCharacterId) && !activeCharacter;

  const catalogResults = useMemo(() => {
    const query = catalogQuery.trim().toLowerCase();
    return CATALOG_ENTRIES.filter((entry) => {
      if (
        catalogTierFilter !== 'all' &&
        entry.tier !== catalogTierFilter
      ) {
        return false;
      }
      if (!query) return true;
      return `${entry.name} ${entry.typeLabel} ${entry.summary}`
        .toLowerCase()
        .includes(query);
    });
  }, [catalogQuery, catalogTierFilter]);

  function roomRequest<T>(
    path: string,
    init: RequestInit = {},
  ): Promise<T> {
    if (role === 'player') {
      if (!participantToken) {
        return Promise.reject(
          new ApiError('Join the session to use the inventory.', 401),
        );
      }
      return participantApi<T>(participantToken, path, init);
    }
    return api<T>(path, init);
  }

  function clearTransientPanels(): void {
    setForm(null);
    setFormError(null);
    setCatalogOpen(false);
    setCatalogQuery('');
    setActionError(null);
    setPendingDeleteId(null);
  }

  function selectPlayerTab(tab: PlayerTab): void {
    if (tab === playerTab) return;
    setPlayerTab(tab);
    clearTransientPanels();
  }

  function selectGmTab(tab: string): void {
    if (tab === gmTab) return;
    setGmTab(tab);
    clearTransientPanels();
  }

  function startCreate(characterId: string | null): void {
    setCatalogOpen(false);
    setCatalogQuery('');
    setFormError(null);
    setActionError(null);
    setPendingDeleteId(null);
    setForm({
      mode: 'create',
      tab: 'item',
      characterId,
      catalogItemId: null,
      catalogName: null,
      name: '',
      description: '',
    });
  }

  function startCatalogCreate(entry: InventoryCatalogEntry): void {
    const defaults = inventoryCatalogDefaults(entry.id);
    const definition = customEquipmentFromCatalogItem(entry.id);
    if (!defaults || !definition) return;
    setCatalogOpen(false);
    setCatalogQuery('');
    setFormError(null);
    setActionError(null);
    setPendingDeleteId(null);
    if (definition.kind === 'weapon') {
      setForm({
        mode: 'create',
        tab: 'weapon',
        characterId: targetCharacterId,
        catalogItemId: entry.id,
        catalogName: entry.name,
        name: defaults.name,
        weapon: weaponFormFromDefinition(definition),
      });
    } else {
      setForm({
        mode: 'create',
        tab: 'armor',
        characterId: targetCharacterId,
        catalogItemId: entry.id,
        catalogName: entry.name,
        name: defaults.name,
        armor: armorFormFromDefinition(definition),
      });
    }
  }

  function startEdit(item: InventoryItem): void {
    setCatalogOpen(false);
    setCatalogQuery('');
    setFormError(null);
    setActionError(null);
    setPendingDeleteId(null);
    const structured = structuredFieldsForItem(item);
    setForm(
      structured ?? {
        mode: 'edit',
        itemId: item.id,
        tab: 'item',
        catalogItemId: item.catalogItemId,
        name: item.name,
        description: item.description,
      },
    );
  }

  function switchCreateTab(tab: FormTab): void {
    setForm((current) => {
      if (!current || current.mode !== 'create' || current.tab === tab) {
        return current;
      }
      if (tab === 'item') {
        return {
          mode: 'create',
          tab: 'item',
          characterId: current.characterId,
          catalogItemId: null,
          catalogName: null,
          name: current.name,
          description: '',
        };
      }
      if (tab === 'weapon') {
        return {
          mode: 'create',
          tab: 'weapon',
          characterId: current.characterId,
          catalogItemId: null,
          catalogName: null,
          name: current.name,
          weapon: defaultWeaponFields(),
        };
      }
      return {
        mode: 'create',
        tab: 'armor',
        characterId: current.characterId,
        catalogItemId: null,
        catalogName: null,
        name: current.name,
        armor: defaultArmorFields(),
      };
    });
    setFormError(null);
    setActionError(null);
    setPendingDeleteId(null);
  }

  function updateNameField(value: string): void {
    setForm((current) => (current ? { ...current, name: value } : current));
  }

  function updateFormField(field: 'description', value: string): void {
    setForm((current) => {
      if (!current || current.tab !== 'item') return current;
      return { ...current, [field]: value };
    });
  }

  function updateWeaponField<K extends keyof WeaponFormFields>(
    field: K,
    value: WeaponFormFields[K],
  ): void {
    setForm((current) => {
      if (!current || current.tab !== 'weapon') return current;
      return {
        ...current,
        weapon: { ...current.weapon, [field]: value },
      };
    });
  }

  function updateArmorField<K extends keyof ArmorFormFields>(
    field: K,
    value: ArmorFormFields[K],
  ): void {
    setForm((current) => {
      if (!current || current.tab !== 'armor') return current;
      return {
        ...current,
        armor: { ...current.armor, [field]: value },
      };
    });
  }

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form || formBusy) return;
    const name = form.name.trim();
    if (!name) {
      setFormError('Item name is required.');
      return;
    }

    let createBody: Record<string, unknown>;
    let editBody: Record<string, unknown>;
    if (form.tab === 'item') {
      const description = form.description.trim();
      if (!description) {
        setFormError('Item description is required.');
        return;
      }
      createBody = {
        characterId: form.mode === 'create' ? form.characterId : null,
        name,
        description,
        catalogItemId: null,
      };
      editBody = { name, description };
    } else if (form.tab === 'weapon') {
      const parsed = buildWeaponDefinition(form.weapon);
      if ('error' in parsed) {
        setFormError(parsed.error);
        return;
      }
      createBody = {
        characterId: form.mode === 'create' ? form.characterId : null,
        name,
        catalogItemId:
          form.mode === 'create' ? form.catalogItemId : undefined,
        customEquipment: parsed.definition,
      };
      editBody = { name, customEquipment: parsed.definition };
    } else {
      const parsed = buildArmorDefinition(form.armor);
      if ('error' in parsed) {
        setFormError(parsed.error);
        return;
      }
      createBody = {
        characterId: form.mode === 'create' ? form.characterId : null,
        name,
        catalogItemId:
          form.mode === 'create' ? form.catalogItemId : undefined,
        customEquipment: parsed.definition,
      };
      editBody = { name, customEquipment: parsed.definition };
    }

    setFormBusy(true);
    setFormError(null);
    try {
      if (form.mode === 'create') {
        await roomRequest(`/api/rooms/${room.id}/inventory/items`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(createBody),
        });
      } else {
        await roomRequest(`/api/rooms/${room.id}/inventory/items/${form.itemId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(editBody),
        });
      }
      setForm(null);
      setActionError(null);
      refresh();
    } catch (error) {
      setFormError(
        messageFromError(
          error,
          form.mode === 'edit'
            ? 'Could not save the item.'
            : 'Could not add the item.',
        ),
      );
      refresh();
    } finally {
      setFormBusy(false);
    }
  }

  async function transferItem(
    item: InventoryItem,
    destinationCharacterId: string | null,
  ): Promise<void> {
    const key = `transfer:${item.id}`;
    if (busyKey) return;
    setBusyKey(key);
    setActionError(null);
    setPendingDeleteId(null);
    try {
      await roomRequest(
        `/api/rooms/${room.id}/inventory/items/${item.id}/transfer`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ characterId: destinationCharacterId }),
        },
      );
      refresh();
    } catch (error) {
      setActionError(
        messageFromError(error, 'Could not transfer that item. Refreshing the inventory.'),
      );
      refresh();
    } finally {
      setBusyKey(null);
    }
  }

  async function changeEquipped(
    item: InventoryItem,
    equip: boolean,
  ): Promise<void> {
    const key = `equip:${item.id}`;
    if (busyKey) return;
    setBusyKey(key);
    setActionError(null);
    setPendingDeleteId(null);
    try {
      await roomRequest(
        `/api/rooms/${room.id}/inventory/items/${item.id}/${equip ? 'equip' : 'unequip'}`,
        { method: 'POST' },
      );
      refresh();
    } catch (error) {
      setActionError(
        messageFromError(
          error,
          equip
            ? 'Could not equip that item.'
            : 'Could not unequip that item.',
        ),
      );
      refresh();
    } finally {
      setBusyKey(null);
    }
  }

  function changeGold(
    characterId: string,
    stat: GoldTrackKey,
    current: number,
  ): void {
    setActionError(null);
    setSnapshot((previous) => {
      if (!previous) return previous;
      return {
        ...previous,
        characters: previous.characters.map((character) =>
          character.id === characterId
            ? {
                ...character,
                gold: { ...character.gold, [stat]: current },
              }
            : character,
        ),
      };
    });
    goldSaveQueue.current = goldSaveQueue.current
      .then(async () => {
        await roomRequest(
          `/api/rooms/${room.id}/inventory/characters/${characterId}/gold`,
          {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ stat, current }),
          },
        );
      })
      .catch((error: unknown) => {
        setActionError(
          messageFromError(
            error,
            'Could not update gold. Refreshing the inventory.',
          ),
        );
        refresh();
      });
  }

  async function deleteItem(item: InventoryItem): Promise<void> {
    if (pendingDeleteId !== item.id) {
      setPendingDeleteId(item.id);
      return;
    }
    const key = `delete:${item.id}`;
    if (busyKey) return;
    setBusyKey(key);
    setActionError(null);
    try {
      await roomRequest(`/api/rooms/${room.id}/inventory/items/${item.id}`, {
        method: 'DELETE',
      });
      setPendingDeleteId(null);
      refresh();
    } catch (error) {
      setPendingDeleteId(null);
      setActionError(
        messageFromError(error, 'Could not delete that item. Refreshing the inventory.'),
      );
      refresh();
    } finally {
      setBusyKey(null);
    }
  }

  const formCatalogEntry = form?.catalogItemId
    ? findInventoryCatalogEntry(form.catalogItemId)
    : null;
  const selectedWeaponFeature =
    form?.tab === 'weapon' && form.weapon.feature
      ? WEAPON_FEATURES.find((feature) => feature.name === form.weapon.feature)
      : null;
  const selectedArmorFeature =
    form?.tab === 'armor' && form.armor.feature
      ? ARMOR_FEATURES.find((feature) => feature.name === form.armor.feature)
      : null;
  const formTypeLabel =
    form?.tab === 'weapon'
      ? 'Weapon'
      : form?.tab === 'armor'
        ? 'Equipment'
        : 'Item';
  const inventoryTitle = isPartyView
    ? 'Party inventory'
    : `${activeCharacterName}'s inventory`;

  return (
    <div className="inventory-drawer">
      <div
        className="drawer-tabbar inventory-tabs"
        role="tablist"
        aria-label="Inventory tabs"
      >
        {role === 'gm' ? (
          <>
            <button
              className={
                gmTab === 'party' ? 'drawer-tab active' : 'drawer-tab'
              }
              type="button"
              role="tab"
              aria-selected={gmTab === 'party'}
              onClick={() => selectGmTab('party')}
            >
              Party
            </button>
            {gmCharacters.map((character) => {
              const assignment = assignmentByCharacterId.get(character.id);
              const classes = [
                'drawer-tab',
                'inventory-tab',
                gmTab === character.id ? 'active' : '',
                assignment ? 'is-assigned' : 'is-unassigned',
              ]
                .filter(Boolean)
                .join(' ');
              return (
                <button
                  key={character.id}
                  className={classes}
                  type="button"
                  role="tab"
                  aria-selected={gmTab === character.id}
                  title={
                    assignment
                      ? `Selected by ${assignment.name}`
                      : 'Not selected by an active player'
                  }
                  onClick={() => selectGmTab(character.id)}
                >
                  {character.name}
                </button>
              );
            })}
          </>
        ) : (
          <>
            <button
              className={
                playerTab === 'character' ? 'drawer-tab active' : 'drawer-tab'
              }
              type="button"
              role="tab"
              aria-selected={playerTab === 'character'}
              onClick={() => selectPlayerTab('character')}
            >
              Character
            </button>
            <button
              className={
                playerTab === 'party' ? 'drawer-tab active' : 'drawer-tab'
              }
              type="button"
              role="tab"
              aria-selected={playerTab === 'party'}
              onClick={() => selectPlayerTab('party')}
            >
              Party
            </button>
          </>
        )}
      </div>

      <div className="drawer-body inventory-body">
        {loadError ? (
          <div className="notice error inventory-notice" role="alert">
            <span>{loadError}</span>
            <button
              className="button ghost small"
              type="button"
              onClick={refresh}
            >
              Retry
            </button>
          </div>
        ) : null}

        {!snapshot && loading ? (
          <div className="drawer-empty inventory-empty">
            <p className="muted">Loading inventory...</p>
          </div>
        ) : !snapshot && !loading && !loadError ? (
          <div className="drawer-empty inventory-empty">
            <p className="muted">No inventory data is available.</p>
          </div>
        ) : playerHasNoCharacter ? (
          <div className="drawer-empty inventory-empty">
            <Backpack size={30} aria-hidden="true" />
            <p className="muted">
              Select a character in the session to view their inventory.
            </p>
          </div>
        ) : characterPending ? (
          <div className="drawer-empty inventory-empty">
            <p className="muted">
              {loading
                ? 'Loading inventory...'
                : 'This character inventory is unavailable.'}
            </p>
          </div>
        ) : (
          <>
            <div className="inventory-panel-head">
              <div className="inventory-panel-title">
                <span className="eyebrow">
                  {isPartyView ? 'Party' : 'Character'}
                </span>
                <strong>{inventoryTitle}</strong>
                {isPartyView ? (
                  <p className="muted small inventory-panel-note">
                    Shared by all active players.
                  </p>
                ) : role === 'player' ? (
                  <p className="muted small inventory-panel-note">
                    Only you can manage this character&apos;s items.
                  </p>
                ) : (
                  <p className="muted small inventory-panel-note">
                    Items belonging to {activeCharacterName}.
                  </p>
                )}
              </div>
              {role === 'gm' ? (
                <div className="inventory-panel-actions">
                  <button
                    className="button primary small"
                    type="button"
                    disabled={formBusy || Boolean(form)}
                    onClick={() => startCreate(targetCharacterId)}
                  >
                    Create item
                  </button>
                  <button
                    className="button small"
                    type="button"
                    disabled={formBusy || Boolean(form)}
                    onClick={() => {
                      setCatalogOpen((open) => !open);
                      setCatalogQuery('');
                      setFormError(null);
                      setActionError(null);
                      setPendingDeleteId(null);
                    }}
                  >
                    {catalogOpen ? 'Close catalog' : 'Add from catalog'}
                  </button>
                </div>
              ) : null}
            </div>

            {!isPartyView && activeCharacter ? (
              <GoldTracker
                gold={activeCharacter.gold ?? EMPTY_GOLD}
                onChange={(stat, current) =>
                  changeGold(activeCharacter.id, stat, current)
                }
              />
            ) : null}

            {role === 'player' && isPartyView && !selfCharacterId ? (
              <p className="muted small inventory-hint">
                Select a character to take items from the Party inventory.
              </p>
            ) : null}

            {catalogOpen && role === 'gm' ? (
              <div className="inventory-catalog">
                <div className="inventory-catalog-filters">
                  <label className="inventory-field">
                    <span>Search catalog</span>
                    <input
                      type="search"
                      value={catalogQuery}
                      onChange={(event) => setCatalogQuery(event.target.value)}
                      placeholder="Search weapons and armor"
                      autoFocus
                    />
                  </label>
                  <label className="inventory-field">
                    <span>Tier filter</span>
                    <select
                      value={catalogTierFilter}
                      onChange={(event) =>
                        setCatalogTierFilter(
                          event.target.value === 'all'
                            ? 'all'
                            : (Number(event.target.value) as EquipmentTier),
                        )
                      }
                      name="inventory-catalog-tier"
                    >
                      <option value="all">All tiers</option>
                      {EQUIPMENT_TIERS.map((tier) => (
                        <option key={tier} value={tier}>
                          Tier {tier}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                {catalogResults.length === 0 ? (
                  <p className="muted small inventory-catalog-empty">
                    No catalog items match that search.
                  </p>
                ) : (
                  <ul
                    className="inventory-catalog-list"
                    aria-label="Equipment catalog"
                  >
                    {catalogResults.map((entry) => (
                      <li key={entry.id}>
                        <button
                          className="inventory-catalog-entry"
                          type="button"
                          onClick={() => startCatalogCreate(entry)}
                        >
                          <strong>{entry.name}</strong>
                          <small>{entry.typeLabel}</small>
                          <small>{entry.summary}</small>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : null}

            {form ? (
              <form
                ref={formRef}
                className="inventory-form"
                onSubmit={(event) => void submitForm(event)}
              >
                <div className="inventory-form-head">
                  <strong>
                    {form.mode === 'edit'
                      ? 'Edit item'
                      : form.catalogItemId
                        ? 'Add catalog item'
                        : 'Create item'}
                  </strong>
                  {form.mode === 'edit' ? (
                    <span className="inventory-item-tag">
                      {formTypeLabel}
                    </span>
                  ) : null}
                  {form.catalogItemId ? (
                    <span className="inventory-item-tag">
                      {formCatalogEntry?.name ?? 'Catalog'}
                    </span>
                  ) : null}
                </div>
                {form.mode === 'create' ? (
                  <div
                    className="drawer-tabbar inventory-form-tabs"
                    role="tablist"
                    aria-label="Item type"
                  >
                    {(
                      [
                        ['item', 'Items'],
                        ['weapon', 'Weapon'],
                        ['armor', 'Equipment'],
                      ] as const
                    ).map(([tab, label]) => (
                      <button
                        key={tab}
                        className={
                          form.tab === tab
                            ? 'drawer-tab active'
                            : 'drawer-tab'
                        }
                        type="button"
                        role="tab"
                        aria-selected={form.tab === tab}
                        onClick={() => switchCreateTab(tab)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                ) : null}
                {form.mode === 'create' && form.catalogItemId ? (
                  <p className="muted small inventory-form-note">
                    Catalog defaults are prefilled. Changes apply only to this
                    item.
                  </p>
                ) : null}
                {form.mode === 'edit' && form.catalogItemId ? (
                  <p className="muted small inventory-form-note">
                    Catalog defaults were used when this item was added. Edits
                    affect only this copy; equipment type cannot be changed.
                  </p>
                ) : null}
                {form.mode === 'edit' && !form.catalogItemId && form.tab !== 'item' ? (
                  <p className="muted small inventory-form-note">
                    Equipment type cannot be changed. Stats and features use
                    the same validated inputs as creation.
                  </p>
                ) : null}
                <label className="inventory-field">
                  <span>Item name</span>
                  <input
                    type="text"
                    value={form.name}
                    maxLength={INVENTORY_NAME_MAX}
                    onChange={(event) =>
                      updateNameField(event.target.value)
                    }
                    autoFocus={form.mode === 'create'}
                    required
                  />
                </label>
                {form.tab === 'item' ? (
                  <label className="inventory-field">
                    <span>Item description</span>
                    <textarea
                      value={form.description}
                      maxLength={INVENTORY_DESCRIPTION_MAX}
                      rows={5}
                      onChange={(event) =>
                        updateFormField('description', event.target.value)
                      }
                      autoFocus={form.mode === 'edit'}
                      required
                    />
                  </label>
                ) : form.tab === 'weapon' ? (
                  <>
                    <div className="inventory-form-grid">
                      <label className="inventory-field">
                        <span>Tier</span>
                        <select
                          value={form.weapon.tier}
                          onChange={(event) =>
                            updateWeaponField(
                              'tier',
                              Number(event.target.value) as EquipmentTier,
                            )
                          }
                        >
                          {EQUIPMENT_TIERS.map((tier) => (
                            <option key={tier} value={tier}>
                              Tier {tier}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="inventory-field">
                        <span>Category</span>
                        <select
                          value={form.weapon.category}
                          onChange={(event) =>
                            updateWeaponField(
                              'category',
                              event.target.value as WeaponCategory,
                            )
                          }
                        >
                          <option value="primary">Primary</option>
                          <option value="secondary">Secondary</option>
                        </select>
                      </label>
                      <label className="inventory-field">
                        <span>Trait</span>
                        <select
                          value={form.weapon.trait}
                          onChange={(event) =>
                            updateWeaponField(
                              'trait',
                              event.target.value as CharacterTrait,
                            )
                          }
                        >
                          {CHARACTER_TRAIT_OPTIONS.map((trait) => (
                            <option key={trait.value} value={trait.value}>
                              {trait.label}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="inventory-field">
                        <span>Range</span>
                        <select
                          value={form.weapon.range}
                          onChange={(event) =>
                            updateWeaponField(
                              'range',
                              event.target.value as WeaponRange,
                            )
                          }
                        >
                          {WEAPON_RANGES.map((range) => (
                            <option key={range} value={range}>
                              {range}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="inventory-field">
                        <span>Damage die</span>
                        <select
                          value={form.weapon.damageDie}
                          onChange={(event) =>
                            updateWeaponField(
                              'damageDie',
                              event.target.value as WeaponDamageDie,
                            )
                          }
                        >
                          {WEAPON_DAMAGE_DICE.map((die) => (
                            <option key={die} value={die}>
                              {die}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="inventory-field">
                        <span>Damage modifier</span>
                        <input
                          type="number"
                          value={form.weapon.damageModifier}
                          min={EQUIPMENT_STAT_MIN}
                          max={EQUIPMENT_STAT_MAX}
                          step={1}
                          onChange={(event) =>
                            updateWeaponField(
                              'damageModifier',
                              event.target.value,
                            )
                          }
                          required
                        />
                      </label>
                      <label className="inventory-field">
                        <span>Damage type</span>
                        <select
                          value={form.weapon.damageType}
                          onChange={(event) =>
                            updateWeaponField(
                              'damageType',
                              event.target.value as WeaponDamageType,
                            )
                          }
                        >
                          {DAMAGE_TYPE_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="inventory-field">
                        <span>Burden</span>
                        <select
                          value={form.weapon.burden}
                          onChange={(event) =>
                            updateWeaponField(
                              'burden',
                              event.target.value as WeaponBurden,
                            )
                          }
                        >
                          <option value="one-handed">One-Handed</option>
                          <option value="two-handed">Two-Handed</option>
                        </select>
                      </label>
                      <label className="inventory-field">
                        <span>Feature</span>
                        <select
                          value={form.weapon.feature}
                          onChange={(event) =>
                            updateWeaponField('feature', event.target.value)
                          }
                        >
                          <option value="">None</option>
                          {WEAPON_FEATURES.map((feature) => (
                            <option key={feature.name} value={feature.name}>
                              {feature.name}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    {selectedWeaponFeature ? (
                      <p className="muted small inventory-feature-help">
                        <strong>{selectedWeaponFeature.name}:</strong>{' '}
                        {selectedWeaponFeature.description}
                      </p>
                    ) : null}
                    <label className="inventory-field">
                      <span>Description</span>
                      <textarea
                        value={form.weapon.description}
                        maxLength={CUSTOM_EQUIPMENT_DESCRIPTION_MAX}
                        rows={3}
                        placeholder="Additional features or notes (optional). Not used for stat calculations."
                        onChange={(event) =>
                          updateWeaponField('description', event.target.value)
                        }
                      />
                    </label>
                  </>
                ) : (
                  <>
                    <div className="inventory-form-grid">
                      <label className="inventory-field">
                        <span>Tier</span>
                        <select
                          value={form.armor.tier}
                          onChange={(event) =>
                            updateArmorField(
                              'tier',
                              Number(event.target.value) as EquipmentTier,
                            )
                          }
                        >
                          {EQUIPMENT_TIERS.map((tier) => (
                            <option key={tier} value={tier}>
                              Tier {tier}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="inventory-field">
                        <span>Armor Score</span>
                        <input
                          type="number"
                          value={form.armor.armorScore}
                          min={EQUIPMENT_STAT_MIN}
                          max={EQUIPMENT_STAT_MAX}
                          step={1}
                          onChange={(event) =>
                            updateArmorField(
                              'armorScore',
                              event.target.value,
                            )
                          }
                          required
                        />
                      </label>
                      <label className="inventory-field">
                        <span>Major Threshold</span>
                        <input
                          type="number"
                          value={form.armor.majorThreshold}
                          min={EQUIPMENT_STAT_MIN}
                          max={EQUIPMENT_STAT_MAX}
                          step={1}
                          onChange={(event) =>
                            updateArmorField(
                              'majorThreshold',
                              event.target.value,
                            )
                          }
                          required
                        />
                      </label>
                      <label className="inventory-field">
                        <span>Severe Threshold</span>
                        <input
                          type="number"
                          value={form.armor.severeThreshold}
                          min={EQUIPMENT_STAT_MIN}
                          max={EQUIPMENT_STAT_MAX}
                          step={1}
                          onChange={(event) =>
                            updateArmorField(
                              'severeThreshold',
                              event.target.value,
                            )
                          }
                          required
                        />
                      </label>
                      <label className="inventory-field">
                        <span>Evasion modifier</span>
                        <input
                          type="number"
                          value={form.armor.evasionModifier}
                          min={EQUIPMENT_STAT_MIN}
                          max={EQUIPMENT_STAT_MAX}
                          step={1}
                          onChange={(event) =>
                            updateArmorField(
                              'evasionModifier',
                              event.target.value,
                            )
                          }
                          required
                        />
                      </label>
                      <label className="inventory-field">
                        <span>Feature</span>
                        <select
                          value={form.armor.feature}
                          onChange={(event) =>
                            updateArmorField('feature', event.target.value)
                          }
                        >
                          <option value="">None</option>
                          {ARMOR_FEATURES.map((feature) => (
                            <option key={feature.name} value={feature.name}>
                              {feature.name}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    {selectedArmorFeature ? (
                      <p className="muted small inventory-feature-help">
                        <strong>{selectedArmorFeature.name}:</strong>{' '}
                        {selectedArmorFeature.description}
                      </p>
                    ) : null}
                    <label className="inventory-field">
                      <span>Description</span>
                      <textarea
                        value={form.armor.description}
                        maxLength={CUSTOM_EQUIPMENT_DESCRIPTION_MAX}
                        rows={3}
                        placeholder="Additional features or notes (optional). Not used for stat calculations."
                        onChange={(event) =>
                          updateArmorField('description', event.target.value)
                        }
                      />
                    </label>
                  </>
                )}
                {formError ? (
                  <p className="notice error inventory-form-error" role="alert">
                    {formError}
                  </p>
                ) : null}
                <div className="inventory-form-actions">
                  <button
                    className="button primary small"
                    type="submit"
                    disabled={formBusy}
                  >
                    {formBusy
                      ? 'Saving...'
                      : form.mode === 'edit'
                        ? 'Save changes'
                        : 'Add item'}
                  </button>
                  <button
                    className="button ghost small"
                    type="button"
                    disabled={formBusy}
                    onClick={() => {
                      setForm(null);
                      setFormError(null);
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : null}

            {actionError ? (
              <p className="notice error inventory-action-error" role="alert">
                {actionError}
              </p>
            ) : null}

            {items.length === 0 ? (
              <div className="drawer-empty inventory-empty">
                <Backpack size={30} aria-hidden="true" />
                <p className="muted">
                  {isPartyView
                    ? 'Party inventory is empty.'
                    : `${activeCharacterName} has no items yet.`}
                </p>
                {role === 'gm' ? (
                  <p className="muted small">
                    Use Create item or Add from catalog to add one.
                  </p>
                ) : null}
              </div>
            ) : (
              <ol className="inventory-list" aria-label={`${inventoryTitle} items`}>
                {items.map((item, index) => {
                  const transferBusy = busyKey === `transfer:${item.id}`;
                  const deleteBusy = busyKey === `delete:${item.id}`;
                  const equipBusy = busyKey === `equip:${item.id}`;
                  const rowBusy = busyKey !== null;
                  const isEquipped = item.equippedSlot !== null;
                  const canDelete =
                    role === 'gm' ||
                    (!isPartyView && Boolean(selfCharacterId));
                  const equippedLockTitle = isEquipped
                    ? 'Unequip this item before transferring or deleting it.'
                    : undefined;
                  const armorCombatLocked =
                    room.combat &&
                    isArmorInventoryItem(item) &&
                    (isEquipped ? item.equippedSlot === 'armor' : true);
                  const equipLockTitle = armorCombatLocked
                    ? 'Armor cannot be equipped or unequipped while Combat is active.'
                    : undefined;
                  return (
                    <li
                      className={
                        isEquipped
                          ? 'inventory-item is-equipped'
                          : 'inventory-item'
                      }
                      key={item.id}
                    >
                      <span className="inventory-item-index">{index + 1}</span>
                      <div className="inventory-item-body">
                        <div className="inventory-item-head">
                          <strong className="inventory-item-name">
                            {item.name}
                          </strong>
                          {isEquipped ? (
                            <span className="inventory-item-tag is-equipped">
                              Equipped
                            </span>
                          ) : null}
                          {item.catalogItemId ? (
                            <span className="inventory-item-tag">Catalog</span>
                          ) : null}
                          {item.customEquipment ? (
                            <span className="inventory-item-tag">
                              {item.customEquipment.kind === 'weapon'
                                ? 'Weapon'
                                : 'Equipment'}
                            </span>
                          ) : null}
                        </div>
                        <p className="inventory-item-description">
                          {item.description}
                        </p>
                        <div className="inventory-item-actions">
                          {!isPartyView &&
                          isEquippableInventoryItem(item) ? (
                            <button
                              className="button small inventory-action"
                              type="button"
                              disabled={rowBusy || armorCombatLocked}
                              title={equipLockTitle}
                              onClick={() =>
                                void changeEquipped(item, !isEquipped)
                              }
                            >
                              {equipBusy
                                ? isEquipped
                                  ? 'Unequipping...'
                                  : 'Equipping...'
                                : isEquipped
                                  ? 'Unequip'
                                  : 'Equip'}
                            </button>
                          ) : null}

                          {role === 'gm' && isPartyView ? (
                            gmCharacters.length > 0 ? (
                              <select
                                className="inventory-transfer-select"
                                aria-label={`Transfer ${item.name} to character`}
                                value=""
                                disabled={rowBusy || isEquipped}
                                title={equippedLockTitle}
                                onChange={(event) => {
                                  const destination =
                                    event.currentTarget.value;
                                  if (destination) {
                                    void transferItem(item, destination);
                                  }
                                }}
                              >
                                <option value="">
                                  {transferBusy
                                    ? 'Transferring...'
                                    : 'Transfer to...'}
                                </option>
                                {gmCharacters.map((character) => (
                                  <option
                                    key={character.id}
                                    value={character.id}
                                  >
                                    {character.name}
                                    {assignmentByCharacterId.has(character.id)
                                      ? ' (active)'
                                      : ''}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <span className="muted small">
                                Create a character to transfer items.
                              </span>
                            )
                          ) : role === 'gm' && !isPartyView ? (
                            <button
                              className="button small inventory-action"
                              type="button"
                              disabled={rowBusy || isEquipped}
                              title={equippedLockTitle}
                              onClick={() => void transferItem(item, null)}
                            >
                              {transferBusy ? 'Moving...' : 'Move to Party'}
                            </button>
                          ) : role === 'player' && isPartyView ? (
                            selfCharacterId ? (
                              <button
                                className="button small inventory-action"
                                type="button"
                                disabled={rowBusy || isEquipped}
                                title={equippedLockTitle}
                                onClick={() =>
                                  void transferItem(item, selfCharacterId)
                                }
                              >
                                {transferBusy
                                  ? 'Moving...'
                                  : 'Move to Character'}
                              </button>
                            ) : null
                          ) : role === 'player' && !isPartyView ? (
                            <button
                              className="button small inventory-action"
                              type="button"
                              disabled={rowBusy || isEquipped}
                              title={equippedLockTitle}
                              onClick={() => void transferItem(item, null)}
                            >
                              {transferBusy ? 'Moving...' : 'Move to Party'}
                            </button>
                          ) : null}

                          {role === 'gm' ? (
                            <button
                              className="button ghost small inventory-action"
                              type="button"
                              disabled={rowBusy || formBusy}
                              onClick={() => startEdit(item)}
                            >
                              Edit
                            </button>
                          ) : null}

                          {canDelete ? (
                            pendingDeleteId === item.id ? (
                              <span className="inventory-confirm">
                                <button
                                  className="button danger small inventory-action"
                                  type="button"
                                  disabled={rowBusy || isEquipped}
                                  title={equippedLockTitle}
                                  onClick={() => void deleteItem(item)}
                                >
                                  {deleteBusy
                                    ? 'Deleting...'
                                    : 'Confirm delete'}
                                </button>
                                <button
                                  className="button ghost small inventory-action"
                                  type="button"
                                  disabled={rowBusy}
                                  onClick={() => setPendingDeleteId(null)}
                                >
                                  Cancel
                                </button>
                              </span>
                            ) : (
                              <button
                                className="button ghost small inventory-action"
                                type="button"
                                disabled={rowBusy || isEquipped}
                                title={equippedLockTitle}
                                onClick={() => void deleteItem(item)}
                              >
                                Delete
                              </button>
                            )
                          ) : null}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </>
        )}
      </div>
    </div>
  );
}
