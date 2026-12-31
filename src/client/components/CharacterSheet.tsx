import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  DAGGERHEART_CATALOG,
  EXPERIENCE_BONUS_SOURCE_LABELS,
  activeExperienceBonuses,
  deriveCharacterSheet,
  deriveEquipmentEffects,
  effectiveExperienceModifier,
  isPassiveDomainCard,
  maxDomainLoadoutForEquipped,
  tierForLevel,
} from '../../shared/daggerheart';
import type {
  CampaignCharacter,
  CharacterVitalKey,
  DaggerheartDomainCard,
} from '../../shared/daggerheart/types';
import {
  characterAncestry,
  characterClass,
  characterCommunity,
  characterSubclass,
  characterToInput,
} from '../lib/characters';
import { CharacterAvatar } from './CharacterAvatar';
import { rulesetLabel, TRAIT_LABELS } from './CharacterCreatorSteps';
import {
  DamageThresholds,
  EquipmentStats,
  ProficiencyTracker,
} from './EquipmentStats';
import {
  ModifierIcon,
  SourceModifierIcons,
  StatModifierIcons,
} from './ModifierIcon';

interface CharacterSheetProps {
  character: CampaignCharacter;
  restActive?: boolean;
  onOpenDomainCards?: () => void;
  onUpdateVital?: (
    stat: CharacterVitalKey,
    current: number,
  ) => Promise<void>;
  onMoveDomainCard?: (
    cardId: string,
    direction: 'to-loadout' | 'to-vault',
  ) => Promise<void>;
}

type VitalTrackKind = 'box' | 'star' | 'shield';

interface VitalTrackDefinition {
  stat: CharacterVitalKey;
  label: string;
  kind: VitalTrackKind;
  slots: number;
}

const VITAL_TRACKS: VitalTrackDefinition[] = [
  { stat: 'armor', label: 'Armor', kind: 'shield', slots: 12 },
  { stat: 'hp', label: 'HP', kind: 'box', slots: 12 },
  { stat: 'stress', label: 'Stress', kind: 'box', slots: 12 },
  { stat: 'hope', label: 'Hope', kind: 'star', slots: 6 },
];

const CHARACTER_TRAIT_ORDER = [
  'agility',
  'strength',
  'finesse',
  'instinct',
  'presence',
  'knowledge',
] as const;

function Vital({
  label,
  value,
  detail,
  labelExtra,
}: {
  label: string;
  value: string;
  detail?: string;
  labelExtra?: ReactNode;
}) {
  return (
    <div className="vital">
      <span className="vital-label">
        {label} {labelExtra}
      </span>
      <span className="vital-value">{value}</span>
      {detail ? <span className="vital-detail">{detail}</span> : null}
    </div>
  );
}

function VitalSlotIcon({
  kind,
  filled,
}: {
  kind: VitalTrackKind;
  filled: boolean;
}) {
  const paint = filled
    ? { fill: 'currentColor', stroke: 'currentColor' }
    : { fill: 'none', stroke: 'currentColor' };

  if (kind === 'star') {
    return (
      <svg
        className="vital-slot-icon"
        viewBox="0 0 24 24"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M12 1.8 L14.5 9.5 L22.2 12 L14.5 14.5 L12 22.2 L9.5 14.5 L1.8 12 L9.5 9.5 Z"
          strokeWidth="1.7"
          strokeLinejoin="round"
          {...paint}
        />
      </svg>
    );
  }

  if (kind === 'shield') {
    return (
      <svg
        className="vital-slot-icon"
        viewBox="0 0 24 24"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M12 2 L20 5 V11 C20 16 16.5 19.5 12 21 C7.5 19.5 4 16 4 11 V5 Z"
          strokeWidth="1.7"
          strokeLinejoin="round"
          {...paint}
        />
      </svg>
    );
  }

  return (
    <svg
      className="vital-slot-icon"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <rect
        x="4"
        y="4"
        width="16"
        height="16"
        rx="3"
        strokeWidth="1.7"
        {...paint}
      />
    </svg>
  );
}

