import { useMemo, useState } from 'react';
import type { DaggerheartAdversary } from '../../shared/adversaries/types';
import { filterAdversaries } from '../../shared/adversaries/helpers';
import { useAdversaryCatalog } from '../hooks/useAdversaryCatalog';

export function AdversaryPicker({
  value,
  onChange,
  disabled = false,
}: {
  value: string | null;
  onChange: (adversary: DaggerheartAdversary | null) => void;
  disabled?: boolean;
}) {
  const { catalog, loading, error, retry } = useAdversaryCatalog();
  const [query, setQuery] = useState('');
  const [tier, setTier] = useState<'all' | 1 | 2 | 3 | 4>('all');

  const selected = useMemo(
    () => catalog?.find((entry) => entry.id === value) ?? null,
    [catalog, value],
  );
  const filtered = useMemo(
    () => filterAdversaries(catalog ?? [], query, tier),
    [catalog, query, tier],
  );
  const options = useMemo(() => {
    if (!selected || filtered.some((entry) => entry.id === selected.id)) {
      return filtered;
    }
    return [selected, ...filtered];
  }, [filtered, selected]);

  if (error) {
    return (
      <div className="adversary-picker adversary-picker-error">
        <p className="notice error small" role="alert">
          Could not load the adversary catalog: {error}
        </p>
        <button className="button ghost small" type="button" onClick={retry}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="adversary-picker">
      <div className="adversary-picker-filters">
        <label className="field">
          <span>Search adversaries</span>
          <input
            type="search"
            value={query}
            placeholder="Search name, type, or tier"
            disabled={loading || disabled}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <label className="field adversary-picker-tier">
          <span>Tier</span>
          <select
            value={tier}
            disabled={loading || disabled}
            onChange={(event) =>
              setTier(
                event.target.value === 'all'
                  ? 'all'
                  : (Number(event.target.value) as 1 | 2 | 3 | 4),
              )
            }
          >
            <option value="all">All</option>
            <option value="1">Tier 1</option>
            <option value="2">Tier 2</option>
            <option value="3">Tier 3</option>
            <option value="4">Tier 4</option>
          </select>
        </label>
      </div>
      <label className="field">
        <span>Adversary stat block</span>
        <select
          value={value ?? ''}
          disabled={loading || disabled}
          onChange={(event) => {
            const id = event.target.value;
            const chosen = catalog?.find((entry) => entry.id === id) ?? null;
            onChange(chosen);
          }}
        >
          <option value="">
            {loading ? 'Loading adversary catalog…' : 'Generic token (no stat block)'}
          </option>
          {options.map((adversary) => (
            <option key={adversary.id} value={adversary.id}>
              {adversary.name} — Tier {adversary.tier} {adversary.type} (HP{' '}
              {adversary.hp})
            </option>
          ))}
        </select>
      </label>
      {loading ? (
        <p className="muted small">Loading SRD adversary catalog…</p>
      ) : null}
      {!loading && !value && (
        <p className="muted small">
          Leave blank for a generic enemy or NPC token.
        </p>
      )}
      {selected ? (
        <p className="muted small">
          {selected.name} · Tier {selected.tier} {selected.type} · Difficulty{' '}
          {selected.difficulty} · HP {selected.hp}
          {selected.stress === null ? ' · Stress None' : ` · Stress ${selected.stress}`}
        </p>
      ) : null}
    </div>
  );
}
