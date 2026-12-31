import { useMemo, useState, type ReactNode } from 'react';
import {
  DAGGERHEART_CATALOG,
  EXPERIENCE_BONUS_SOURCE_LABELS,
  PURPOSE_DESIGN_ANCESTRY_ID,
  activeExperienceBonuses,
  effectiveExperienceModifier,
} from '../../shared/daggerheart';
import { CHARACTER_TRAIT_KEYS } from '../../shared/daggerheart/derive';
import type { CharacterTrait } from '../../shared/daggerheart/types';
import {
  classDomainCards,
  enabledAncestries,
  enabledClasses,
  enabledCommunities,
  validateDraft,
  type CharacterDraft,
} from '../lib/characters';
import { CharacterEquipmentSelector } from './CharacterEquipmentSelector';
import { ModifierIcon } from './ModifierIcon';
import {
  DamageThresholds,
  EquipmentStats,
  ProficiencyTracker,
} from './EquipmentStats';

export const TRAIT_LABELS: Record<CharacterTrait, string> = {
  agility: 'Agility',
  strength: 'Strength',
  finesse: 'Finesse',
  instinct: 'Instinct',
  presence: 'Presence',
  knowledge: 'Knowledge',
};

const RULESET_LABELS = {
  core: 'Core',
  'hope-and-fear': 'Hope & Fear',
} as const;

export function rulesetLabel(ruleset: 'core' | 'hope-and-fear'): string {
  return RULESET_LABELS[ruleset];
}

export function CharacterStepPills({ step }: { step: number }) {
  return (
    <div className="character-steps" aria-label="Character creator steps">
      {['Class', 'Heritage', 'Character'].map((label, index) => {
        const number = index + 1;
        return (
          <span
            key={label}
            className={
              number === step
                ? 'character-step active'
                : number < step
                  ? 'character-step done'
                  : 'character-step'
            }
            aria-current={number === step ? 'step' : undefined}
          >
            <strong>{number}</strong> {label}
          </span>
        );
      })}
    </div>
  );
}

interface CharacterClassStepProps {
  draft: CharacterDraft;
  onClassChange: (classId: string) => void;
  onPatch: (patch: Partial<CharacterDraft>) => void;
}

