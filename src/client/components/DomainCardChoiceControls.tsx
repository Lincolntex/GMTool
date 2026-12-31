import { useEffect, useState } from 'react';
import {
  EXPERIENCE_BONUS_SOURCE_LABELS,
  MASTER_OF_THE_CRAFT_CARD_ID,
  VITALITY_BENEFIT_LABELS,
  VITALITY_BENEFIT_OPTIONS,
  VITALITY_CARD_ID,
  type DomainCardChoiceInput,
} from '../../shared/daggerheart';
import type {
  CampaignCharacter,
  DaggerheartDomainCard,
  VitalityBenefit,
} from '../../shared/daggerheart/types';

function VitalityChoiceControls({
  character,
  onSaveChoice,
}: {
  character: CampaignCharacter;
  onSaveChoice: (
    payload: Extract<DomainCardChoiceInput, { cardId: typeof VITALITY_CARD_ID }>,
  ) => Promise<void>;
}) {
  const current = VITALITY_BENEFIT_OPTIONS.filter((benefit) =>
    (character.progression.vitalityBenefits ?? []).includes(benefit),
  );
  const [selected, setSelected] = useState<VitalityBenefit[]>(current);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSelected(
      VITALITY_BENEFIT_OPTIONS.filter((benefit) =>
        (character.progression.vitalityBenefits ?? []).includes(benefit),
      ),
    );
    setError(null);
  }, [character.id, character.progression.vitalityBenefits]);

  const sameAsSaved =
    selected.length === current.length &&
    selected.every((benefit) => current.includes(benefit));

  function toggle(benefit: VitalityBenefit): void {
    setSelected((previous) => {
      if (previous.includes(benefit)) {
        return previous.filter((entry) => entry !== benefit);
      }
      if (previous.length >= 2) return previous;
      return [...previous, benefit];
    });
  }

  async function save(): Promise<void> {
    if (selected.length !== 2) {
      setError('Choose exactly two Vitality benefits.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onSaveChoice({
        cardId: VITALITY_CARD_ID,
        benefits: VITALITY_BENEFIT_OPTIONS.filter((benefit) =>
          selected.includes(benefit),
        ),
      });
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Could not save Vitality benefits.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="domain-card-choice-controls">
      <p className="muted small">
        Passive card: choose two permanent benefits. The choice can be changed
        if you later swap the card out.
      </p>
      <div className="level-up-check-grid">
        {VITALITY_BENEFIT_OPTIONS.map((benefit) => {
          const checked = selected.includes(benefit);
          return (
            <label
              key={benefit}
              className={checked ? 'level-up-check selected' : 'level-up-check'}
            >
              <input
                type="checkbox"
                checked={checked}
                disabled={!checked && selected.length >= 2}
                onChange={() => toggle(benefit)}
              />
              <span>{VITALITY_BENEFIT_LABELS[benefit]}</span>
            </label>
          );
        })}
      </div>
      {selected.length !== 2 ? (
        <p className="muted small">Select two benefits to enable saving.</p>
      ) : null}
      {error ? (
        <p className="notice error small" role="alert">
          {error}
        </p>
      ) : null}
      <button
        className="button primary small"
        type="button"
        disabled={busy || selected.length !== 2 || sameAsSaved}
        onClick={() => void save()}
      >
        {busy ? 'Saving…' : 'Save Vitality benefits'}
      </button>
    </div>
  );
}

