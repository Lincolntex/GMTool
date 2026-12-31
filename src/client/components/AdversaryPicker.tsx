import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
} from 'react';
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
  const [filtering, setFiltering] = useState(false);
  const [tier, setTier] = useState<'all' | 1 | 2 | 3 | 4>('all');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const listboxId = useId();

  const selected = useMemo(
    () => catalog?.find((entry) => entry.id === value) ?? null,
    [catalog, value],
  );
  const filtered = useMemo(
    () =>
      filterAdversaries(
        catalog ?? [],
        filtering ? query : '',
        tier,
      ),
    [catalog, filtering, query, tier],
  );
  const options = useMemo<(DaggerheartAdversary | null)[]>(
    () => [null, ...filtered],
    [filtered],
  );

  useEffect(() => {
    if (!open) {
      setQuery(selected?.name ?? '');
      setFiltering(false);
    }
  }, [open, selected?.id, selected?.name]);

  useEffect(() => {
    if (disabled && open) setOpen(false);
  }, [disabled, open]);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent): void {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const active = document.getElementById(`${listboxId}-option-${activeIndex}`);
    active?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, listboxId, open]);

  function openList(selectText = false): void {
    if (disabled || loading) return;
    setOpen(true);
    setFiltering(false);
    setActiveIndex(0);
    if (selectText) {
      window.requestAnimationFrame(() => inputRef.current?.select());
    }
  }

  function closeList(): void {
    setOpen(false);
    setFiltering(false);
    setQuery(selected?.name ?? '');
    setActiveIndex(0);
  }

  function choose(adversary: DaggerheartAdversary | null): void {
    onChange(adversary);
    setOpen(false);
    setFiltering(false);
    setQuery(adversary?.name ?? '');
    setActiveIndex(0);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) {
        openList();
        return;
      }
      setActiveIndex((current) => (current + 1) % options.length);
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        openList();
        return;
      }
      setActiveIndex(
        (current) => (current - 1 + options.length) % options.length,
      );
      return;
    }
    if (event.key === 'Enter') {
      if (!open) return;
      event.preventDefault();
      choose(options[activeIndex] ?? null);
      return;
    }
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      closeList();
    }
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>): void {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      closeList();
    }
  }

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
        <div className="field adversary-picker-search">
          <label htmlFor={inputId}>Search &amp; select adversary stat block</label>
          <div
            className="adversary-combobox"
            ref={rootRef}
            onBlur={handleBlur}
          >
            <input
              ref={inputRef}
              id={inputId}
              type="search"
              role="combobox"
              autoComplete="off"
              aria-expanded={open}
              aria-controls={open ? listboxId : undefined}
              aria-autocomplete="list"
              aria-activedescendant={
                open ? `${listboxId}-option-${activeIndex}` : undefined
              }
              value={query}
              placeholder={
                loading ? 'Loading adversary catalog…' : 'Search adversaries…'
              }
              disabled={loading || disabled}
              onFocus={() => openList(true)}
              onClick={() => {
                if (!open) openList(true);
              }}
              onChange={(event) => {
                setQuery(event.target.value);
                setFiltering(true);
                setActiveIndex(0);
                setOpen(true);
              }}
              onKeyDown={handleKeyDown}
            />
            {open ? (
              <div
                className="adversary-options"
                id={listboxId}
                role="listbox"
                aria-label="Adversary stat blocks"
              >
                {options.map((adversary, index) => {
                  const isSelected =
                    (adversary?.id ?? null) === (value ?? null);
                  const isActive = index === activeIndex;
                  return (
                    <button
                      key={adversary?.id ?? 'generic'}
                      id={`${listboxId}-option-${index}`}
                      className={[
                        'adversary-option',
                        isActive ? 'is-active' : '',
                        isSelected ? 'is-selected' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => choose(adversary)}
                    >
                      {adversary ? (
                        <>
                          <strong>{adversary.name}</strong>
                          <small>
                            Tier {adversary.tier} {adversary.type} · HP{' '}
                            {adversary.hp}
                          </small>
                        </>
                      ) : (
                        <>
                          <strong>Generic token</strong>
                          <small>No stat block</small>
                        </>
                      )}
                    </button>
                  );
                })}
                {filtered.length === 0 ? (
                  <p className="adversary-option-empty" role="status">
                    No stat blocks match your search or tier filter.
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
        <label className="field adversary-picker-tier">
          <span>Tier</span>
          <select
            value={tier}
            disabled={loading || disabled}
            onChange={(event) => {
              const next =
                event.target.value === 'all'
                  ? 'all'
                  : (Number(event.target.value) as 1 | 2 | 3 | 4);
              setTier(next);
              setActiveIndex(0);
              if (!disabled && !loading) setOpen(true);
            }}
          >
            <option value="all">All</option>
            <option value="1">Tier 1</option>
            <option value="2">Tier 2</option>
            <option value="3">Tier 3</option>
            <option value="4">Tier 4</option>
          </select>
        </label>
      </div>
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
