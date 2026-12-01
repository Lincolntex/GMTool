import { useMemo } from 'react';
import { DAGGERHEART_CATALOG, deriveCharacterSheet } from '../../shared/daggerheart';
import type {
  CampaignCharacter,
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
import { SrdAttribution } from './SrdAttribution';

interface CharacterSheetProps {
  character: CampaignCharacter;
  onOpenDomainCards?: () => void;
}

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
}: {
  label: string;
  value: string;
  detail?: string;
}) {
  return (
    <div className="vital">
      <span className="vital-label">{label}</span>
      <span className="vital-value">{value}</span>
      {detail ? <span className="vital-detail">{detail}</span> : null}
    </div>
  );
}

/**
 * The read-only character sheet shared by the player Character tab and the GM
 * token Stats drawer. Numbers come from the saved character row; feature text
 * comes from the shared derivation so it cannot drift from the catalog.
 */
export function CharacterSheet({
  character,
  onOpenDomainCards,
}: CharacterSheetProps) {
  const derived = useMemo(() => {
    try {
      return deriveCharacterSheet(characterToInput(character));
    } catch {
      return null;
    }
  }, [character]);

  const domainCards = character.domainCardIds
    .map((id) => DAGGERHEART_CATALOG.cards.find((card) => card.id === id))
    .filter((card): card is DaggerheartDomainCard => Boolean(card));

  const classRecord = characterClass(character);
  const subclass = characterSubclass(character);
  const ancestry = characterAncestry(character);
  const community = characterCommunity(character);
  const identity = [
    subclass?.name,
    ancestry?.name,
    community?.name,
  ].filter(Boolean);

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
            Level {character.level}
            {classRecord ? ` · ${classRecord.name}` : ''}
            {identity.length > 0 ? ` · ${identity.join(' · ')}` : ''}
          </p>
          <span className="badge">{rulesetLabel(character.ruleset)}</span>
        </div>
      </header>

      <div className="vitals-grid">
        <Vital label="Evasion" value={String(character.evasion)} />
        <Vital
          label="HP"
          value={`${character.hp.current}/${character.hp.max}`}
        />
        <Vital
          label="Stress"
          value={`${character.stress.current}/${character.stress.max}`}
        />
        <Vital
          label="Hope"
          value={`${character.hope.current}/${character.hope.max}`}
        />
        <Vital
          label="Armor"
          value={`${character.armor.current}/${character.armor.max}`}
          detail={character.armor.name}
        />
      </div>

      <section className="sheet-section">
        <h4 className="sheet-heading">Traits</h4>
        <div className="trait-grid">
          {CHARACTER_TRAIT_ORDER.map((trait) => (
            <div className="trait" key={trait}>
              <span className="trait-label">{TRAIT_LABELS[trait]}</span>
              <span className="trait-value">
                {character.traits[trait] >= 0 ? '+' : ''}
                {character.traits[trait]}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="sheet-section">
        <h4 className="sheet-heading">Experiences</h4>
        {character.experiences.length === 0 ? (
          <p className="muted small">No experiences recorded.</p>
        ) : (
          <ul className="sheet-list">
            {character.experiences.map((experience) => (
              <li key={`${experience.name}-${experience.modifier}`}>
                <span>{experience.name}</span>
                <span className="sheet-list-meta">
                  {experience.modifier >= 0 ? '+' : ''}
                  {experience.modifier}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="sheet-section">
        <h4 className="sheet-heading">Equipment</h4>
        <ul className="sheet-list">
          <li>
            <span>Primary weapon</span>
            <span className="sheet-list-meta">
              {character.equipment.primaryWeapon}
            </span>
          </li>
          <li>
            <span>Secondary weapon</span>
            <span className="sheet-list-meta">
              {character.equipment.secondaryWeapon ?? 'None'}
            </span>
          </li>
          <li>
            <span>Armor</span>
            <span className="sheet-list-meta">
              {character.equipment.armor}
            </span>
          </li>
        </ul>
      </section>

      {derived && derived.features.length > 0 ? (
        <section className="sheet-section">
          <h4 className="sheet-heading">Features</h4>
          <ul className="sheet-features">
            {derived.features.map((feature) => (
              <li key={`${feature.source}-${feature.name}`}>
                <strong>{feature.name}</strong>
                <span className="sheet-feature-source">{feature.source}</span>
                <p className="muted small">{feature.summary}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="sheet-section">
        <div className="sheet-heading-row">
          <h4 className="sheet-heading">Domain cards</h4>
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
        {domainCards.length === 0 ? (
          <p className="muted small">No domain cards selected.</p>
        ) : (
          <ul className="sheet-list">
            {domainCards.map((card) => (
              <li key={card.id}>
                <span>{card.name}</span>
                <span className="sheet-list-meta">
                  {card.recallCost} recall
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <SrdAttribution />
    </div>
  );
}