function MasterCraftChoiceControls({
  character,
  onSaveChoice,
}: {
  character: CampaignCharacter;
  onSaveChoice: (
    payload: Extract<
      DomainCardChoiceInput,
      { cardId: typeof MASTER_OF_THE_CRAFT_CARD_ID }
    >,
  ) => Promise<void>;
}) {
  function initialFromCharacter(): { amount: 2 | 3; indexes: number[] } {
    const entries = character.experiences.flatMap((experience, index) =>
      (experience.bonuses ?? [])
        .filter((bonus) => bonus.source === 'master-of-the-craft')
        .map((bonus) => ({ index, amount: bonus.amount })),
    );
    if (entries.length === 1 && entries[0]?.amount === 3) {
      return { amount: 3, indexes: [entries[0].index] };
    }
    if (entries.length === 2 && entries.every((entry) => entry.amount === 2)) {
      return {
        amount: 2,
        indexes: entries.map((entry) => entry.index).sort((a, b) => a - b),
      };
    }
    return { amount: 3, indexes: [] };
  }

  const initial = initialFromCharacter();
  const [amount, setAmount] = useState<2 | 3>(initial.amount);
  const [indexes, setIndexes] = useState<number[]>(initial.indexes);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const next = initialFromCharacter();
    setAmount(next.amount);
    setIndexes(next.indexes);
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [character.id, character.experiences]);

  const saved = initialFromCharacter();
  const sameAsSaved =
    amount === saved.amount &&
    indexes.length === saved.indexes.length &&
    indexes.every((index) => saved.indexes.includes(index));
  const maxSelections = amount === 3 ? 1 : 2;

  function toggleIndex(index: number): void {
    setIndexes((previous) => {
      if (previous.includes(index)) {
        return previous.filter((entry) => entry !== index);
      }
      if (previous.length >= maxSelections) return previous;
      return [...previous, index];
    });
  }

  async function save(): Promise<void> {
    const valid =
      (amount === 3 && indexes.length === 1) ||
      (amount === 2 && indexes.length === 2);
    if (!valid) {
      setError(
        amount === 3
          ? 'Choose one Experience for the +3 bonus.'
          : 'Choose two Experiences for the +2 bonuses.',
      );
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onSaveChoice({
        cardId: MASTER_OF_THE_CRAFT_CARD_ID,
        experienceIndexes: [...indexes].sort((a, b) => a - b),
        experienceAmount: amount,
      });
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Could not save Master of the Craft choices.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="domain-card-choice-controls">
      <p className="muted small">
        Passive card: choose either +3 to one Experience or +2 to two
        Experiences.
      </p>
      <div className="level-up-check-grid">
        <label className={amount === 3 ? 'level-up-check selected' : 'level-up-check'}>
          <input
            type="radio"
            name="master-craft-mode"
            checked={amount === 3}
            onChange={() => {
              setAmount(3);
              setIndexes([]);
            }}
          />
          <span>+3 to one Experience</span>
        </label>
        <label className={amount === 2 ? 'level-up-check selected' : 'level-up-check'}>
          <input
            type="radio"
            name="master-craft-mode"
            checked={amount === 2}
            onChange={() => {
              setAmount(2);
              setIndexes([]);
            }}
          />
          <span>+2 to two Experiences</span>
        </label>
      </div>
      <div className="level-up-check-grid">
        {character.experiences.map((experience, index) => {
          const checked = indexes.includes(index);
          return (
            <label
              key={`${experience.name}-${index}`}
              className={checked ? 'level-up-check selected' : 'level-up-check'}
            >
              <input
                type="checkbox"
                checked={checked}
                disabled={!checked && indexes.length >= maxSelections}
                onChange={() => toggleIndex(index)}
              />
              <span>
                {experience.name || `Experience ${index + 1}`} (
                {experience.modifier >= 0 ? '+' : ''}
                {experience.modifier})
              </span>
            </label>
          );
        })}
      </div>
      {error ? (
        <p className="notice error small" role="alert">
          {error}
        </p>
      ) : null}
      <button
        className="button primary small"
        type="button"
        disabled={
          busy ||
          sameAsSaved ||
          (amount === 3 ? indexes.length !== 1 : indexes.length !== 2)
        }
        onClick={() => void save()}
      >
        {busy ? 'Saving…' : 'Save Master of the Craft benefits'}
      </button>
    </div>
  );
}

export function DomainCardChoiceControls({
  card,
  character,
  onSaveChoice,
}: {
  card: DaggerheartDomainCard;
  character: CampaignCharacter;
  onSaveChoice?: (payload: DomainCardChoiceInput) => Promise<void>;
}) {
  if (!onSaveChoice) return null;
  if (card.id === VITALITY_CARD_ID) {
    return (
      <VitalityChoiceControls
        character={character}
        onSaveChoice={onSaveChoice}
      />
    );
  }
  if (card.id === MASTER_OF_THE_CRAFT_CARD_ID) {
    return (
      <MasterCraftChoiceControls
        character={character}
        onSaveChoice={onSaveChoice}
      />
    );
  }
  return null;
}
