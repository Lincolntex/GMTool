import { DAGGERHEART_CATALOG } from '../../shared/daggerheart';
import type {
  CampaignCharacter,
  DaggerheartDomainCard,
} from '../../shared/daggerheart/types';

interface CharacterDomainCardsProps {
  character: CampaignCharacter;
}

/**
 * The two selected domain cards, grouped by domain, with the level, recall cost,
 * and summary from the starter catalog.
 */
export function CharacterDomainCards({ character }: CharacterDomainCardsProps) {
  const cards = character.domainCardIds
    .map((id) => DAGGERHEART_CATALOG.cards.find((card) => card.id === id))
    .filter((card): card is DaggerheartDomainCard => Boolean(card));

  if (cards.length === 0) {
    return (
      <p className="muted small">
        No domain cards selected for this character.
      </p>
    );
  }

  const grouped = DAGGERHEART_CATALOG.domains
    .map((domain) => ({
      domain,
      cards: cards.filter((card) => card.domainId === domain.id),
    }))
    .filter((group) => group.cards.length > 0);

  return (
    <div className="domain-card-groups">
      {grouped.map(({ domain, cards: domainCards }) => (
        <section className="domain-card-group" key={domain.id}>
          <h4 className="sheet-heading">{domain.name}</h4>
          <div className="domain-card-list">
            {domainCards.map((card) => (
              <article className="domain-card-tile" key={card.id}>
                <header className="domain-card-head">
                  <strong>{card.name}</strong>
                  <span className="badge">{card.recallCost} recall</span>
                </header>
                <span className="domain-card-meta">
                  {domain.name} · {card.type} · level {card.level}
                </span>
                <p className="muted small domain-card-rules">
                  {card.rulesText}
                </p>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
