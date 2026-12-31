import { useEffect, useMemo, useRef, useState } from 'react';
import { findAdversaryById } from '../../shared/adversaries/helpers';
import type { DaggerheartAdversary } from '../../shared/adversaries/types';
import { useAdversaryCatalog } from '../hooks/useAdversaryCatalog';
import { SrdAttribution } from './SrdAttribution';

type AdversaryVitalKey = 'hp' | 'stress';

function AdversaryVitalTrack({
  label,
  current,
  max,
  note,
  onUpdate,
  disabled,
}: {
  label: string;
  current: number;
  max: number;
  note?: string;
  onUpdate?: (current: number) => void;
  disabled?: boolean;
}) {
  const filled = Math.min(Math.max(current, 0), max);
  return (
    <section
      className={`vital-track adversary-vital-track adversary-vital-track-${label.toLowerCase()}`}
      aria-label={`Adversary ${label}: ${filled} of ${max} slots filled`}
    >
      <div className="vital-track-head">
        <span className="vital-track-label">{label}</span>
        <span className="vital-track-detail">
          {filled} / {max}
          {note ? ` · ${note}` : ''}
        </span>
      </div>
      <div className="adversary-vital-slots">
        {Array.from({ length: max }, (_, index) => {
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
              aria-label={`${label} slot ${index + 1}: ${
                isFilled ? 'filled' : 'empty'
              }`}
              aria-pressed={isFilled}
              disabled={disabled || !onUpdate}
              onClick={() => onUpdate?.(isFilled ? index : index + 1)}
            >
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
                  fill={isFilled ? 'currentColor' : 'none'}
                  stroke="currentColor"
                />
              </svg>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function AdversarySheetContent({
  adversary,
  hpCurrent,
  stressCurrent,
  onUpdateVital,
  disabled,
}: {
  adversary: DaggerheartAdversary;
  hpCurrent: number | null;
  stressCurrent: number | null;
  onUpdateVital?: (
    stat: AdversaryVitalKey,
    current: number,
  ) => Promise<void> | void;
  disabled?: boolean;
}) {
  const [pending, setPending] = useState<
    Partial<Record<AdversaryVitalKey, number>>
  >({});
  const [error, setError] = useState<string | null>(null);
  const queue = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    setPending({});
    setError(null);
  }, [adversary.id]);

  useEffect(() => {
    setPending((previous) => {
      const keys = Object.keys(previous) as AdversaryVitalKey[];
      if (keys.length === 0) return previous;
      const next = { ...previous };
      let changed = false;
      for (const key of keys) {
        const source = key === 'hp' ? hpCurrent : stressCurrent;
        if (source === previous[key]) {
          delete next[key];
          changed = true;
        }
      }
      return changed ? next : previous;
    });
  }, [hpCurrent, stressCurrent]);

  const displayedHp = pending.hp ?? hpCurrent ?? adversary.hp;
  const displayedStress =
    adversary.stress === null
      ? null
      : pending.stress ?? stressCurrent ?? adversary.stress;

  function handleUpdate(stat: AdversaryVitalKey, current: number): void {
    if (!onUpdateVital || disabled) return;
    setError(null);
    setPending((previous) => ({ ...previous, [stat]: current }));
    queue.current = queue.current
      .then(async () => {
        await onUpdateVital(stat, current);
      })
      .catch((updateError: unknown) => {
        setPending((previous) => {
          const next = { ...previous };
          delete next[stat];
          return next;
        });
        setError(
          updateError instanceof Error
            ? updateError.message
            : 'Could not update adversary stats.',
        );
      });
  }

  return (
    <div className="adversary-sheet">
      <header className="adversary-sheet-head">
        <div>
          <span className="eyebrow">
            Adversary · Tier {adversary.tier} · {adversary.type}
            {adversary.newInSrd20 ? ' · SRD 2.0' : ''}
          </span>
          <h3 className="adversary-sheet-name">{adversary.name}</h3>
        </div>
        <p className="muted small adversary-intro">{adversary.intro}</p>
      </header>

      <div className="adversary-stat-grid">
        <div className="vital">
          <span className="vital-label">Difficulty</span>
          <span className="vital-value">{adversary.difficulty}</span>
        </div>
        <div className="vital">
          <span className="vital-label">Thresholds</span>
          <span className="vital-value">
            {adversary.thresholds
              ? `${adversary.thresholds.major} / ${adversary.thresholds.severe}`
              : 'None'}
          </span>
          {adversary.thresholdsNote ? (
            <span className="vital-detail">{adversary.thresholdsNote}</span>
          ) : null}
        </div>
        <div className="vital">
          <span className="vital-label">ATK</span>
          <span className="vital-value">{adversary.attackModifier}</span>
        </div>
        <div className="vital">
          <span className="vital-label">Attack</span>
          <span className="vital-value adversary-attack-value">
            {adversary.attack.name}
          </span>
          <span className="vital-detail">
            {adversary.attack.range} · {adversary.attack.damage}
          </span>
        </div>
      </div>

      {adversary.experiences.length > 0 ? (
        <section className="adversary-block">
          <h4 className="sheet-subheading">Experiences</h4>
          <p className="muted small adversary-inline-list">
            {adversary.experiences.join(' · ')}
          </p>
        </section>
      ) : null}

      <section className="adversary-block">
        <h4 className="sheet-subheading">Motives &amp; Tactics</h4>
        <p className="muted small">{adversary.motives}</p>
      </section>

      <div className="adversary-vital-tracks">
        <AdversaryVitalTrack
          label="HP"
          current={displayedHp}
          max={adversary.hp}
          note={adversary.hpNote}
          disabled={disabled}
          onUpdate={
            onUpdateVital ? (current) => handleUpdate('hp', current) : undefined
          }
        />
        {adversary.stress !== null && displayedStress !== null ? (
          <AdversaryVitalTrack
            label="Stress"
            current={displayedStress}
            max={adversary.stress}
            disabled={disabled}
            onUpdate={
              onUpdateVital
                ? (current) => handleUpdate('stress', current)
                : undefined
            }
          />
        ) : (
          <div className="vital-track adversary-vital-track adversary-vital-track-stress">
            <div className="vital-track-head">
              <span className="vital-track-label">Stress</span>
              <span className="vital-track-detail">None</span>
            </div>
            <p className="muted small">
              This adversary does not track Stress.
            </p>
          </div>
        )}
      </div>

      {error ? (
        <p className="notice error small" role="alert">
          {error}
        </p>
      ) : null}

      <section className="adversary-block">
        <h4 className="sheet-subheading">Actions &amp; Features</h4>
        <div className="adversary-feature-list">
          {adversary.features.map((feature, index) => (
            <article
              className="adversary-feature"
              key={`${feature.kind}-${feature.name}-${index}`}
            >
              <div className="adversary-feature-head">
                <span
                  className={`adversary-feature-kind is-${feature.kind.toLowerCase()}`}
                >
                  {feature.kind}
                </span>
                <strong>{feature.name}</strong>
              </div>
              {feature.text ? <p>{feature.text}</p> : null}
            </article>
          ))}
        </div>
      </section>

      <SrdAttribution className="adversary-sheet-attribution" />
    </div>
  );
}

export function AdversarySheet({
  adversaryId,
  hpCurrent,
  stressCurrent,
  onUpdateVital,
  disabled,
}: {
  adversaryId: string;
  hpCurrent: number | null;
  stressCurrent: number | null;
  onUpdateVital?: (
    stat: AdversaryVitalKey,
    current: number,
  ) => Promise<void> | void;
  disabled?: boolean;
}) {
  const { catalog, loading, error, retry } = useAdversaryCatalog();
  const adversary = useMemo(
    () =>
      catalog
        ? findAdversaryById(catalog, adversaryId) ?? null
        : null,
    [catalog, adversaryId],
  );

  if (error) {
    return (
      <div className="notice error small adversary-sheet-state" role="alert">
        <span>Could not load the adversary stat block: {error}</span>
        <button className="button ghost small" type="button" onClick={retry}>
          Retry
        </button>
      </div>
    );
  }
  if (loading || !catalog) {
    return (
      <p className="muted small adversary-sheet-state">
        Loading adversary stat block…
      </p>
    );
  }
  if (!adversary) {
    return (
      <p className="notice warning small adversary-sheet-state">
        The assigned adversary could not be found in the SRD catalog.
      </p>
    );
  }
  return (
    <AdversarySheetContent
      adversary={adversary}
      hpCurrent={hpCurrent}
      stressCurrent={stressCurrent}
      onUpdateVital={onUpdateVital}
      disabled={disabled}
    />
  );
}