function VitalTrack({
  track,
  current,
  max,
  detail,
  labelExtra,
  onUpdate,
}: {
  track: VitalTrackDefinition;
  current: number;
  max: number;
  detail?: string;
  labelExtra?: ReactNode;
  onUpdate?: (stat: CharacterVitalKey, current: number) => void;
}) {
  const unlocked = Math.min(Math.max(max, 0), track.slots);
  const filled = Math.min(Math.max(current, 0), unlocked);

  return (
    <section
      className={`vital-track vital-track-${track.stat}`}
      aria-label={`${track.label}: ${filled} of ${unlocked} slots filled`}
    >
      <div className="vital-track-head">
        <span className="vital-track-label">
          {track.label} {labelExtra}
        </span>
        {detail ? <span className="vital-track-detail">{detail}</span> : null}
      </div>
      <div className="vital-slots">
        {Array.from({ length: track.slots }, (_, index) => {
          if (index >= unlocked) {
            return (
              <span
                className="vital-slot vital-slot-locked"
                key={index}
                aria-hidden="true"
              >
                <span className="vital-dash" />
              </span>
            );
          }

          const isFilled = index < filled;
          return (
            <button
              className={
                isFilled
                  ? 'vital-slot vital-slot-button is-filled'
                  : 'vital-slot vital-slot-button is-empty'
              }
              key={index}
              type="button"
              aria-label={`${track.label} slot ${index + 1}: ${
                isFilled ? 'filled' : 'empty'
              }`}
              aria-pressed={isFilled}
              disabled={!onUpdate}
              onClick={() => onUpdate?.(track.stat, isFilled ? index : index + 1)}
            >
              <VitalSlotIcon kind={track.kind} filled={isFilled} />
            </button>
          );
        })}
      </div>
    </section>
  );
}

/**
 * The character sheet shared by the player Character tab and the GM token
 * Stats drawer. Numeric stat ticks are stored on the character row and can be
 * updated by the owning player or the GM.
 */