export function CharacterClassStep({
  draft,
  onClassChange,
  onPatch,
}: CharacterClassStepProps) {
  const selectedClass = enabledClasses().find(
    (entry) => entry.id === draft.classId,
  );

  return (
    <div className="character-step-panel">
      <fieldset className="character-fieldset">
        <legend>Class</legend>
        <div className="character-card-grid">
          {enabledClasses().map((classRecord) => (
            <label
              key={classRecord.id}
              className={
                draft.classId === classRecord.id
                  ? 'character-choice selected'
                  : 'character-choice'
              }
            >
              <input
                type="radio"
                name="character-class"
                value={classRecord.id}
                checked={draft.classId === classRecord.id}
                onChange={() => onClassChange(classRecord.id)}
              />
              <span className="character-choice-title">
                {classRecord.name}
                <span className="badge">{rulesetLabel(classRecord.ruleset)}</span>
              </span>
              <span className="character-choice-meta">
                {classRecord.domains
                  .map(
                    (domainId) =>
                      DAGGERHEART_CATALOG.domains.find(
                        (domain) => domain.id === domainId,
                      )?.name,
                  )
                  .filter(Boolean)
                  .join(' · ')}
              </span>
              <span className="character-choice-meta">
                Evasion {classRecord.startingEvasion} · HP{' '}
                {classRecord.startingHp}
              </span>
              <span className="character-choice-summary">
                {classRecord.summary}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="character-fieldset">
        <legend>Subclass</legend>
        <div className="character-card-grid two-up">
          {selectedClass?.subclassIds.map((subclassId) => {
            const subclass = DAGGERHEART_CATALOG.subclasses.find(
              (entry) => entry.id === subclassId,
            );
            if (!subclass) return null;
            return (
              <label
                key={subclass.id}
                className={
                  draft.subclassId === subclass.id
                    ? 'character-choice selected'
                    : 'character-choice'
                }
              >
                <input
                  type="radio"
                  name="character-subclass"
                  value={subclass.id}
                  checked={draft.subclassId === subclass.id}
                  onChange={() => onPatch({ subclassId: subclass.id })}
                />
                <span className="character-choice-title">{subclass.name}</span>
                <span className="character-choice-summary">
                  {subclass.summary}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}

interface CharacterHeritageStepProps {
  draft: CharacterDraft;
  onPatch: (patch: Partial<CharacterDraft>) => void;
}

export function CharacterHeritageStep({
  draft,
  onPatch,
}: CharacterHeritageStepProps) {
  return (
    <div className="character-step-panel">
      <fieldset className="character-fieldset">
        <legend>Ancestry</legend>
        <div className="character-card-grid">
          {enabledAncestries().map((ancestry) => (
            <label
              key={ancestry.id}
              className={
                draft.ancestryId === ancestry.id
                  ? 'character-choice selected'
                  : 'character-choice'
              }
            >
              <input
                type="radio"
                name="character-ancestry"
                value={ancestry.id}
                checked={draft.ancestryId === ancestry.id}
                onChange={() => onPatch({ ancestryId: ancestry.id })}
              />
              <span className="character-choice-title">
                {ancestry.name}
                <span className="badge">{rulesetLabel(ancestry.ruleset)}</span>
              </span>
              <span className="character-choice-summary">
                {ancestry.summary}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="character-fieldset">
        <legend>Community</legend>
        <div className="character-card-grid two-up">
          {enabledCommunities().map((community) => (
            <label
              key={community.id}
              className={
                draft.communityId === community.id
                  ? 'character-choice selected'
                  : 'character-choice'
              }
            >
              <input
                type="radio"
                name="character-community"
                value={community.id}
                checked={draft.communityId === community.id}
                onChange={() => onPatch({ communityId: community.id })}
              />
              <span className="character-choice-title">
                {community.name}
                <span className="badge">{rulesetLabel(community.ruleset)}</span>
              </span>
              <span className="character-choice-summary">
                {community.summary}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

interface CharacterDetailsStepProps {
  draft: CharacterDraft;
  onPatch: (patch: Partial<CharacterDraft>) => void;
  onSwapTraits: (from: CharacterTrait, to: CharacterTrait) => void;
  onExperienceChange: (index: number, name: string) => void;
  onToggleDomainCard: (cardId: string) => void;
  showEquipmentSelector?: boolean;
  imageSlot?: ReactNode;
  extra?: ReactNode;
}

export function CharacterDetailsStep({
  draft,
  onPatch,
  onSwapTraits,
  onExperienceChange,
  onToggleDomainCard,
  showEquipmentSelector = false,
  imageSlot,
  extra,
}: CharacterDetailsStepProps) {
  const [selectedTrait, setSelectedTrait] = useState<CharacterTrait | null>(
    null,
  );
  const validation = useMemo(() => validateDraft(draft), [draft]);
  const selectedClass = enabledClasses().find(
    (entry) => entry.id === draft.classId,
  );
  const selectedSubclass = DAGGERHEART_CATALOG.subclasses.find(
    (entry) => entry.id === draft.subclassId,
  );
  const selectedAncestry = DAGGERHEART_CATALOG.ancestries.find(
    (entry) => entry.id === draft.ancestryId,
  );
  const selectedCommunity = DAGGERHEART_CATALOG.communities.find(
    (entry) => entry.id === draft.communityId,
  );
  const domainCards = classDomainCards(draft.classId);
  const experienceFields = draft.experiences.map((_, index) => index);
  const levelOne = draft.level <= 1;
  const experienceBonusContext = {
    ancestryId: draft.ancestryId,
    ownedDomainCardIds: draft.domainCardIds,
  };

  function setPurposefulDesign(index: number): void {
    const experiences = draft.experiences.map((entry, entryIndex) => {
      const bonuses = (entry.bonuses ?? []).filter(
        (bonus) => bonus.source !== 'purposeful-design',
      );
      if (entryIndex === index) {
        bonuses.push({ source: 'purposeful-design', amount: 1 });
      }
      return {
        name: entry.name,
        modifier: entry.modifier,
        ...(bonuses.length > 0 ? { bonuses } : {}),
      };
    });
    onPatch({ experiences });
  }

  function traitLabel(value: number): string {
    return value > 0 ? `+${value}` : String(value);
  }

  function handleTraitClick(trait: CharacterTrait): void {
    if (!selectedTrait) {
      setSelectedTrait(trait);
      return;
    }
    if (selectedTrait === trait) {
      setSelectedTrait(null);
      return;
    }
    onSwapTraits(selectedTrait, trait);
    setSelectedTrait(null);
  }

  return (
    <div className="character-step-panel">
      <div className="character-details-grid">
        <label className="field">
          <span>Name</span>
          <input
            value={draft.name}
            onChange={(event) =>
              onPatch({ name: event.target.value.slice(0, 60) })
            }
            maxLength={60}
            autoFocus
            name="character-name"
          />
        </label>
        <label className="field">
          <span>Pronouns</span>
          <input
            value={draft.pronouns}
            onChange={(event) =>
              onPatch({ pronouns: event.target.value.slice(0, 40) })
            }
            maxLength={40}
            placeholder="Optional"
            name="character-pronouns"
          />
        </label>
      </div>

      {imageSlot}

      <fieldset className="character-fieldset">
        <legend>Traits</legend>
        <p className="muted small">
          {levelOne
            ? 'Select a trait, then another trait to swap their values. One trait is +2, two are +1, two are 0, and one is -1.'
            : 'Select a trait, then another trait to swap their current values. Level-up trait bonuses are already included.'}
        </p>
        <div
          className="character-trait-grid"
          role="group"
          aria-label="Trait values"
        >
          {CHARACTER_TRAIT_KEYS.map((trait) => {
            const value = draft.traits[trait];
            const selected = selectedTrait === trait;
            return (
              <button
                key={trait}
                className={
                  selected
                    ? 'character-trait-field selected'
                    : 'character-trait-field'
                }
                type="button"
                aria-pressed={selected}
                aria-label={`${TRAIT_LABELS[trait]} ${traitLabel(value)}${
                  selected ? ', selected for swap' : ', select to swap'
                }`}
                onClick={() => handleTraitClick(trait)}
              >
                <span>{TRAIT_LABELS[trait]}</span>
                <span className="character-trait-value">
                  {traitLabel(value)}
                </span>
              </button>
            );
          })}
        </div>
        <p className="muted small" role="status">
          {selectedTrait
            ? `${TRAIT_LABELS[selectedTrait]} selected. Choose another trait to swap.`
            : ''}
        </p>
      </fieldset>

      <fieldset className="character-fieldset">
        <legend>Experiences</legend>
        {experienceFields.map((index) => {
          const experience = draft.experiences[index];
          if (!experience) return null;
          const bonuses = activeExperienceBonuses(
            experience,
            experienceBonusContext,
          );
          const effective = effectiveExperienceModifier(
            experience,
            experienceBonusContext,
          );
          return (
            <label key={index} className="character-experience-row">
              <span>Experience {index + 1}</span>
              <input
                value={experience.name}
                onChange={(event) =>
                  onExperienceChange(index, event.target.value.slice(0, 60))
                }
                maxLength={60}
                placeholder="e.g. Sailed the Shattered Coast"
                name={`experience-${index + 1}`}
              />
              <span className="character-experience-modifier">
                {bonuses.map((bonus) => (
                  <ModifierIcon
                    key={bonus.source}
                    icon="star"
                    tone="buff"
                    size={11}
                    label={`${EXPERIENCE_BONUS_SOURCE_LABELS[bonus.source]}: +${bonus.amount}`}
                  />
                ))}
                {effective >= 0 ? '+' : ''}
                {effective}
              </span>
            </label>
          );
        })}
        {draft.ancestryId === PURPOSE_DESIGN_ANCESTRY_ID ? (
          <div className="purposeful-design-picker">
            <p className="muted small">
              <strong>Purposeful Design:</strong> choose one Experience to gain
              a permanent +1 bonus.
            </p>
            <div className="level-up-check-grid">
              {draft.experiences.map((experience, index) => {
                const selected = (experience.bonuses ?? []).some(
                  (bonus) => bonus.source === 'purposeful-design',
                );
                return (
                  <label
                    key={index}
                    className={
                      selected ? 'level-up-check selected' : 'level-up-check'
                    }
                  >
                    <input
                      type="radio"
                      name="purposeful-design"
                      checked={selected}
                      onChange={() => setPurposefulDesign(index)}
                    />
                    <span>
                      Experience {index + 1}
                      {experience.name ? `: ${experience.name}` : ''}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        ) : null}
      </fieldset>

      <fieldset className="character-fieldset">
        <legend>Domain cards</legend>
        {levelOne ? (
          <>
            <p className="muted small">
              Choose two level-1 cards from this class&apos;s domains.
            </p>
            <div className="character-card-grid">
              {domainCards.map((card) => {
                const selected = draft.domainCardIds.includes(card.id);
                const full = draft.domainCardIds.length >= 2;
                const domain = DAGGERHEART_CATALOG.domains.find(
                  (entry) => entry.id === card.domainId,
                );
                return (
                  <label
                    key={card.id}
                    className={
                      selected
                        ? 'character-choice character-domain-card selected'
                        : 'character-choice character-domain-card'
                    }
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      disabled={!selected && full}
                      onChange={() => onToggleDomainCard(card.id)}
                      name="domain-card"
                      value={card.id}
                    />
                    <span className="character-choice-title">
                      {card.name}
                      <span className="badge">{card.recallCost} recall</span>
                    </span>
                    <span className="character-choice-meta">
                      {domain?.name} · {card.type} · level {card.level}
                    </span>
                    <span className="character-choice-summary">
                      {card.summary}
                    </span>
                  </label>
                );
              })}
            </div>
          </>
        ) : (
          <p className="muted small">
            {draft.domainCardIds.length} acquired domain card
            {draft.domainCardIds.length === 1 ? '' : 's'} ·{' '}
            {draft.domainLoadoutIds.length} in loadout. Domain cards are
            managed in the live session or level-up flow.
          </p>
        )}
      </fieldset>

      {showEquipmentSelector ? (
        <CharacterEquipmentSelector
          equipment={draft.equipment}
          onChange={(equipment) => onPatch({ equipment })}
        />
      ) : null}

      <div className="character-review">
        <span className="eyebrow">Review</span>
        <h3>{draft.name || 'New character'}</h3>
        <p className="muted small">
          {[
            selectedClass?.name,
            selectedSubclass?.name,
            selectedAncestry?.name,
            selectedCommunity?.name,
          ]
            .filter(Boolean)
            .join(' · ')}
          {' · '}Level {draft.level}
        </p>
        {validation.sheet ? (
          <>
            <div className="character-review-stats">
              <span>Evasion {validation.sheet.evasion}</span>
              <DamageThresholds
                major={validation.sheet.damageThresholds.major}
                severe={validation.sheet.damageThresholds.severe}
                level={validation.sheet.level}
                compact
              />
              <span>
                Armor {validation.sheet.armor.current}/
                {validation.sheet.armor.max} · {validation.sheet.armor.name}
              </span>
              <span>
                HP {validation.sheet.hp.current}/{validation.sheet.hp.max}
              </span>
              <span>
                Stress {validation.sheet.stress.current}/
                {validation.sheet.stress.max}
              </span>
              <span>
                Hope {validation.sheet.hope.current}/
                {validation.sheet.hope.max}
              </span>
            </div>
            <ProficiencyTracker
              proficiency={validation.sheet.proficiency}
              compact
            />
            <EquipmentStats
              equipment={validation.sheet.equipment}
              proficiency={validation.sheet.proficiency}
              compact
            />
          </>
        ) : (
          <p className="muted small">
            Finish the name and two experiences to preview the sheet.
          </p>
        )}
      </div>

      {extra}
    </div>
  );
}
