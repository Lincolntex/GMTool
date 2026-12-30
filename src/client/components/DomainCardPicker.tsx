import { useMemo, useState } from 'react';
import {
  DAGGERHEART_CATALOG,
  tierForLevel,
  tierLevels,
} from '../../shared/daggerheart';
import type { DaggerheartDomainCard } from '../../shared/daggerheart/types';

interface DomainCardPickerProps {
  cards: DaggerheartDomainCard[];
  selectedCardId: string;
  onSelect: (cardId: string) => void;
  acquiredCardIds?: string[];
  disabledCardIds?: string[];
  emptyMessage?: string;
}

export function DomainCardPicker({
  cards,
  selectedCardId,
  onSelect,
  acquiredCardIds = [],
  disabledCardIds = [],
  emptyMessage = 'No domain cards are available for this choice.',
}: DomainCardPickerProps) {
  const acquired = useMemo(() => new Set(acquiredCardIds), [acquiredCardIds]);
  const extraDisabled = useMemo(
    () => new Set(disabledCardIds),
    [disabledCardIds],
  );
  const groups = useMemo(() => {
    const sorted = [...cards].sort(
      (left, right) =>
        left.level - right.level || left.name.localeCompare(right.name),
    );
    return [1, 2, 3, 4]
      .map((tier) => ({
        tier: tier as 1 | 2 | 3 | 4,
        cards: sorted.filter((card) => tierForLevel(card.level) === tier),
      }))
      .filter((group) => group.cards.length > 0);
  }, [cards]);
  const [openTiers, setOpenTiers] = useState<Record<number, boolean>>(() =>
    Object.fromEntries(
      groups.map((group) => [group.tier, true]),
    ),
  );

  if (groups.length === 0) {
    return <p className="muted small">{emptyMessage}</p>;
  }

  return (
    <div className="domain-card-picker" role="radiogroup" aria-label="Domain cards">
      {groups.map((group) => {
        const open = openTiers[group.tier] ?? true;
        return (
          <section className="domain-card-picker-tier" key={group.tier}>
            <button
              className="domain-card-picker-tier-toggle"
              type="button"
              aria-expanded={open}
              onClick={() =>
                setOpenTiers((previous) => ({
                  ...previous,
                  [group.tier]: !open,
                }))
              }
            >
              <span>
                <strong>Tier {group.tier}</strong>{' '}
                <span className="muted small">
                  {tierLevels(group.tier)}
                </span>
              </span>
              <span className="muted small">
                {group.cards.length} card{group.cards.length === 1 ? '' : 's'}{' '}
                {open ? '▾' : '▸'}
              </span>
            </button>
            {open ? (
              <div className="domain-card-picker-grid">
                {group.cards.map((card) => {
                  const isAcquired = acquired.has(card.id);
                  const isDisabled = isAcquired || extraDisabled.has(card.id);
                  const isSelected = selectedCardId === card.id;
                  const domain = DAGGERHEART_CATALOG.domains.find(
                    (entry) => entry.id === card.domainId,
                  );
                  return (
                    <button
                      key={card.id}
                      className={[
                        'domain-card-picker-card',
                        isSelected ? 'selected' : '',
                        isAcquired ? 'is-acquired' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      disabled={isDisabled}
                      onClick={() => onSelect(card.id)}
                    >
                      <span className="domain-card-head">
                        <strong>{card.name}</strong>
                        <span className="badge">
                          {isAcquired ? 'Acquired' : `${card.recallCost} recall`}
                        </span>
                      </span>
                      <span className="domain-card-meta">
                        {domain?.name} · {card.type} · level {card.level}
                      </span>
                      <span className="domain-card-picker-rules">
                        {card.rulesText}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