export function CharacterSheet({
  character,
  restActive = false,
  onOpenDomainCards,
  onUpdateVital,
  onMoveDomainCard,
}: CharacterSheetProps) {
  const derived = useMemo(() => {
    try {
      return deriveCharacterSheet(characterToInput(character), undefined, {
        stressCurrent: character.stress.current,
      });
    } catch {
      return null;
    }
  }, [character]);
  const equipmentEffects = useMemo(
    () => derived?.effects ?? deriveEquipmentEffects(character.equippedItems),
    [derived, character.equippedItems],
  );
  const maxLoadout = maxDomainLoadoutForEquipped(character.equippedItems);

  const [pendingVitals, setPendingVitals] = useState<
    Partial<Record<CharacterVitalKey, number>>
  >({});
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [domainError, setDomainError] = useState<string | null>(null);
  const [domainBusyId, setDomainBusyId] = useState<string | null>(null);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    setPendingVitals({});
    setUpdateError(null);
    setDomainError(null);
    setDomainBusyId(null);
  }, [character.id]);

  useEffect(() => {
    setPendingVitals((previous) => {
      const keys = Object.keys(previous) as CharacterVitalKey[];
      if (keys.length === 0) return previous;
      let changed = false;
      const next = { ...previous };
      for (const key of keys) {
        if (character[key].current === previous[key]) {
          delete next[key];
          changed = true;
        }
      }
      return changed ? next : previous;
    });
  }, [character]);

  function displayedCurrent(stat: CharacterVitalKey): number {
    return pendingVitals[stat] ?? character[stat].current;
  }

  function handleUpdateVital(stat: CharacterVitalKey, current: number): void {
    if (!onUpdateVital) return;
    setUpdateError(null);
    setPendingVitals((previous) => ({ ...previous, [stat]: current }));
    saveQueue.current = saveQueue.current
      .then(() => onUpdateVital(stat, current))
      .catch((error: unknown) => {
        setPendingVitals((previous) => {
          const next = { ...previous };
          delete next[stat];
          return next;
        });
        setUpdateError(
          error instanceof Error
            ? error.message
            : 'Could not update character vitals.',
        );
      });
  }

  const loadoutIds = character.domainLoadoutIds ?? character.domainCardIds;
  const vaultIds = character.domainVaultIds ?? [];
  const findCard = (id: string) =>
    DAGGERHEART_CATALOG.cards.find((card) => card.id === id);
  const loadoutCards = loadoutIds
    .map(findCard)
    .filter((card): card is DaggerheartDomainCard => Boolean(card));
  const vaultCards = vaultIds
    .map(findCard)
    .filter((card): card is DaggerheartDomainCard => Boolean(card));

  async function handleMoveDomainCard(
    cardId: string,
    direction: 'to-loadout' | 'to-vault',
  ): Promise<void> {
    if (!onMoveDomainCard) return;
    setDomainError(null);
    setDomainBusyId(cardId);
    try {
      await onMoveDomainCard(cardId, direction);
    } catch (error) {
      setDomainError(
        error instanceof Error
          ? error.message
          : 'Could not move that domain card.',
      );
    } finally {
      setDomainBusyId(null);
    }
  }

  const classRecord = characterClass(character);
  const subclass = characterSubclass(character);
  const ancestry = characterAncestry(character);
  const community = characterCommunity(character);
  const identity = [subclass?.name, ancestry?.name, community?.name].filter(
    Boolean,
  );

  return (
    <div className="character-sheet">
      <header className="character-sheet-head">
        <CharacterAvatar
          name={character.name}
          imageUrl={character.imageUrl}
          size="lg"
        />
        <div className="character-sheet-identity">
          <h3 className="drawer-character-name">{character.name}</h3>
          <p className="character-sheet-subline">
            {character.pronouns ? `${character.pronouns} · ` : ''}
            Level {character.level} · Tier {tierForLevel(character.level)}
            {classRecord ? ` · ${classRecord.name}` : ''}
            {identity.length > 0 ? ` · ${identity.join(' · ')}` : ''}
          </p>
          <span className="badge">{rulesetLabel(character.ruleset)}</span>
        </div>
      </header>

      <div className="vitals-overview">
        <Vital
          label="Evasion"
          value={String(character.evasion)}
          labelExtra={
            <StatModifierIcons
              effects={equipmentEffects}
              stats={['evasion']}
            />
          }
        />
        <DamageThresholds
          major={character.damageThresholds.major}
          severe={character.damageThresholds.severe}
          level={character.level}
          modifiers={
            <StatModifierIcons
              effects={equipmentEffects}
              stats={['majorThreshold', 'severeThreshold']}
            />
          }
        />
      </div>

      <div className="vital-tracks">
        {VITAL_TRACKS.map((track) => (
          <VitalTrack
            key={track.stat}
            track={track}
            current={displayedCurrent(track.stat)}
            max={character[track.stat].max}
            detail={
              track.stat === 'armor' ? character.armor.name : undefined
            }
            labelExtra={
              track.stat === 'armor' ? (
                <StatModifierIcons
                  effects={equipmentEffects}
                  stats={['armorScore']}
                />
              ) : track.stat === 'hp' ? (
                <StatModifierIcons effects={equipmentEffects} stats={['hp']} />
              ) : track.stat === 'stress' ? (
                <StatModifierIcons
                  effects={equipmentEffects}
                  stats={['stress']}
                />
              ) : undefined
            }
            onUpdate={onUpdateVital ? handleUpdateVital : undefined}
          />
        ))}
      </div>

      {updateError ? (
        <p className="notice error small" role="alert">
          {updateError}
        </p>
      ) : null}

      <section className="sheet-section">
        <h4 className="sheet-heading">Traits</h4>
        <div className="trait-grid">
          {CHARACTER_TRAIT_ORDER.map((trait) => {
            const effectiveTrait =
              derived?.effectiveTraits[trait] ??
              character.traits[trait] + (equipmentEffects.traits[trait] ?? 0);
            return (
              <div className="trait" key={trait}>
                <span className="trait-label">
                  {(() => {
                    const marked =
                      character.progression.traitMarks.includes(trait);
                    return (
                      <span
                        className={
                          marked
                            ? 'trait-mark-dot is-marked'
                            : 'trait-mark-dot'
                        }
                        aria-label={marked ? 'Marked' : 'Unmarked'}
                        title={marked ? 'Marked' : 'Unmarked'}
                      />
                    );
                  })()}
                  {TRAIT_LABELS[trait]}{' '}
                  <StatModifierIcons
                    effects={equipmentEffects}
                    stats={[trait]}
                  />
                </span>
                <span className="trait-value">
                  {effectiveTrait >= 0 ? '+' : ''}
                  {effectiveTrait}
                </span>
              </div>
            );
          })}
        </div>
        <p className="muted small sheet-spellcast">
          <strong>Spellcast trait:</strong>{' '}
          {derived?.spellcastTrait ? (
            <>
              {TRAIT_LABELS[derived.spellcastTrait]} (
              {(derived.effectiveTraits[derived.spellcastTrait] ?? 0) >= 0
                ? '+'
                : ''}
              {derived.effectiveTraits[derived.spellcastTrait] ?? 0})
            </>
          ) : (
            'None'
          )}
        </p>
      </section>

      <section className="sheet-section">
        <h4 className="sheet-heading">Experiences</h4>
        {character.experiences.length === 0 ? (
          <p className="muted small">No experiences recorded.</p>
        ) : (
          <ul className="sheet-list">
            {character.experiences.map((experience, index) => {
              const bonusContext = {
                ancestryId: character.ancestryId,
                ownedDomainCardIds: Array.from(
                  new Set([
                    ...character.domainLoadoutIds,
                    ...character.domainVaultIds,
                    ...character.domainCardIds,
                  ]),
                ),
              };
              const bonuses = activeExperienceBonuses(
                experience,
                bonusContext,
              );
              const effective = effectiveExperienceModifier(
                experience,
                bonusContext,
              );
              return (
                <li key={`${experience.name}-${index}`}>
                  <span className="sheet-experience-name">
                    {experience.name}
                    {bonuses.map((bonus) => (
                      <ModifierIcon
                        key={bonus.source}
                        icon="star"
                        tone="buff"
                        size={11}
                        label={`${EXPERIENCE_BONUS_SOURCE_LABELS[bonus.source]}: +${bonus.amount}`}
                      />
                    ))}
                  </span>
                  <span className="sheet-list-meta">
                    {effective >= 0 ? '+' : ''}
                    {effective}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="sheet-section">
        <ProficiencyTracker proficiency={character.proficiency} />
        <h4 className="sheet-heading">Equipment</h4>
        <EquipmentStats
          equippedItems={character.equippedItems}
          proficiency={character.proficiency}
        />
      </section>

      {derived && derived.rollModifiers.length > 0 ? (
        <section className="sheet-section">
          <h4 className="sheet-heading">Roll modifiers</h4>
          <p className="muted small">
            Read-only values from current choices and equipment. Roll totals,
            damage, and Stress are still tracked manually.
          </p>
          <ul className="sheet-list roll-modifier-list">
            {derived.rollModifiers.map((modifier) => (
              <li key={modifier.id}>
                <span>
                  {modifier.label}
                  {modifier.note ? ` (${modifier.note})` : ''}
                </span>
                <span className="sheet-list-meta">
                  {modifier.value >= 0 ? '+' : ''}
                  {modifier.value}{' '}
                  <small className="muted">{modifier.source}</small>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {derived && derived.features.length > 0 ? (
        <section className="sheet-section">
          <h4 className="sheet-heading">Features</h4>
          <ul className="sheet-features">
            {derived.features.map((feature) => (
              <li key={`${feature.source}-${feature.name}`}>
                <strong>
                  {feature.name}{' '}
                  <SourceModifierIcons
                    effects={equipmentEffects}
                    itemId={feature.itemId}
                    feature={feature.name}
                  />
                </strong>
                <span className="sheet-feature-source">{feature.source}</span>
                <p className="muted small">{feature.summary}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="sheet-section">
        <div className="sheet-heading-row">
          <h4 className="sheet-heading">
            Domain cards · Loadout {loadoutCards.length}/{maxLoadout}
          </h4>
          {onOpenDomainCards ? (
            <button
              className="button ghost small"
              type="button"
              onClick={onOpenDomainCards}
            >
              View cards
            </button>
          ) : null}
        </div>
        {restActive && onMoveDomainCard ? (
          <p className="notice success small">
            Rest active: moving domain cards between loadout and vault is free.
          </p>
        ) : null}
        {loadoutCards.length === 0 && vaultCards.length === 0 ? (
          <p className="muted small">No domain cards selected.</p>
        ) : (
          <>
            <h5 className="sheet-subheading">Loadout</h5>
            {loadoutCards.length === 0 ? (
              <p className="muted small">No cards in loadout.</p>
            ) : (
              <ul className="sheet-list domain-card-sheet-list">
                {loadoutCards.map((card) => (
                  <li key={card.id}>
                    <span>
                      {card.name}{' '}
                      <SourceModifierIcons
                        effects={equipmentEffects}
                        itemId={card.id}
                      />{' '}
                      <small className="muted">
                        level {card.level} · {card.recallCost} recall
                      </small>
                    </span>
                    {onMoveDomainCard ? (
                      <button
                        className="button ghost small"
                        type="button"
                        disabled={domainBusyId === card.id}
                        onClick={() =>
                          void handleMoveDomainCard(card.id, 'to-vault')
                        }
                      >
                        To vault
                      </button>
                    ) : (
                      <span className="sheet-list-meta">
                        {card.recallCost} recall
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {domainError ? (
              <p className="notice error small" role="alert">
                {domainError}
              </p>
            ) : null}
            {vaultCards.length > 0 ? (
              <>
                <h5 className="sheet-subheading">Vault</h5>
                <ul className="sheet-list domain-card-sheet-list">
                  {vaultCards.map((card) => {
                    const full = loadoutCards.length >= maxLoadout;
                    const passive = isPassiveDomainCard(card.id);
                    const recallText = passive
                      ? 'Passive'
                      : restActive
                        ? 'Recall free'
                        : `Recall (${card.recallCost} Stress)`;
                    return (
                      <li key={card.id}>
                        <span>
                          {card.name}{' '}
                          <SourceModifierIcons
                            effects={equipmentEffects}
                            itemId={card.id}
                          />{' '}
                          <small className="muted">
                            level {card.level} · {card.recallCost} recall
                          </small>
                        </span>
                        {onMoveDomainCard ? (
                          <button
                            className="button ghost small"
                            type="button"
                            disabled={domainBusyId === card.id || full || passive}
                            title={
                              passive
                                ? 'This is a passive domain card and cannot be equipped.'
                                : full
                                  ? 'Loadout is full. Move a card to your vault first.'
                                  : undefined
                            }
                            onClick={() =>
                              void handleMoveDomainCard(card.id, 'to-loadout')
                            }
                          >
                            {recallText}
                          </button>
                        ) : (
                          <span className="sheet-list-meta">
                            {card.recallCost} recall
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : null}
          </>
        )}
      </section>
    </div>
  );
}
