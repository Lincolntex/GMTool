import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  DAGGERHEART_CATALOG,
  deriveCharacterSheet,
  isPassiveDomainCard,
  maxDomainLoadoutForEquipped,
  type DomainCardChoiceInput,
} from '../../shared/daggerheart';
import type {
  CampaignCharacter,
  DaggerheartDomainCard,
} from '../../shared/daggerheart/types';
import { characterToInput } from '../lib/characters';
import { DomainCardChoiceControls } from './DomainCardChoiceControls';
import { SourceModifierIcons } from './ModifierIcon';

interface CharacterDomainCardsProps {
  character: CampaignCharacter;
  restActive?: boolean;
  onMoveDomainCard?: (
    cardId: string,
    direction: 'to-loadout' | 'to-vault',
  ) => Promise<void>;
  onSaveCardChoice?: (payload: DomainCardChoiceInput) => Promise<void>;
}

function DomainCardTile({
  card,
  character,
  effects,
  onSaveChoice,
  action,
}: {
  card: DaggerheartDomainCard;
  character: CampaignCharacter;
  effects?: ReturnType<typeof deriveCharacterSheet>['effects'];
  onSaveChoice?: (payload: DomainCardChoiceInput) => Promise<void>;
  action?: ReactNode;
}) {
  const domain = DAGGERHEART_CATALOG.domains.find(
    (entry) => entry.id === card.domainId,
  );
  return (
    <article className="domain-card-tile">
      <header className="domain-card-head">
        <strong>
          {card.name}{' '}
          <SourceModifierIcons effects={effects} itemId={card.id} />
        </strong>
        <span className="badge">{card.recallCost} recall</span>
      </header>
      <span className="domain-card-meta">
        {domain?.name} · {card.type} · level {card.level}
      </span>
      <p className="muted small domain-card-rules">{card.rulesText}</p>
      <DomainCardChoiceControls
        card={card}
        character={character}
        onSaveChoice={onSaveChoice}
      />
      {action ? <div className="domain-card-actions">{action}</div> : null}
    </article>
  );
}

export function CharacterDomainCards({
  character,
  restActive = false,
  onMoveDomainCard,
  onSaveCardChoice,
}: CharacterDomainCardsProps) {
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const maxLoadout = maxDomainLoadoutForEquipped(character.equippedItems);
  const effects = useMemo(() => {
    try {
      return deriveCharacterSheet(characterToInput(character), undefined, {
        stressCurrent: character.stress.current,
      }).effects;
    } catch {
      return undefined;
    }
  }, [character]);

  useEffect(() => {
    setError(null);
    setBusyId(null);
  }, [character.id]);

  const cardById = (id: string) =>
    DAGGERHEART_CATALOG.cards.find((card) => card.id === id);
  const loadoutCards = character.domainLoadoutIds
    .map(cardById)
    .filter((card): card is DaggerheartDomainCard => Boolean(card));
  const vaultCards = character.domainVaultIds
    .map(cardById)
    .filter((card): card is DaggerheartDomainCard => Boolean(card));

  async function move(
    cardId: string,
    direction: 'to-loadout' | 'to-vault',
  ): Promise<void> {
    if (!onMoveDomainCard) return;
    setError(null);
    setBusyId(cardId);
    try {
      await onMoveDomainCard(cardId, direction);
    } catch (moveError) {
      setError(
        moveError instanceof Error
          ? moveError.message
          : 'Could not move that domain card.',
      );
    } finally {
      setBusyId(null);
    }
  }

  if (loadoutCards.length === 0 && vaultCards.length === 0) {
    return (
      <p className="muted small">
        No domain cards selected for this character.
      </p>
    );
  }

  const groups = [
    {
      key: 'loadout',
      title: `Loadout (${loadoutCards.length}/${maxLoadout})`,
      cards: loadoutCards,
      action: (card: DaggerheartDomainCard) =>
        onMoveDomainCard ? (
          <button
            className="button ghost small"
            type="button"
            disabled={busyId === card.id}
            onClick={() => void move(card.id, 'to-vault')}
          >
            Move to vault (free)
          </button>
        ) : null,
    },
    {
      key: 'vault',
      title: 'Vault',
      cards: vaultCards,
      action: (card: DaggerheartDomainCard) => {
        if (!onMoveDomainCard) return null;
        if (isPassiveDomainCard(card.id)) {
          return <span className="badge">Passive card</span>;
        }
        const full = loadoutCards.length >= maxLoadout;
        return (
          <button
            className="button ghost small"
            type="button"
            disabled={busyId === card.id || full}
            title={
              full
                ? 'Loadout is full. Move a card to your vault first.'
                : undefined
            }
            onClick={() => void move(card.id, 'to-loadout')}
          >
            {restActive
              ? 'Recall to loadout (free during rest)'
              : `Recall to loadout (${card.recallCost} Stress)`}
          </button>
        );
      },
    },
  ];

  return (
    <div className="domain-card-manager">
      {restActive && onMoveDomainCard ? (
        <p className="notice success small">
          Rest active: moving domain cards between loadout and vault is free.
        </p>
      ) : null}
      {groups.map((group) => (
        <section className="domain-card-group" key={group.key}>
          {group.key === 'vault' && error ? (
            <p className="notice error small" role="alert">
              {error}
            </p>
          ) : null}
          <h4 className="sheet-heading">{group.title}</h4>
          {group.cards.length === 0 ? (
            <p className="muted small">
              {group.key === 'vault'
                ? 'No cards in your vault.'
                : 'No cards in your loadout.'}
            </p>
          ) : (
            <div className="domain-card-list">
              {group.cards.map((card) => (
                <DomainCardTile
                  key={card.id}
                  card={card}
                  character={character}
                  effects={effects}
                  onSaveChoice={onSaveCardChoice}
                  action={group.action(card)}
                />
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
