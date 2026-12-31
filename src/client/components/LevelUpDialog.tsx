import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { createPortal } from 'react-dom';
import type { Socket } from 'socket.io-client';
import {
  ADVANCEMENT_LABELS,
  DAGGERHEART_CATALOG,
  MAX_EXPERIENCES,
  MAX_PROFICIENCY,
  PROGRESSION_TRAIT_KEYS,
  advancementSlotStates,
  cloneExperiences,
  createDefaultLevelUpDraft,
  isPassiveDomainCard,
  maxDomainLoadoutForEquipped,
  effectiveTraitMarksForLevel,
  resolveLevelUp,
  tierAchievementForLevel,
  tierForLevel,
  tierLevels,
  type AdvancementSlotState,
  type LevelUpDraft,
  type LevelUpStatePayload,
  type LevelUpWizardStep,
  type LevelUpState,
  type SharedLevelUpDraft,
} from '../../shared/daggerheart';
import type {
  AdvancementChoice,
  AdvancementKind,
  CampaignCharacter,
  CharacterTrait,
} from '../../shared/daggerheart/types';
import type { Role } from '../../shared/types';
import { api } from '../lib/api';
import { participantApi } from '../lib/participantApi';
import { DomainCardPicker } from './DomainCardPicker';

const TRAIT_LABELS: Record<CharacterTrait, string> = {
  agility: 'Agility',
  strength: 'Strength',
  finesse: 'Finesse',
  instinct: 'Instinct',
  presence: 'Presence',
  knowledge: 'Knowledge',
};

const STEP_LABELS = [
  'Tier achievement',
  'Domain card',
  'Advancements',
  'Review',
] as const;

function stateFromCharacter(character: CampaignCharacter): LevelUpState {
  return {
    classId: character.classId,
    subclassId: character.subclassId,
    level: character.level,
    proficiency: character.proficiency,
    traits: { ...character.traits },
    experiences: cloneExperiences(character.experiences),
    domainLoadoutIds: [...character.domainLoadoutIds],
    domainVaultIds: [...character.domainVaultIds],
    progression: character.progression,
  };
}

function traitLabel(value: number): string {
  return value >= 0 ? `+${value}` : String(value);
}

function domainName(domainId: string): string {
  return (
    DAGGERHEART_CATALOG.domains.find((domain) => domain.id === domainId)
      ?.name ?? domainId
  );
}

function cardLabel(cardId: string): string {
  const card = DAGGERHEART_CATALOG.cards.find((entry) => entry.id === cardId);
  if (!card) return cardId;
  return `${card.name} — ${domainName(card.domainId)} · level ${card.level} · ${card.recallCost} recall`;
}

function subclassRankLabel(rank: 'foundation' | 'specialization' | 'mastery'): string {
  return rank === 'foundation'
    ? 'Foundation'
    : rank === 'specialization'
      ? 'Specialization'
      : 'Mastery';
}

function draftOnly(state: SharedLevelUpDraft): LevelUpDraft {
  return {
    level: state.level,
    step: state.step,
    newExperienceName: state.newExperienceName,
    advancements: state.advancements,
    activeOption: state.activeOption,
    traitDraft: state.traitDraft,
    experienceDraft: state.experienceDraft,
    domainDraft: state.domainDraft,
    multiclassDraft: state.multiclassDraft,
    acquiredCardId: state.acquiredCardId,
    acquiredCardLocation: state.acquiredCardLocation,
    movedToVaultCardIds: state.movedToVaultCardIds,
    exchangeEnabled: state.exchangeEnabled,
    exchangeRemovedId: state.exchangeRemovedId,
    exchangeAddedId: state.exchangeAddedId,
  };
}

function levelUpStateFromChoice(
  character: CampaignCharacter,
): { state: LevelUpState; targetLevel: number } | null {
  const targetLevel = character.progression.pendingLevelUps[0];
  if (!targetLevel) return null;
  return { state: stateFromCharacter(character), targetLevel };
}

