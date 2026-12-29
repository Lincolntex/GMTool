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
  INVENTORY_DESCRIPTION_MAX,
  INVENTORY_NAME_MAX,
  findInventoryCatalogEntry,
  inventoryCatalogDefaults,
  listInventoryCatalogEntries,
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

type ItemFormState =
  | {
      mode: 'create';
      characterId: string | null;
      catalogItemId: string | null;
      catalogName: string | null;
      name: string;
      description: string;
    }
  | {
      mode: 'edit';
      itemId: string;
      catalogItemId: string | null;
      name: string;
      description: string;
    };

const CATALOG_ENTRIES = listInventoryCatalogEntries();

function messageFromError(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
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
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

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
    if (!query) return CATALOG_ENTRIES;
    return CATALOG_ENTRIES.filter((entry) =>
      `${entry.name} ${entry.typeLabel} ${entry.summary}`
        .toLowerCase()
        .includes(query),
    );
  }, [catalogQuery]);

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
      characterId,
      catalogItemId: null,
      catalogName: null,
      name: '',
      description: '',
    });
  }

  function startCatalogCreate(entry: InventoryCatalogEntry): void {
    const defaults = inventoryCatalogDefaults(entry.id);
    if (!defaults) return;
    setCatalogOpen(false);
    setCatalogQuery('');
    setFormError(null);
    setActionError(null);
    setPendingDeleteId(null);
    setForm({
      mode: 'create',
      characterId: targetCharacterId,
      catalogItemId: entry.id,
      catalogName: entry.name,
      name: defaults.name,
      description: defaults.description,
    });
  }

  function startEdit(item: InventoryItem): void {
    setCatalogOpen(false);
    setCatalogQuery('');
    setFormError(null);
    setActionError(null);
    setPendingDeleteId(null);
    setForm({
      mode: 'edit',
      itemId: item.id,
      catalogItemId: item.catalogItemId,
      name: item.name,
      description: item.description,
    });
  }

  function updateFormField(field: 'name' | 'description', value: string): void {
    setForm((current) =>
      current ? { ...current, [field]: value } : current,
    );
  }

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form || formBusy) return;
    const name = form.name.trim();
    const description = form.description.trim();
    if (!name) {
      setFormError('Item name is required.');
      return;
    }
    if (!description) {
      setFormError('Item description is required.');
      return;
    }

    setFormBusy(true);
    setFormError(null);
    try {
      if (form.mode === 'create') {
        await roomRequest(`/api/rooms/${room.id}/inventory/items`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            characterId: form.characterId,
            name,
            description,
            catalogItemId: form.catalogItemId,
          }),
        });
      } else {
        await roomRequest(`/api/rooms/${room.id}/inventory/items/${form.itemId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, description }),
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

            {role === 'player' && isPartyView && !selfCharacterId ? (
              <p className="muted small inventory-hint">
                Select a character to take items from the Party inventory.
              </p>
            ) : null}

            {catalogOpen && role === 'gm' ? (
              <div className="inventory-catalog">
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
                  {form.catalogItemId ? (
                    <span className="inventory-item-tag">
                      {formCatalogEntry?.name ?? 'Catalog'}
                    </span>
                  ) : null}
                </div>
                {form.mode === 'create' && form.catalogItemId ? (
                  <p className="muted small inventory-form-note">
                    Catalog defaults are prefilled. Changes apply only to this
                    item.
                  </p>
                ) : null}
                {form.mode === 'edit' && form.catalogItemId ? (
                  <p className="muted small inventory-form-note">
                    Catalog defaults were used when this item was added. Edits
                    affect only this copy.
                  </p>
                ) : null}
                <label className="inventory-field">
                  <span>Item name</span>
                  <input
                    type="text"
                    value={form.name}
                    maxLength={INVENTORY_NAME_MAX}
                    onChange={(event) =>
                      updateFormField('name', event.target.value)
                    }
                    autoFocus={form.mode === 'create'}
                    required
                  />
                </label>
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
                        </div>
                        <p className="inventory-item-description">
                          {item.description}
                        </p>
                        <div className="inventory-item-actions">
                          {!isPartyView && item.catalogItemId ? (
                            <button
                              className="button small inventory-action"
                              type="button"
                              disabled={rowBusy}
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
