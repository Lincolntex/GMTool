import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ADVANCEMENT_LABELS,
  DAGGERHEART_CATALOG,
  MAX_DOMAIN_LOADOUT,
  MAX_EXPERIENCES,
  MAX_PROFICIENCY,
  PROGRESSION_TRAIT_KEYS,
  advancementSlotStates,
  effectiveTraitMarksForLevel,
  resolveLevelUp,
  tierAchievementForLevel,
  tierForLevel,
  tierLevels,
  type AdvancementSlotState,
  type LevelUpState,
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

const TRAIT_LABELS: Record<CharacterTrait, string> = {
  agility: 'Agility',
  strength: 'Strength',
  finesse: 'Finesse',
  instinct: 'Instinct',
  presence: 'Presence',
  knowledge: 'Knowledge',
};

function stateFromCharacter(character: CampaignCharacter): LevelUpState {
  return {
    classId: character.classId,
    subclassId: character.subclassId,
    level: character.level,
    proficiency: character.proficiency,
    traits: { ...character.traits },
    experiences: character.experiences.map((experience) => ({ ...experience })),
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
  mandatory = false,
  onCompleted,
  onClose,
}: {
  character: CampaignCharacter;
  roomId: string;
  role: Role;
  participantToken?: string | null;
  mandatory?: boolean;
  onCompleted?: (character: CampaignCharacter) => void;
  onClose?: () => void;
}) {
  const [current, setCurrent] = useState<CampaignCharacter>(character);
  const [step, setStep] = useState(0);
  const [newExperienceName, setNewExperienceName] = useState('');
  const [advancements, setAdvancements] = useState<AdvancementChoice[]>([]);
  const [activeOption, setActiveOption] = useState<{
    kind: AdvancementKind;
    tier: 2 | 3 | 4;
  } | null>(null);
  const [traitDraft, setTraitDraft] = useState<CharacterTrait[]>([]);
  const [experienceDraft, setExperienceDraft] = useState<string[]>([]);
  const [domainDraft, setDomainDraft] = useState<{
    cardId: string;
    location: 'loadout' | 'vault';
  }>({ cardId: '', location: 'vault' });
  const [multiclassDraft, setMulticlassDraft] = useState({
    classId: '',
    domainId: '',
    subclassId: '',
  });
  const [acquiredCardId, setAcquiredCardId] = useState('');
  const [acquiredCardLocation, setAcquiredCardLocation] = useState<
    'loadout' | 'vault'
  >('loadout');
  const [movedToVaultCardIds, setMovedToVaultCardIds] = useState<string[]>([]);
  const [exchangeEnabled, setExchangeEnabled] = useState(false);
  const [exchangeRemovedId, setExchangeRemovedId] = useState('');
  const [exchangeAddedId, setExchangeAddedId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setCurrent(character);
  }, [character]);

  const stateInfo = useMemo(
    () => levelUpStateFromChoice(current),
    [current],
  );

  useEffect(() => {
    setStep(0);
    setNewExperienceName('');
    setAdvancements([]);
    setActiveOption(null);
    setTraitDraft([]);
    setExperienceDraft([]);
    setDomainDraft({ cardId: '', location: 'vault' });
    setMulticlassDraft({ classId: '', domainId: '', subclassId: '' });
    setAcquiredCardId('');
    setAcquiredCardLocation('loadout');
    setMovedToVaultCardIds([]);
    setExchangeEnabled(false);
    setExchangeRemovedId('');
    setExchangeAddedId('');
    setError(null);
  }, [current.id, stateInfo?.targetLevel]);

  const currentState = stateInfo?.state ?? null;
  const targetLevel = stateInfo?.targetLevel ?? null;

  if (!stateInfo || !currentState || !targetLevel) {
    return (
      <div className={mandatory ? 'level-up-gate' : 'modal-backdrop'}>
        <section className={mandatory ? 'level-up-dialog' : 'character-dialog level-up-dialog'} role="dialog" aria-modal="true">
          <header className="character-dialog-head">
            <div>
              <span className="eyebrow">Level up</span>
              <h2>No pending level-up</h2>
            </div>
            {!mandatory && onClose ? (
              <button className="icon-button" type="button" onClick={onClose} aria-label="Close level up">
                ×
              </button>
            ) : null}
          </header>
          <p className="muted">This character has no outstanding level-up choices.</p>
        </section>
      </div>
    );
  }

  const targetTier = tierForLevel(targetLevel);
  const achievement = tierAchievementForLevel(targetLevel);
  const classRecord = DAGGERHEART_CATALOG.classes.find(
    (entry) => entry.id === currentState.classId,
  );
  const subclassRecord = DAGGERHEART_CATALOG.subclasses.find(
    (entry) => entry.id === currentState.subclassId,
  );

  const effectiveExperienceNames = [
    ...currentState.experiences.map((experience) => experience.name),
    ...(achievement.newExperience && newExperienceName.trim()
      ? [newExperienceName.trim()]
      : []),
  ];

  const slotStates = advancementSlotStates({
    classId: currentState.classId,
    targetLevel,
    proficiency: currentState.proficiency + (achievement.proficiency ? 1 : 0),
    progression: currentState.progression,
    draftAdvancements: advancements,
    experienceNames: effectiveExperienceNames,
  });

  const picksUsed = advancements.reduce(
    (total, choice) => total + (choice.cost ?? 1),
    0,
  );
  const canAddCost = (cost: 1 | 2): boolean =>
    picksUsed + cost <= 2 && (cost === 1 || picksUsed === 0);

  const markedTraits = new Set(effectiveTraitMarksForLevel(currentState.progression, targetLevel));
  for (const choice of advancements) {
    if (choice.kind === 'traits' && choice.traits) {
      for (const trait of choice.traits) markedTraits.add(trait);
    }
  }

  const draftMulticlass = advancements.find(
    (choice) => choice.kind === 'multiclass',
  )?.multiclass ?? currentState.progression.multiclass;
  const draftHasMulticlassChoice = advancements.some(
    (choice) => choice.kind === 'multiclass',
  );
  const existingMulticlass = currentState.progression.multiclass;

  function accessibleCards(options: {
    maxLevel?: number;
    includeDraftMulticlass?: boolean;
  } = {}): Array<(typeof DAGGERHEART_CATALOG.cards)[number]> {
    const level = stateInfo ? stateInfo.targetLevel : 1;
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
  const domainAdvancementCardIds = new Set(
    advancements
      .filter((choice) => choice.kind === 'domain' && choice.cardId)
      .map((choice) => choice.cardId!),
  );
  const availableStepFourCards = accessibleCards({
    includeDraftMulticlass: true,
  }).filter(
    (card) =>
      !acquiredBefore.has(card.id) &&
      !domainAdvancementCardIds.has(card.id) &&
      (!exchangeEnabled || card.id !== exchangeRemovedId),
  );

  const exchangeRemovedCard = exchangeRemovedId
    ? DAGGERHEART_CATALOG.cards.find((card) => card.id === exchangeRemovedId)
    : null;
  const exchangeAddedCards = accessibleCards({
    maxLevel: exchangeRemovedCard?.level ?? targetLevel,
    includeDraftMulticlass: true,
  }).filter(
    (card) =>
      card.id !== exchangeRemovedId &&
      !acquiredBefore.has(card.id) &&
      card.id !== acquiredCardId &&
      !domainAdvancementCardIds.has(card.id),
  );
  if (exchangeEnabled && !exchangeAddedId && exchangeRemovedId) {
    // no auto selection; user picks from the filtered list
  }

  const preview = resolveLevelUp(
    currentState,
    {
      level: targetLevel,
      newExperienceName: achievement.newExperience
        ? newExperienceName.trim()
        : undefined,
      advancements,
      acquiredCardId,
      acquiredCardLocation,
      movedToVaultCardIds,
      exchange: exchangeEnabled
        ? { removedCardId: exchangeRemovedId, addedCardId: exchangeAddedId }
        : null,
    },
    { completedBy: role === 'gm' ? 'gm' : 'player' },
  );

  function addSimpleChoice(kind: AdvancementKind, tier: 2 | 3 | 4): void {
    const cost = kind === 'proficiency' || kind === 'multiclass' ? 2 : 1;
    if (!canAddCost(cost)) return;
    setAdvancements((previous) => [
      ...previous,
      {
        kind,
        cost,
        tier,
        ...(kind === 'domain' ? { cardLocation: 'vault' as const } : {}),
      },
    ]);
    setActiveOption(null);
  }

  function addChoiceFromDraft(kind: AdvancementKind, tier: 2 | 3 | 4): void {
    const cost = kind === 'proficiency' || kind === 'multiclass' ? 2 : 1;
    if (!canAddCost(cost)) return;
    if (kind === 'traits') {
      if (traitDraft.length !== 2) {
        setError('Choose two unmarked traits.');
        return;
      }
      setAdvancements((previous) => [
        ...previous,
        {
          kind: 'traits',
          cost: 1,
          tier,
          traits: [traitDraft[0]!, traitDraft[1]!],
        },
      ]);
      setTraitDraft([]);
    } else if (kind === 'experiences') {
      if (experienceDraft.length !== 2) {
        setError('Choose two Experiences.');
        return;
      }
      setAdvancements((previous) => [
        ...previous,
        {
          kind: 'experiences',
          cost: 1,
          tier,
          experienceNames: [experienceDraft[0]!, experienceDraft[1]!],
        },
      ]);
      setExperienceDraft([]);
    } else if (kind === 'domain') {
      if (!domainDraft.cardId) {
        setError('Choose an additional domain card.');
        return;
      }
      setAdvancements((previous) => [
        ...previous,
        {
          kind: 'domain',
          cost: 1,
          tier,
          cardId: domainDraft.cardId,
          cardLocation: domainDraft.location,
        },
      ]);
      setDomainDraft({ cardId: '', location: 'vault' });
    } else if (kind === 'multiclass') {
      if (
        !multiclassDraft.classId ||
        !multiclassDraft.domainId ||
        !multiclassDraft.subclassId
      ) {
        setError('Choose the multiclass class, domain, and subclass.');
        return;
      }
      setAdvancements([
        {
          kind: 'multiclass',
          cost: 2,
          tier,
          multiclass: { ...multiclassDraft },
        },
      ]);
    } else {
      addSimpleChoice(kind, tier);
      return;
    }
    setError(null);
    setActiveOption(null);
  }

  function removeChoice(index: number): void {
    setAdvancements((previous) => previous.filter((_, i) => i !== index));
    setActiveOption(null);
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
      setError(preview.errors[0] ?? 'Fix the level-up choices before continuing.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const body = {
        level: targetLevel,
        newExperienceName: achievement.newExperience
          ? newExperienceName.trim()
          : undefined,
        advancements,
        acquiredCardId,
        acquiredCardLocation,
        movedToVaultCardIds,
        exchange: exchangeEnabled
          ? { removedCardId: exchangeRemovedId, addedCardId: exchangeAddedId }
          : null,
      };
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
      setBusy(false);
    }
  }

  const options = optionsByKind();
  const multiclassClass = DAGGERHEART_CATALOG.classes.find(
    (entry) => entry.id === multiclassDraft.classId,
  );
  const multiclassSubclass = DAGGERHEART_CATALOG.subclasses.find(
    (entry) => entry.id === multiclassDraft.subclassId,
  );

  const content = (
    <section
      className={
        mandatory
          ? 'level-up-dialog is-mandatory'
          : 'character-dialog level-up-dialog'
      }
      role="dialog"
      aria-modal="true"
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
        {['Tier achievement', 'Advancements', 'Domain card', 'Review'].map(
          (label, index) => (
            <span
              key={label}
              className={
                index === step
                  ? 'character-step active'
                  : index < step
                    ? 'character-step done'
                    : 'character-step'
              }
            >
              <strong>{index + 1}</strong> {label}
            </span>
          ),
        )}
      </div>

      <div className="level-up-body">
        {step === 0 ? (
          <div className="level-up-section">
            <h3>Tier achievement</h3>
            {achievement.newExperience ? (
              <>
                <p className="muted small">
                  Level {targetLevel} grants a new Experience at +2
                  {achievement.proficiency ? ' and permanently increases Proficiency by 1' : ''}.
                  {achievement.clearTraitMarks
                    ? ' All marks on character traits are cleared before choosing advancements.'
                    : ''}
                </p>
                <label className="field">
                  <span>New Experience name</span>
                  <input
                    value={newExperienceName}
                    maxLength={60}
                    placeholder="e.g. Held the Broken Bridge"
                    onChange={(event) =>
                      setNewExperienceName(event.target.value)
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

        {step === 1 ? (
          <div className="level-up-section">
            <h3>Choose two advancements</h3>
            <p className="muted small">
              Pick two options with unmarked slots from Tier {targetTier} or
              below. Proficiency and Multiclass use both picks. Slots chosen:{' '}
              {picksUsed} / 2.
            </p>
            {advancements.length > 0 ? (
              <ul className="level-up-choice-list">
                {advancements.map((choice, index) => (
                  <li key={`${choice.kind}-${choice.tier}-${index}`}>
                    <span>
                      <strong>{ADVANCEMENT_LABELS[choice.kind]}</strong> · Tier{' '}
                      {choice.tier}
                      {choice.kind === 'traits' && choice.traits
                        ? ` · ${choice.traits.map((trait) => TRAIT_LABELS[trait]).join(', ')}`
                        : ''}
                      {choice.kind === 'experiences' && choice.experienceNames
                        ? ` · ${choice.experienceNames.join(', ')}`
                        : ''}
                      {choice.kind === 'domain' && choice.cardId
                        ? ` · ${cardLabel(choice.cardId)} (${choice.cardLocation ?? 'vault'})`
                        : ''}
                      {choice.kind === 'multiclass' && choice.multiclass
                        ? ` · ${DAGGERHEART_CATALOG.classes.find((c) => c.id === choice.multiclass!.classId)?.name ?? choice.multiclass.classId}`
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
                            activeOption?.kind === kind &&
                            activeOption.tier === slot.tier;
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
                                  kind === 'multiclass'
                                ) {
                                  setActiveOption(
                                    isActive
                                      ? null
                                      : { kind, tier: slot.tier },
                                  );
                                  setTraitDraft([]);
                                  setExperienceDraft([]);
                                  setDomainDraft({
                                    cardId: '',
                                    location: 'vault',
                                  });
                                  setMulticlassDraft({
                                    classId: '',
                                    domainId: '',
                                    subclassId: '',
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
                      {activeOption?.kind === kind ? (
                        <div className="level-up-option-config">
                          {kind === 'traits' ? (
                            <>
                              <p className="muted small">
                                Choose two unmarked traits. Marked traits:
                                cannot be raised again until level 5 or 8 clears
                                marks.
                              </p>
                              <div className="level-up-check-grid">
                                {PROGRESSION_TRAIT_KEYS.map((trait) => {
                                  const selected = traitDraft.includes(trait);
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
                                          setTraitDraft((previous) =>
                                            selected
                                              ? previous.filter(
                                                  (entry) => entry !== trait,
                                                )
                                              : previous.length >= 2
                                                ? previous
                                                : [...previous, trait],
                                          );
                                        }}
                                      />
                                      <span>
                                        {TRAIT_LABELS[trait]}{' '}
                                        {traitLabel(currentState.traits[trait])}
                                        {marked ? ' · marked' : ''}
                                      </span>
                                    </label>
                                  );
                                })}
                              </div>
                              <button
                                className="button primary small"
                                type="button"
                                onClick={() =>
                                  addChoiceFromDraft(kind, activeOption.tier)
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
                                    experienceDraft.includes(name);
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
                                          setExperienceDraft((previous) =>
                                            selected
                                              ? previous.filter(
                                                  (entry) => entry !== name,
                                                )
                                              : previous.length >= 2
                                                ? previous
                                                : [...previous, name],
                                          )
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
                                  addChoiceFromDraft(kind, activeOption.tier)
                                }
                              >
                                Add Experience advancement
                              </button>
                            </>
                          ) : null}
                          {kind === 'domain' ? (
                            <>
                              <label className="field">
                                <span>Additional domain card</span>
                                <select
                                  value={domainDraft.cardId}
                                  onChange={(event) =>
                                    setDomainDraft((previous) => ({
                                      ...previous,
                                      cardId: event.target.value,
                                    }))
                                  }
                                >
                                  <option value="">Choose a card…</option>
                                  {accessibleCards({
                                    includeDraftMulticlass: true,
                                  })
                                    .filter(
                                      (card) =>
                                        !acquiredBefore.has(card.id) &&
                                        !domainAdvancementCardIds.has(card.id) &&
                                        card.id !== acquiredCardId,
                                    )
                                    .map((card) => (
                                      <option key={card.id} value={card.id}>
                                        {cardLabel(card.id)}
                                      </option>
                                    ))}
                                </select>
                              </label>
                              <label className="field">
                                <span>Add to</span>
                                <select
                                  value={domainDraft.location}
                                  onChange={(event) =>
                                    setDomainDraft((previous) => ({
                                      ...previous,
                                      location: event.target.value as
                                        | 'loadout'
                                        | 'vault',
                                    }))
                                  }
                                >
                                  <option value="vault">Vault</option>
                                  <option value="loadout">Loadout</option>
                                </select>
                              </label>
                              <button
                                className="button primary small"
                                type="button"
                                onClick={() =>
                                  addChoiceFromDraft(kind, activeOption.tier)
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
                                  value={multiclassDraft.classId}
                                  onChange={(event) => {
                                    const classId = event.target.value;
                                    const nextClass =
                                      DAGGERHEART_CATALOG.classes.find(
                                        (entry) => entry.id === classId,
                                      );
                                    setMulticlassDraft({
                                      classId,
                                      domainId: nextClass?.domains[0] ?? '',
                                      subclassId:
                                        nextClass?.subclassIds[0] ?? '',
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
                                  value={multiclassDraft.domainId}
                                  onChange={(event) =>
                                    setMulticlassDraft((previous) => ({
                                      ...previous,
                                      domainId: event.target.value,
                                    }))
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
                                  value={multiclassDraft.subclassId}
                                  onChange={(event) =>
                                    setMulticlassDraft((previous) => ({
                                      ...previous,
                                      subclassId: event.target.value,
                                    }))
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
                                  addChoiceFromDraft(kind, activeOption.tier)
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
            {picksUsed < 2 ? (
              <p className="muted small">
                {currentState.proficiency >= MAX_PROFICIENCY
                  ? `Proficiency is capped at ${MAX_PROFICIENCY}.`
                  : ''}
              </p>
            ) : null}
          </div>
        ) : null}

        {step === 2 ? (
          <div className="level-up-section">
            <h3>Domain card</h3>
            <p className="muted small">
              Acquire a new domain card at your level or lower from your
              class’s domains
              {existingMulticlass || draftMulticlass
                ? ' (or your multiclass domain at half your level, rounded up)'
                : ''}
              . Your loadout can hold {MAX_DOMAIN_LOADOUT} cards. You can also
              exchange one previously acquired card for another card of the
              same level or lower.
            </p>
            <label className="field">
              <span>New domain card</span>
              <select
                value={acquiredCardId}
                onChange={(event) => setAcquiredCardId(event.target.value)}
              >
                <option value="">Choose a card…</option>
                {availableStepFourCards.map((card) => (
                  <option key={card.id} value={card.id}>
                    {cardLabel(card.id)}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Add new card to</span>
              <select
                value={acquiredCardLocation}
                onChange={(event) =>
                  setAcquiredCardLocation(
                    event.target.value as 'loadout' | 'vault',
                  )
                }
              >
                <option value="loadout">Loadout</option>
                <option value="vault">Vault</option>
              </select>
            </label>
            <fieldset className="character-fieldset">
              <legend>Move loadout cards to vault (free)</legend>
              {current.domainLoadoutIds.length === 0 ? (
                <p className="muted small">No cards in your loadout.</p>
              ) : (
                <div className="level-up-check-grid">
                  {current.domainLoadoutIds.map((cardId) => {
                    const checked = movedToVaultCardIds.includes(cardId);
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
                            setMovedToVaultCardIds((previous) =>
                              checked
                                ? previous.filter((entry) => entry !== cardId)
                                : [...previous, cardId],
                            )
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
                checked={exchangeEnabled}
                onChange={(event) => {
                  setExchangeEnabled(event.target.checked);
                  setExchangeRemovedId('');
                  setExchangeAddedId('');
                }}
              />
              <span>
                <strong>Exchange a previously acquired domain card</strong>
                <small>Optional. Replace one card with a card of the same level or lower.</small>
              </span>
            </label>
            {exchangeEnabled ? (
              <>
                <label className="field">
                  <span>Card to exchange out</span>
                  <select
                    value={exchangeRemovedId}
                    onChange={(event) => {
                      setExchangeRemovedId(event.target.value);
                      setExchangeAddedId('');
                    }}
                  >
                    <option value="">Choose an acquired card…</option>
                    {[...current.domainLoadoutIds, ...current.domainVaultIds].map(
                      (cardId) => (
                        <option key={cardId} value={cardId}>
                          {cardLabel(cardId)}
                        </option>
                      ),
                    )}
                  </select>
                </label>
                <label className="field">
                  <span>Replacement card</span>
                  <select
                    value={exchangeAddedId}
                    onChange={(event) =>
                      setExchangeAddedId(event.target.value)
                    }
                    disabled={!exchangeRemovedId}
                  >
                    <option value="">Choose a replacement…</option>
                    {exchangeAddedCards.map((card) => (
                      <option key={card.id} value={card.id}>
                        {cardLabel(card.id)}
                      </option>
                    ))}
                  </select>
                </label>
              </>
            ) : null}
          </div>
        ) : null}

        {step === 3 ? (
          <div className="level-up-section">
            <h3>Review level-up</h3>
            {preview.ok && preview.state ? (
              <div className="level-up-summary">
                <p>
                  <strong>Level:</strong> {currentState.level} → {preview.state.level} (Tier {tierForLevel(preview.state.level)})
                </p>
                <p>
                  <strong>Proficiency:</strong> {currentState.proficiency} → {preview.state.proficiency}
                  {achievement.proficiency ? ' (tier achievement included)' : ''}
                </p>
                {achievement.newExperience ? (
                  <p>
                    <strong>New Experience:</strong>{' '}
                    {newExperienceName.trim()} +2
                  </p>
                ) : null}
                <p>
                  <strong>Damage thresholds:</strong> +1 from level (total{' '}
                  {current.damageThresholds.major + 1} /{' '}
                  {current.damageThresholds.severe + 1})
                </p>
                <p>
                  <strong>Advancements:</strong>{' '}
                  {advancements
                    .map(
                      (choice) =>
                        `${ADVANCEMENT_LABELS[choice.kind]} (Tier ${choice.tier})`,
                    )
                    .join(' · ')}
                </p>
                <p>
                  <strong>New domain card:</strong>{' '}
                  {cardLabel(acquiredCardId)} → {acquiredCardLocation}
                </p>
                {exchangeEnabled && exchangeRemovedId && exchangeAddedId ? (
                  <p>
                    <strong>Exchange:</strong>{' '}
                    {DAGGERHEART_CATALOG.cards.find((c) => c.id === exchangeRemovedId)?.name}{' '}
                    →{' '}
                    {DAGGERHEART_CATALOG.cards.find((c) => c.id === exchangeAddedId)?.name}
                  </p>
                ) : null}
                <p className="muted small">
                  Loadout after level-up: {preview.state.domainLoadoutIds.length} /{' '}
                  {MAX_DOMAIN_LOADOUT} cards. Current Hit Points and Stress are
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
          {step > 0 ? (
            <button
              className="button"
              type="button"
              onClick={() => setStep(step - 1)}
              disabled={busy}
            >
              Back
            </button>
          ) : null}
          {step < 3 ? (
            <button
              className="button primary"
              type="button"
              onClick={() => {
                setError(null);
                setStep(step + 1);
              }}
              disabled={
                (step === 0 &&
                  achievement.newExperience &&
                  !newExperienceName.trim()) ||
                (step === 1 && picksUsed !== 2)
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
    return (
      <div className="level-up-gate" role="presentation">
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