export function LevelUpDialog({
  character,
  roomId,
  role,
  participantToken,
  socket,
  mandatory = false,
  onCompleted,
  onClose,
}: {
  character: CampaignCharacter;
  roomId: string;
  role: Role;
  participantToken?: string | null;
  socket?: Socket | null;
  mandatory?: boolean;
  onCompleted?: (character: CampaignCharacter) => void;
  onClose?: () => void;
}) {
  const [current, setCurrent] = useState<CampaignCharacter>(character);
  const stateInfo = useMemo(
    () => levelUpStateFromChoice(current),
    [current],
  );
  const targetLevel = stateInfo?.targetLevel ?? 0;
  const initialLevel = targetLevel || character.level + 1;
  const maxDomainLoadout = useMemo(
    () => maxDomainLoadoutForEquipped(current.equippedItems),
    [current.equippedItems],
  );
  const [draft, setDraft] = useState<LevelUpDraft>(() =>
    createDefaultLevelUpDraft(initialLevel),
  );
  const draftRef = useRef(draft);
  draftRef.current = draft;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [popupTop, setPopupTop] = useState<number | null>(null);
  const submittingRef = useRef(false);
  const onCompletedRef = useRef(onCompleted);
  const onCloseRef = useRef(onClose);
  onCompletedRef.current = onCompleted;
  onCloseRef.current = onClose;

  useEffect(() => {
    setCurrent(character);
  }, [character]);

  useEffect(() => {
    if (!targetLevel) return;
    const next = createDefaultLevelUpDraft(targetLevel);
    draftRef.current = next;
    setDraft(next);
    setError(null);
  }, [current.id, targetLevel]);

  useEffect(() => {
    if (!mandatory) return;
    function measureHeader(): void {
      const header = document.querySelector<HTMLElement>('.session-header');
      const bottom = header?.getBoundingClientRect().bottom ?? 0;
      setPopupTop(Math.max(12, Math.ceil(bottom + 10)));
    }
    measureHeader();
    window.addEventListener('resize', measureHeader);
    const header = document.querySelector<HTMLElement>('.session-header');
    const observer =
      header && typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(measureHeader)
        : null;
    if (header && observer) observer.observe(header);
    return () => {
      window.removeEventListener('resize', measureHeader);
      observer?.disconnect();
    };
  }, [mandatory]);

  useEffect(() => {
    if (!socket || !targetLevel) return;
    let active = true;
    const characterId = current.id;

    function emitUpdate(next: LevelUpDraft): void {
      if (!socket?.connected) return;
      socket.emit('level-up:update', { characterId, draft: next });
    }

    function applyRemote(state: SharedLevelUpDraft | null): void {
      if (!active) return;
      if (!state) {
        const currentDraft = draftRef.current;
        if (currentDraft.level === targetLevel) emitUpdate(currentDraft);
        return;
      }
      if (state.level !== targetLevel) {
        emitUpdate(draftRef.current);
        return;
      }
      const next = draftOnly(state);
      draftRef.current = next;
      setDraft(next);
    }

    function handleState(payload: LevelUpStatePayload): void {
      if (!active || payload.characterId !== characterId) return;
      applyRemote(payload.state);
    }

    function handleUpdated(payload: LevelUpStatePayload): void {
      if (!active || payload.characterId !== characterId) return;
      applyRemote(payload.state);
    }

    async function handleCleared(payload: {
      characterId?: string;
    }): Promise<void> {
      if (!active || payload.characterId !== characterId) return;
      if (submittingRef.current) return;
      try {
        const path = `/api/rooms/${roomId}/characters/${characterId}`;
        const response =
          role === 'player' && participantToken
            ? await participantApi<{ character: CampaignCharacter }>(
                participantToken,
                path,
              )
            : await api<{ character: CampaignCharacter }>(path);
        if (!active) return;
        setCurrent(response.character);
        onCompletedRef.current?.(response.character);
        if (
          response.character.progression.pendingLevelUps.length === 0 &&
          !mandatory
        ) {
          onCloseRef.current?.();
        }
      } catch {
        // The characters:changed event also refreshes room state.
      }
    }

    function join(): void {
      if (!socket?.connected) return;
      socket.emit('level-up:join', { characterId });
    }

    socket.on('level-up:state', handleState);
    socket.on('level-up:updated', handleUpdated);
    socket.on('level-up:cleared', handleCleared);
    socket.on('connect', join);
    join();

    return () => {
      active = false;
      socket.off('level-up:state', handleState);
      socket.off('level-up:updated', handleUpdated);
      socket.off('level-up:cleared', handleCleared);
      socket.off('connect', join);
    };
  }, [socket, roomId, current.id, targetLevel, role, participantToken, mandatory]);

  if (!stateInfo || !stateInfo.state || !targetLevel) {
    return (
      <section
        className={
          mandatory
            ? 'level-up-dialog is-popup'
            : 'character-dialog level-up-dialog'
        }
        role="dialog"
        aria-modal={mandatory ? 'false' : 'true'}
      >
        <header className="character-dialog-head">
          <div>
            <span className="eyebrow">Level up</span>
            <h2>No pending level-up</h2>
          </div>
          {!mandatory && onClose ? (
            <button
              className="icon-button"
              type="button"
              onClick={onClose}
              aria-label="Close level up"
            >
              ×
            </button>
          ) : null}
        </header>
        <p className="muted">
          This character has no outstanding level-up choices.
        </p>
      </section>
    );
  }

  const currentState = stateInfo.state;
  const targetTier = tierForLevel(targetLevel);
  const achievement = tierAchievementForLevel(targetLevel);
  const classRecord = DAGGERHEART_CATALOG.classes.find(
    (entry) => entry.id === currentState.classId,
  );

  function updateDraft(patch: Partial<LevelUpDraft>): void {
    const next = { ...draftRef.current, ...patch };
    draftRef.current = next;
    setDraft(next);
    if (socket?.connected) {
      socket.emit('level-up:update', {
        characterId: current.id,
        draft: next,
      });
    }
  }

  const effectiveExperienceNames = [
    ...currentState.experiences.map((experience) => experience.name),
    ...(achievement.newExperience && draft.newExperienceName.trim()
      ? [draft.newExperienceName.trim()]
      : []),
  ];

  const slotStates = advancementSlotStates({
    classId: currentState.classId,
    targetLevel,
    proficiency: currentState.proficiency + (achievement.proficiency ? 1 : 0),
    progression: currentState.progression,
    draftAdvancements: draft.advancements,
    experienceNames: effectiveExperienceNames,
  });

  const picksUsed = draft.advancements.reduce(
    (total, choice) => total + (choice.cost ?? 1),
    0,
  );
  const canAddCost = (cost: 1 | 2): boolean =>
    picksUsed + cost <= 2 && (cost === 1 || picksUsed === 0);

  const markedTraits = new Set(
    effectiveTraitMarksForLevel(currentState.progression, targetLevel),
  );
  for (const choice of draft.advancements) {
    if (choice.kind === 'traits' && choice.traits) {
      for (const trait of choice.traits) markedTraits.add(trait);
    }
  }

  const draftMulticlass =
    draft.advancements.find((choice) => choice.kind === 'multiclass')
      ?.multiclass ?? currentState.progression.multiclass;
  const existingMulticlass = currentState.progression.multiclass;
  const primarySubclass = DAGGERHEART_CATALOG.subclasses.find(
    (entry) => entry.id === currentState.subclassId,
  );
  const draftSubclassUpgrades = draft.advancements.filter(
    (choice) => choice.kind === 'subclass',
  ).length;
  let nextSubclassRank: 'foundation' | 'specialization' | 'mastery' =
    currentState.progression.subclassRank;
  for (let index = 0; index <= draftSubclassUpgrades; index += 1) {
    nextSubclassRank =
      nextSubclassRank === 'foundation' ? 'specialization' : 'mastery';
  }
  const subclassUpgradeFeatures =
    nextSubclassRank === 'specialization'
      ? primarySubclass?.specializationFeatures ?? []
      : nextSubclassRank === 'mastery'
        ? primarySubclass?.masteryFeatures ?? []
        : [];

  function accessibleCards(options: {
    maxLevel?: number;
    includeDraftMulticlass?: boolean;
  } = {}): Array<(typeof DAGGERHEART_CATALOG.cards)[number]> {
    const level = targetLevel;
    const capLevel = options.maxLevel ?? level;
    const mc = options.includeDraftMulticlass
      ? (draftMulticlass ?? null)
      : existingMulticlass;
    return DAGGERHEART_CATALOG.cards.filter((card) => {
      if (card.level > level || card.level > capLevel) return false;
      if (classRecord?.domains.includes(card.domainId)) return true;
      if (mc && card.domainId === mc.domainId) {
        return card.level <= Math.ceil(level / 2);
      }
      return false;
    });
  }

  const acquiredBefore = new Set([
    ...current.domainLoadoutIds,
    ...current.domainVaultIds,
  ]);
  const existingDomainCards = [...current.domainLoadoutIds, ...current.domainVaultIds]
    .map((cardId) =>
      DAGGERHEART_CATALOG.cards.find((card) => card.id === cardId),
    )
    .filter(
      (card): card is (typeof DAGGERHEART_CATALOG.cards)[number] =>
        Boolean(card),
    );
  const domainAdvancementCardIds = new Set(
    draft.advancements
      .filter((choice) => choice.kind === 'domain' && choice.cardId)
      .map((choice) => choice.cardId!),
  );

  const exchangeRemovedCard = draft.exchangeRemovedId
    ? DAGGERHEART_CATALOG.cards.find(
        (card) => card.id === draft.exchangeRemovedId,
      )
    : null;
  const exchangeAddedCards = accessibleCards({
    maxLevel: exchangeRemovedCard?.level ?? targetLevel,
    includeDraftMulticlass: true,
  });

  const previewChoices = {
    level: targetLevel,
    newExperienceName: achievement.newExperience
      ? draft.newExperienceName.trim()
      : undefined,
    advancements: draft.advancements,
    acquiredCardId: draft.acquiredCardId,
    acquiredCardLocation: draft.acquiredCardLocation,
    movedToVaultCardIds: draft.movedToVaultCardIds,
    exchange: draft.exchangeEnabled
      ? {
          removedCardId: draft.exchangeRemovedId,
          addedCardId: draft.exchangeAddedId,
        }
      : null,
  };
  const preview = resolveLevelUp(currentState, previewChoices, {
    completedBy: role === 'gm' ? 'gm' : 'player',
    maxDomainLoadout,
  });

  function addSimpleChoice(kind: AdvancementKind, tier: 2 | 3 | 4): void {
    const cost = kind === 'proficiency' || kind === 'multiclass' ? 2 : 1;
    if (!canAddCost(cost)) return;
    updateDraft({
      advancements: [
        ...draft.advancements,
        {
          kind,
          cost,
          tier,
          ...(kind === 'domain' ? { cardLocation: 'vault' as const } : {}),
        },
      ],
      activeOption: null,
    });
  }

  function addChoiceFromDraft(kind: AdvancementKind, tier: 2 | 3 | 4): void {
    const cost = kind === 'proficiency' || kind === 'multiclass' ? 2 : 1;
    if (!canAddCost(cost)) return;
    if (kind === 'traits') {
      if (draft.traitDraft.length !== 2) {
        setError('Choose two unmarked traits.');
        return;
      }
      updateDraft({
        advancements: [
          ...draft.advancements,
          {
            kind: 'traits',
            cost: 1,
            tier,
            traits: [draft.traitDraft[0]!, draft.traitDraft[1]!],
          },
        ],
        traitDraft: [],
        activeOption: null,
      });
    } else if (kind === 'experiences') {
      if (draft.experienceDraft.length !== 2) {
        setError('Choose two Experiences.');
        return;
      }
      updateDraft({
        advancements: [
          ...draft.advancements,
          {
            kind: 'experiences',
            cost: 1,
            tier,
            experienceNames: [
              draft.experienceDraft[0]!,
              draft.experienceDraft[1]!,
            ],
          },
        ],
        experienceDraft: [],
        activeOption: null,
      });
    } else if (kind === 'domain') {
      if (!draft.domainDraft.cardId) {
        setError('Choose an additional domain card.');
        return;
      }
      updateDraft({
        advancements: [
          ...draft.advancements,
          {
            kind: 'domain',
            cost: 1,
            tier,
            cardId: draft.domainDraft.cardId,
            cardLocation: draft.domainDraft.location,
          },
        ],
        domainDraft: { cardId: '', location: 'vault' },
        activeOption: null,
      });
    } else if (kind === 'multiclass') {
      if (
        !draft.multiclassDraft.classId ||
        !draft.multiclassDraft.domainId ||
        !draft.multiclassDraft.subclassId
      ) {
        setError('Choose the multiclass class, domain, and subclass.');
        return;
      }
      updateDraft({
        advancements: [
          {
            kind: 'multiclass',
            cost: 2,
            tier,
            multiclass: { ...draft.multiclassDraft },
          },
        ],
        activeOption: null,
      });
    } else {
      addSimpleChoice(kind, tier);
      return;
    }
    setError(null);
  }

  function removeChoice(index: number): void {
    updateDraft({
      advancements: draft.advancements.filter((_, i) => i !== index),
      activeOption: null,
    });
  }

  function optionsByKind(): Map<AdvancementKind, AdvancementSlotState[]> {
    const map = new Map<AdvancementKind, AdvancementSlotState[]>();
    for (const state of slotStates) {
      if (!state.available) continue;
      const list = map.get(state.kind) ?? [];
      list.push(state);
      map.set(state.kind, list);
    }
    return map;
  }

  async function submitLevelUp(): Promise<void> {
    if (busy) return;
    if (!preview.ok) {
      setError(
        preview.errors[0] ?? 'Fix the level-up choices before continuing.',
      );
      return;
    }
    setBusy(true);
    submittingRef.current = true;
    setError(null);
    try {
      const body = previewChoices;
      const path = `/api/rooms/${roomId}/characters/${current.id}/level-up`;
      const init: RequestInit = {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      };
      const response =
        role === 'player' && participantToken
          ? await participantApi<{ character: CampaignCharacter }>(
              participantToken,
              path,
              init,
            )
          : await api<{ character: CampaignCharacter }>(path, init);
      setCurrent(response.character);
      onCompleted?.(response.character);
      if (
        response.character.progression.pendingLevelUps.length === 0 &&
        !mandatory
      ) {
        onClose?.();
      }
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Could not complete the level-up.',
      );
    } finally {
      submittingRef.current = false;
      setBusy(false);
    }
  }

  const options = optionsByKind();
  const multiclassClass = DAGGERHEART_CATALOG.classes.find(
    (entry) => entry.id === draft.multiclassDraft.classId,
  );
  const multiclassSubclass = DAGGERHEART_CATALOG.subclasses.find(
    (entry) => entry.id === draft.multiclassDraft.subclassId,
  );

  const content = (
    <section
      className={
        mandatory
          ? 'level-up-dialog is-popup'
          : 'character-dialog level-up-dialog'
      }
      role="dialog"
      aria-modal={mandatory ? 'false' : 'true'}
      aria-labelledby="level-up-title"
    >
      <header className="character-dialog-head">
        <div>
          <span className="eyebrow">
            {role === 'gm' ? 'GM level-up helper' : 'Level up'}
          </span>
          <h2 id="level-up-title">
            {current.name} · Level {currentState.level} → {targetLevel}
          </h2>
          <p className="muted small">
            Tier {targetTier} · {tierLevels(targetTier)}
            {socket ? ' · Live shared draft' : ''}
          </p>
        </div>
        {!mandatory && onClose ? (
          <button
            className="icon-button"
            type="button"
            onClick={onClose}
            aria-label="Close level up"
            disabled={busy}
          >
            ×
          </button>
        ) : null}
      </header>

      <div className="level-up-steps" aria-label="Level up steps">
        {STEP_LABELS.map((label, index) => (
          <span
            key={label}
            className={
              index === draft.step
                ? 'character-step active'
                : index < draft.step
                  ? 'character-step done'
                  : 'character-step'
            }
          >
            <strong>{index + 1}</strong> {label}
          </span>
        ))}
      </div>

      <div className="level-up-body">
        {draft.step === 0 ? (
          <div className="level-up-section">
            <h3>Tier achievement</h3>
            {achievement.newExperience ? (
              <>
                <p className="muted small">
                  Level {targetLevel} grants a new Experience at +2
                  {achievement.proficiency
                    ? ' and permanently increases Proficiency by 1'
                    : ''}
                  .
                  {achievement.clearTraitMarks
                    ? ' All marks on character traits are cleared before choosing advancements.'
                    : ''}
                </p>
                <label className="field">
                  <span>New Experience name</span>
                  <input
                    value={draft.newExperienceName}
                    maxLength={60}
                    placeholder="e.g. Held the Broken Bridge"
                    onChange={(event) =>
                      updateDraft({ newExperienceName: event.target.value })
                    }
                  />
                </label>
                {currentState.experiences.length >= MAX_EXPERIENCES ? (
                  <p className="notice warning">
                    Experience slots are already at the maximum of{' '}
                    {MAX_EXPERIENCES}.
                  </p>
                ) : null}
              </>
            ) : (
              <p className="muted">
                No tier achievement is gained at level {targetLevel}.
              </p>
            )}
            <p className="muted small">
              Combat stats: level increases damage thresholds by +1. Current
              Hit Points and Stress stay unchanged.
            </p>
          </div>
        ) : null}

        {draft.step === 1 ? (
          <div className="level-up-section">
            <h3>Domain card</h3>
            <p className="muted small">
              Acquire a new domain card at your level or lower from your
              class’s domains
              {existingMulticlass || draftMulticlass
                ? ' (or your multiclass domain at half your level, rounded up)'
                : ''}
              . Your loadout can hold {maxDomainLoadout} cards. Acquired
              cards are greyed out. You can also exchange one previously
              acquired card for another card of the same level or lower.
            </p>
            {!existingMulticlass && !draftMulticlass ? (
              <p className="muted small">
                If you choose Multiclass in the Advancements step, you can
                return here to choose from that domain at half your level
                (rounded up).
              </p>
            ) : null}
            <DomainCardPicker
              cards={accessibleCards({ includeDraftMulticlass: true })}
              selectedCardId={draft.acquiredCardId}
              onSelect={(cardId) =>
                updateDraft({
                  acquiredCardId: cardId,
                  ...(isPassiveDomainCard(cardId)
                    ? { acquiredCardLocation: 'vault' as const }
                    : {}),
                })
              }
              acquiredCardIds={[
                ...acquiredBefore,
                ...domainAdvancementCardIds,
              ]}
            />
            <label className="field">
              <span>Add new card to</span>
              <select
                value={draft.acquiredCardLocation}
                onChange={(event) =>
                  updateDraft({
                    acquiredCardLocation: event.target.value as
                      | 'loadout'
                      | 'vault',
                  })
                }
              >
                <option
                  value="loadout"
                  disabled={isPassiveDomainCard(draft.acquiredCardId)}
                >
                  Loadout
                </option>
                <option value="vault">Vault</option>
              </select>
            </label>
            {draft.acquiredCardId &&
            isPassiveDomainCard(draft.acquiredCardId) ? (
              <p className="notice warning small">
                This is a passive domain card. It stays in your vault and its
                choices can be managed from the Domain cards drawer.
              </p>
            ) : null}
            {draft.acquiredCardLocation === 'loadout' &&
            current.domainLoadoutIds.length >= maxDomainLoadout ? (
              <p className="notice warning small">
                Your loadout is full. This card will be moved to your vault
                instead at no cost.
              </p>
            ) : null}
            <fieldset className="character-fieldset">
              <legend>Move loadout cards to vault (free)</legend>
              {current.domainLoadoutIds.length === 0 ? (
                <p className="muted small">No cards in your loadout.</p>
              ) : (
                <div className="level-up-check-grid">
                  {current.domainLoadoutIds.map((cardId) => {
                    const checked =
                      draft.movedToVaultCardIds.includes(cardId);
                    return (
                      <label
                        key={cardId}
                        className={
                          checked
                            ? 'level-up-check selected'
                            : 'level-up-check'
                        }
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            updateDraft({
                              movedToVaultCardIds: checked
                                ? draft.movedToVaultCardIds.filter(
                                    (entry) => entry !== cardId,
                                  )
                                : [...draft.movedToVaultCardIds, cardId],
                            })
                          }
                        />
                        <span>{cardLabel(cardId)}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </fieldset>
            <label className="character-toggle">
              <input
                type="checkbox"
                checked={draft.exchangeEnabled}
                onChange={(event) =>
                  updateDraft({
                    exchangeEnabled: event.target.checked,
                    exchangeRemovedId: '',
                    exchangeAddedId: '',
                  })
                }
              />
              <span>
                <strong>Exchange a previously acquired domain card</strong>
                <small>
                  Optional. Replace one card with a card of the same level or
                  lower.
                </small>
              </span>
            </label>
            {draft.exchangeEnabled ? (
              <>
                <div className="level-up-subsection">
                  <h4 className="sheet-subheading">Card to exchange out</h4>
                  <DomainCardPicker
                    cards={existingDomainCards}
                    selectedCardId={draft.exchangeRemovedId}
                    onSelect={(cardId) =>
                      updateDraft({
                        exchangeRemovedId: cardId,
                        exchangeAddedId: '',
                      })
                    }
                  />
                </div>
                {draft.exchangeRemovedId ? (
                  <div className="level-up-subsection">
                    <h4 className="sheet-subheading">Replacement card</h4>
                    <DomainCardPicker
                      cards={exchangeAddedCards}
                      selectedCardId={draft.exchangeAddedId}
                      onSelect={(cardId) =>
                        updateDraft({ exchangeAddedId: cardId })
                      }
                      acquiredCardIds={[
                        ...acquiredBefore,
                        ...domainAdvancementCardIds,
                      ]}
                    />
                  </div>
                ) : null}
              </>
            ) : null}
          </div>
        ) : null}

        {draft.step === 2 ? (
          <div className="level-up-section">
            <h3>Choose two advancements</h3>
            <p className="muted small">
              Pick two options with unmarked slots from Tier {targetTier} or
              below. Proficiency and Multiclass use both picks. Slots chosen:{' '}
              {picksUsed} / 2.
            </p>
            {draft.advancements.length > 0 ? (
              <ul className="level-up-choice-list">
                {draft.advancements.map((choice, index) => (
                  <li key={`${choice.kind}-${choice.tier}-${index}`}>
                    <span>
                      <strong>{ADVANCEMENT_LABELS[choice.kind]}</strong> · Tier{' '}
                      {choice.tier}
                      {choice.kind === 'traits' && choice.traits
                        ? ` · ${choice.traits
                            .map((trait) => TRAIT_LABELS[trait])
                            .join(', ')}`
                        : ''}
                      {choice.kind === 'experiences' && choice.experienceNames
                        ? ` · ${choice.experienceNames.join(', ')}`
                        : ''}
                      {choice.kind === 'domain' && choice.cardId
                        ? ` · ${cardLabel(choice.cardId)} (${choice.cardLocation ?? 'vault'})`
                        : ''}
                      {choice.kind === 'multiclass' && choice.multiclass
                        ? ` · ${
                            DAGGERHEART_CATALOG.classes.find(
                              (c) => c.id === choice.multiclass!.classId,
                            )?.name ?? choice.multiclass.classId
                          }`
                        : ''}
                    </span>
                    <button
                      className="button ghost small"
                      type="button"
                      onClick={() => removeChoice(index)}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}

            {picksUsed < 2 ? (
              <div className="level-up-options">
                {(Object.keys(ADVANCEMENT_LABELS) as AdvancementKind[])
                  .filter((kind) => (options.get(kind)?.length ?? 0) > 0)
                  .map((kind) => (
                    <div className="level-up-option-group" key={kind}>
                      <div className="level-up-option-head">
                        <strong>{ADVANCEMENT_LABELS[kind]}</strong>
                      </div>
                      <div className="level-up-option-buttons">
                        {options.get(kind)?.map((slot) => {
                          const cost = slot.cost;
                          const disabled = !canAddCost(cost);
                          const isActive =
                            draft.activeOption?.kind === kind &&
                            draft.activeOption.tier === slot.tier;
                          return (
                            <button
                              key={`${kind}-${slot.tier}`}
                              className={
                                isActive
                                  ? 'button small is-active'
                                  : 'button ghost small'
                              }
                              type="button"
                              disabled={disabled}
                              onClick={() => {
                                setError(null);
                                if (
                                  kind === 'traits' ||
                                  kind === 'experiences' ||
                                  kind === 'domain' ||
                                  kind === 'multiclass' ||
                                  kind === 'subclass'
                                ) {
                                  updateDraft({
                                    activeOption: isActive
                                      ? null
                                      : { kind, tier: slot.tier },
                                    traitDraft: [],
                                    experienceDraft: [],
                                    domainDraft: {
                                      cardId: '',
                                      location: 'vault',
                                    },
                                    multiclassDraft: {
                                      classId: '',
                                      domainId: '',
                                      subclassId: '',
                                    },
                                  });
                                } else {
                                  addSimpleChoice(kind, slot.tier);
                                }
                              }}
                            >
                              Tier {slot.tier} slot ({slot.remaining} left)
                            </button>
                          );
                        })}
                      </div>
                      {draft.activeOption?.kind === kind ? (
                        <div className="level-up-option-config">
                          {kind === 'subclass' ? (
                            <>
                              <p>
                                <strong>
                                  {primarySubclass?.name ?? 'Subclass'} —{' '}
                                  {subclassRankLabel(
                                    currentState.progression.subclassRank,
                                  )}{' '}
                                  → {subclassRankLabel(nextSubclassRank)}
                                </strong>
                              </p>
                              {primarySubclass?.summary ? (
                                <p className="muted small">
                                  {primarySubclass.summary}
                                </p>
                              ) : null}
                              <p className="muted small">
                                Upgrading your subclass grants its{' '}
                                {subclassRankLabel(
                                  nextSubclassRank,
                                ).toLowerCase()}{' '}
                                feature
                                {subclassUpgradeFeatures.length === 1
                                  ? ''
                                  : 's'}
                                :
                              </p>
                              {subclassUpgradeFeatures.map((feature) => (
                                <p key={feature.name} className="muted small">
                                  <strong>{feature.name}:</strong>{' '}
                                  {feature.summary}
                                </p>
                              ))}
                              <button
                                className="button primary small"
                                type="button"
                                onClick={() =>
                                  addChoiceFromDraft(
                                    kind,
                                    draft.activeOption!.tier,
                                  )
                                }
                              >
                                Add upgraded subclass
                              </button>
                            </>
                          ) : null}
                          {kind === 'traits' ? (
                            <>
                              <p className="muted small">
                                Choose two unmarked traits. Marked traits cannot
                                be raised again until level 5 or 8 clears marks.
                              </p>
                              <div className="level-up-check-grid">
                                {PROGRESSION_TRAIT_KEYS.map((trait) => {
                                  const selected =
                                    draft.traitDraft.includes(trait);
                                  const marked = markedTraits.has(trait);
                                  return (
                                    <label
                                      key={trait}
                                      className={
                                        selected
                                          ? 'level-up-check selected'
                                          : 'level-up-check'
                                      }
                                    >
                                      <input
                                        type="checkbox"
                                        checked={selected}
                                        disabled={marked && !selected}
                                        onChange={() => {
                                          updateDraft({
                                            traitDraft: selected
                                              ? draft.traitDraft.filter(
                                                  (entry) => entry !== trait,
                                                )
                                              : draft.traitDraft.length >= 2
                                                ? draft.traitDraft
                                                : [...draft.traitDraft, trait],
                                          });
                                        }}
                                      />
                                      <span>
                                        <span
                                          className={
                                            marked
                                              ? 'trait-mark-dot is-marked'
                                              : 'trait-mark-dot'
                                          }
                                          aria-label={
                                            marked ? 'Marked' : 'Unmarked'
                                          }
                                          title={
                                            marked ? 'Marked' : 'Unmarked'
                                          }
                                        />
                                        {TRAIT_LABELS[trait]}{' '}
                                        {traitLabel(currentState.traits[trait])}
                                      </span>
                                    </label>
                                  );
                                })}
                              </div>
                              <button
                                className="button primary small"
                                type="button"
                                onClick={() =>
                                  addChoiceFromDraft(
                                    kind,
                                    draft.activeOption!.tier,
                                  )
                                }
                              >
                                Add trait advancement
                              </button>
                            </>
                          ) : null}
                          {kind === 'experiences' ? (
                            <>
                              <p className="muted small">
                                Choose two Experiences to increase by +1.
                              </p>
                              <div className="level-up-check-grid">
                                {effectiveExperienceNames.map((name) => {
                                  const selected =
                                    draft.experienceDraft.includes(name);
                                  const source = currentState.experiences.find(
                                    (experience) => experience.name === name,
                                  );
                                  return (
                                    <label
                                      key={name}
                                      className={
                                        selected
                                          ? 'level-up-check selected'
                                          : 'level-up-check'
                                      }
                                    >
                                      <input
                                        type="checkbox"
                                        checked={selected}
                                        onChange={() =>
                                          updateDraft({
                                            experienceDraft: selected
                                              ? draft.experienceDraft.filter(
                                                  (entry) => entry !== name,
                                                )
                                              : draft.experienceDraft.length >= 2
                                                ? draft.experienceDraft
                                                : [...draft.experienceDraft, name],
                                          })
                                        }
                                      />
                                      <span>
                                        {name}{' '}
                                        {source
                                          ? traitLabel(source.modifier)
                                          : '+2'}
                                      </span>
                                    </label>
                                  );
                                })}
                              </div>
                              <button
                                className="button primary small"
                                type="button"
                                onClick={() =>
                                  addChoiceFromDraft(
                                    kind,
                                    draft.activeOption!.tier,
                                  )
                                }
                              >
                                Add Experience advancement
                              </button>
                            </>
                          ) : null}
                          {kind === 'domain' ? (
                            <>
                              <DomainCardPicker
                                cards={accessibleCards({
                                  includeDraftMulticlass: true,
                                })}
                                selectedCardId={draft.domainDraft.cardId}
                                onSelect={(cardId) =>
                                  updateDraft({
                                    domainDraft: {
                                      ...draft.domainDraft,
                                      cardId,
                                      ...(isPassiveDomainCard(cardId)
                                        ? { location: 'vault' as const }
                                        : {}),
                                    },
                                  })
                                }
                                acquiredCardIds={[
                                  ...acquiredBefore,
                                  ...domainAdvancementCardIds,
                                  ...(draft.acquiredCardId
                                    ? [draft.acquiredCardId]
                                    : []),
                                ]}
                              />
                              <label className="field">
                                <span>Add to</span>
                                <select
                                  value={draft.domainDraft.location}
                                  onChange={(event) =>
                                    updateDraft({
                                      domainDraft: {
                                        ...draft.domainDraft,
                                        location: event.target.value as
                                          | 'loadout'
                                          | 'vault',
                                      },
                                    })
                                  }
                                >
                                  <option value="vault">Vault</option>
                                  <option
                                    value="loadout"
                                    disabled={isPassiveDomainCard(
                                      draft.domainDraft.cardId,
                                    )}
                                  >
                                    Loadout
                                  </option>
                                </select>
                              </label>
                              {isPassiveDomainCard(draft.domainDraft.cardId) ? (
                                <p className="notice warning small">
                                  This passive card stays in your vault.
                                </p>
                              ) : null}
                              <button
                                className="button primary small"
                                type="button"
                                onClick={() =>
                                  addChoiceFromDraft(
                                    kind,
                                    draft.activeOption!.tier,
                                  )
                                }
                              >
                                Add domain advancement
                              </button>
                            </>
                          ) : null}
                          {kind === 'multiclass' ? (
                            <>
                              <p className="muted small">
                                Multiclassing uses both picks. Choose an
                                additional class, one of its domains, and one
                                foundation subclass. It crosses out the other
                                multiclass options and this tier’s upgraded
                                subclass option.
                              </p>
                              <label className="field">
                                <span>New class</span>
                                <select
                                  value={draft.multiclassDraft.classId}
                                  onChange={(event) => {
                                    const classId = event.target.value;
                                    const nextClass =
                                      DAGGERHEART_CATALOG.classes.find(
                                        (entry) => entry.id === classId,
                                      );
                                    updateDraft({
                                      multiclassDraft: {
                                        classId,
                                        domainId:
                                          nextClass?.domains[0] ?? '',
                                        subclassId:
                                          nextClass?.subclassIds[0] ?? '',
                                      },
                                    });
                                  }}
                                >
                                  <option value="">Choose a class…</option>
                                  {DAGGERHEART_CATALOG.classes
                                    .filter(
                                      (entry) =>
                                        entry.id !== currentState.classId,
                                    )
                                    .map((entry) => (
                                      <option key={entry.id} value={entry.id}>
                                        {entry.name}
                                      </option>
                                    ))}
                                </select>
                              </label>
                              <label className="field">
                                <span>Multiclass domain</span>
                                <select
                                  value={draft.multiclassDraft.domainId}
                                  onChange={(event) =>
                                    updateDraft({
                                      multiclassDraft: {
                                        ...draft.multiclassDraft,
                                        domainId: event.target.value,
                                      },
                                    })
                                  }
                                >
                                  {(multiclassClass?.domains ?? []).map(
                                    (domainId) => (
                                      <option key={domainId} value={domainId}>
                                        {domainName(domainId)}
                                      </option>
                                    ),
                                  )}
                                </select>
                              </label>
                              <label className="field">
                                <span>Foundation subclass</span>
                                <select
                                  value={draft.multiclassDraft.subclassId}
                                  onChange={(event) =>
                                    updateDraft({
                                      multiclassDraft: {
                                        ...draft.multiclassDraft,
                                        subclassId: event.target.value,
                                      },
                                    })
                                  }
                                >
                                  {(multiclassClass?.subclassIds ?? []).map(
                                    (subclassId) => (
                                      <option
                                        key={subclassId}
                                        value={subclassId}
                                      >
                                        {DAGGERHEART_CATALOG.subclasses.find(
                                          (entry) => entry.id === subclassId,
                                        )?.name ?? subclassId}
                                      </option>
                                    ),
                                  )}
                                </select>
                              </label>
                              {multiclassSubclass ? (
                                <div className="muted small">
                                  {multiclassSubclass.foundationFeatures.map(
                                    (feature) => (
                                      <p key={feature.name}>
                                        <strong>{feature.name}:</strong>{' '}
                                        {feature.summary}
                                      </p>
                                    ),
                                  )}
                                </div>
                              ) : null}
                              <button
                                className="button primary small"
                                type="button"
                                onClick={() =>
                                  addChoiceFromDraft(
                                    kind,
                                    draft.activeOption!.tier,
                                  )
                                }
                              >
                                Add multiclass
                              </button>
                            </>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  ))}
              </div>
            ) : null}
            {picksUsed < 2 && currentState.proficiency >= MAX_PROFICIENCY ? (
              <p className="muted small">
                Proficiency is capped at {MAX_PROFICIENCY}.
              </p>
            ) : null}
          </div>
        ) : null}

        {draft.step === 3 ? (
          <div className="level-up-section">
            <h3>Review level-up</h3>
            {preview.ok && preview.state ? (
              <div className="level-up-summary">
                <p>
                  <strong>Level:</strong> {currentState.level} →{' '}
                  {preview.state.level} (Tier {tierForLevel(preview.state.level)})
                </p>
                <p>
                  <strong>Proficiency:</strong> {currentState.proficiency} →{' '}
                  {preview.state.proficiency}
                  {achievement.proficiency
                    ? ' (tier achievement included)'
                    : ''}
                </p>
                {achievement.newExperience ? (
                  <p>
                    <strong>New Experience:</strong>{' '}
                    {draft.newExperienceName.trim()} +2
                  </p>
                ) : null}
                <p>
                  <strong>Damage thresholds:</strong> +1 from level (total{' '}
                  {current.damageThresholds.major + 1} /{' '}
                  {current.damageThresholds.severe + 1})
                </p>
                <p>
                  <strong>Advancements:</strong>{' '}
                  {draft.advancements
                    .map(
                      (choice) =>
                        `${ADVANCEMENT_LABELS[choice.kind]} (Tier ${choice.tier})`,
                    )
                    .join(' · ')}
                </p>
                <p>
                  <strong>New domain card:</strong>{' '}
                  {cardLabel(draft.acquiredCardId)} →{' '}
                  {preview.state.domainVaultIds.includes(draft.acquiredCardId)
                    ? 'vault'
                    : 'loadout'}
                  {draft.acquiredCardLocation === 'loadout' &&
                  preview.state.domainVaultIds.includes(draft.acquiredCardId)
                    ? ' (loadout full)'
                    : ''}
                </p>
                {draft.exchangeEnabled &&
                draft.exchangeRemovedId &&
                draft.exchangeAddedId ? (
                  <p>
                    <strong>Exchange:</strong>{' '}
                    {
                      DAGGERHEART_CATALOG.cards.find(
                        (c) => c.id === draft.exchangeRemovedId,
                      )?.name
                    }{' '}
                    →{' '}
                    {
                      DAGGERHEART_CATALOG.cards.find(
                        (c) => c.id === draft.exchangeAddedId,
                      )?.name
                    }
                  </p>
                ) : null}
                <p className="muted small">
                  Loadout after level-up:{' '}
                  {preview.state.domainLoadoutIds.length} /{' '}
                  {maxDomainLoadout} cards. Current Hit Points and Stress are
                  unchanged.
                </p>
              </div>
            ) : (
              <div className="notice error" role="alert">
                <strong>Fix these before completing level-up:</strong>
                <ul>
                  {preview.errors.map((message, index) => (
                    <li key={`${index}-${message}`}>{message}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : null}
      </div>

      {error ? (
        <p className="notice error level-up-error" role="alert">
          {error}
        </p>
      ) : null}

      <footer className="character-dialog-actions">
        {!mandatory && onClose ? (
          <button
            className="button ghost"
            type="button"
            onClick={onClose}
            disabled={busy}
          >
            Cancel
          </button>
        ) : (
          <span />
        )}
        <div className="character-dialog-actions-right">
          {draft.step > 0 ? (
            <button
              className="button"
              type="button"
              onClick={() =>
                updateDraft({
                  step: Math.max(0, draft.step - 1) as LevelUpWizardStep,
                })
              }
              disabled={busy}
            >
              Back
            </button>
          ) : null}
          {draft.step < 3 ? (
            <button
              className="button primary"
              type="button"
              onClick={() => {
                setError(null);
                updateDraft({
                  step: Math.min(3, draft.step + 1) as LevelUpWizardStep,
                });
              }}
              disabled={
                (draft.step === 0 &&
                  achievement.newExperience &&
                  !draft.newExperienceName.trim()) ||
                (draft.step === 1 &&
                  (!draft.acquiredCardId ||
                    (draft.exchangeEnabled &&
                      (!draft.exchangeRemovedId || !draft.exchangeAddedId)))) ||
                (draft.step === 2 && picksUsed !== 2)
              }
            >
              Next
            </button>
          ) : (
            <button
              className="button primary"
              type="button"
              onClick={() => void submitLevelUp()}
              disabled={busy || !preview.ok}
            >
              {busy
                ? 'Completing...'
                : current.progression.pendingLevelUps.length > 1
                  ? 'Complete level and continue'
                  : 'Complete level-up'}
            </button>
          )}
        </div>
      </footer>
    </section>
  );

  if (mandatory) {
    const popupStyle: CSSProperties | undefined =
      popupTop !== null
        ? ({
            '--level-up-popup-top': `${popupTop}px`,
            '--level-up-popup-max-height': `calc(100vh - ${popupTop + 12}px)`,
          } as CSSProperties)
        : undefined;
    return (
      <div className="level-up-popup-shell" style={popupStyle}>
        {content}
      </div>
    );
  }
  return createPortal(
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose?.();
      }}
    >
      {content}
    </div>,
    document.body,
  );
}
