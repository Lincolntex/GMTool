import { useEffect, useState, type ReactNode } from 'react';
import { CaretRight } from '@phosphor-icons/react';
import { DAGGERHEART_CATALOG } from '../../shared/daggerheart';
import type {
  CharacterEquipment,
  CharacterTrait,
  CharacterTraits,
  DaggerheartClass,
  DaggerheartDomain,
  DaggerheartDomainCard,
  DaggerheartFeature,
  DaggerheartSubclass,
} from '../../shared/daggerheart/types';
import type { Role } from '../../shared/types';
import {
  readSessionNotes,
  sessionNotesKey,
  writeSessionNotes,
} from '../lib/sessionNotes';
import { TRAIT_LABELS, rulesetLabel } from './CharacterCreatorSteps';

type NotesTab = 'lore' | 'ruleset';

interface SessionNotesProps {
  role: Role;
  roomId: string;
  participantId: string | null;
}

const TRAIT_ORDER: CharacterTrait[] = [
  'agility',
  'strength',
  'finesse',
  'instinct',
  'presence',
  'knowledge',
];

const BY_NAME = (a: { name: string }, b: { name: string }): number =>
  a.name.localeCompare(b.name);

const CLASSES = [...DAGGERHEART_CATALOG.classes].sort(BY_NAME);
const ANCESTRIES = [...DAGGERHEART_CATALOG.ancestries].sort(BY_NAME);
const COMMUNITIES = [...DAGGERHEART_CATALOG.communities].sort(BY_NAME);
const DOMAINS = [...DAGGERHEART_CATALOG.domains].sort(BY_NAME);
const SUBCLASS_BY_ID = new Map(
  DAGGERHEART_CATALOG.subclasses.map((entry) => [entry.id, entry]),
);
const DOMAIN_NAME_BY_ID = new Map(
  DAGGERHEART_CATALOG.domains.map((entry) => [entry.id, entry.name]),
);
const ARMOR_NAME_BY_ID = new Map(
  DAGGERHEART_CATALOG.armor.map((entry) => [entry.id, entry.name]),
);

const CARDS_BY_DOMAIN = new Map<string, DaggerheartDomainCard[]>();
for (const card of DAGGERHEART_CATALOG.cards) {
  const cards = CARDS_BY_DOMAIN.get(card.domainId) ?? [];
  cards.push(card);
  CARDS_BY_DOMAIN.set(card.domainId, cards);
}
for (const cards of CARDS_BY_DOMAIN.values()) {
  cards.sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
}

function traitsLine(traits: CharacterTraits): string {
  return TRAIT_ORDER.map(
    (trait) =>
      `${TRAIT_LABELS[trait]} ${traits[trait] >= 0 ? '+' : ''}${traits[trait]}`,
  ).join(' · ');
}

function equipmentLine(equipment: CharacterEquipment): string {
  return [equipment.primaryWeapon, equipment.secondaryWeapon, equipment.armor]
    .filter(Boolean)
    .join(' · ');
}

function featureCount(count: number): string {
  return `${count} ${count === 1 ? 'feature' : 'features'}`;
}

export function SessionNotes({
  role,
  roomId,
  participantId,
}: SessionNotesProps) {
  const storageKey = sessionNotesKey(role, roomId, participantId);
  const [tab, setTab] = useState<NotesTab>('lore');
  const [note, setNote] = useState(() => readSessionNotes(storageKey));
  const showRuleset = role === 'gm' && tab === 'ruleset';

  useEffect(() => {
    setNote(readSessionNotes(storageKey));
  }, [storageKey]);

  function updateNote(value: string): void {
    setNote(value);
    writeSessionNotes(storageKey, value);
  }

  return (
    <div className="notes-panel">
      {role === 'gm' ? (
        <div
          className="drawer-tabbar notes-tabs"
          role="tablist"
          aria-label="Notes sections"
        >
          <button
            className={tab === 'lore' ? 'drawer-tab active' : 'drawer-tab'}
            type="button"
            role="tab"
            id="notes-lore-tab"
            aria-selected={tab === 'lore'}
            aria-controls="notes-lore-panel"
            onClick={() => setTab('lore')}
          >
            Lore
          </button>
          <button
            className={tab === 'ruleset' ? 'drawer-tab active' : 'drawer-tab'}
            type="button"
            role="tab"
            id="notes-ruleset-tab"
            aria-selected={tab === 'ruleset'}
            aria-controls="notes-ruleset-panel"
            onClick={() => setTab('ruleset')}
          >
            Ruleset
          </button>
        </div>
      ) : null}

      <div className="drawer-body notes-body">
        {showRuleset ? (
          <RulesetReference />
        ) : (
          <div
            className="notes-lore"
            role={role === 'gm' ? 'tabpanel' : undefined}
            id={role === 'gm' ? 'notes-lore-panel' : undefined}
            aria-labelledby={role === 'gm' ? 'notes-lore-tab' : undefined}
          >
            <div className="notes-lore-head">
              <span className="eyebrow">
                {role === 'gm' ? 'Lore' : 'Session notes'}
              </span>
              <span className="muted small">Saved in this browser.</span>
            </div>
            <textarea
              className="notes-textarea"
              value={note}
              onChange={(event) => updateNote(event.target.value)}
              placeholder={
                role === 'gm'
                  ? 'Track lore, NPCs, locations, secrets, and reminders...'
                  : 'Write your session notes...'
              }
              aria-label={
                role === 'gm' ? 'GM lore notes' : 'Player session notes'
              }
              spellCheck
            />
          </div>
        )}
      </div>
    </div>
  );
}

function RulesetReference() {
  return (
    <div
      className="ruleset-reference"
      role="tabpanel"
      id="notes-ruleset-panel"
      aria-labelledby="notes-ruleset-tab"
    >
      <p className="muted small ruleset-intro">
        Full Daggerheart SRD 2.0 reference. Expand a section to browse classes,
        ancestries, communities, and domain cards.
      </p>

      <RulesetGroup title="Classes" count={CLASSES.length}>
        {CLASSES.map((entry) => (
          <ClassReference key={entry.id} entry={entry} />
        ))}
      </RulesetGroup>

      <RulesetGroup title="Ancestries" count={ANCESTRIES.length}>
        {ANCESTRIES.map((entry) => (
          <RulesetEntry
            key={entry.id}
            title={entry.name}
            tag={rulesetLabel(entry.ruleset)}
            meta={featureCount(entry.features.length)}
          >
            <p className="ruleset-description">{entry.summary}</p>
            <FeatureList features={entry.features} />
          </RulesetEntry>
        ))}
      </RulesetGroup>

      <RulesetGroup title="Communities" count={COMMUNITIES.length}>
        {COMMUNITIES.map((entry) => (
          <RulesetEntry
            key={entry.id}
            title={entry.name}
            tag={rulesetLabel(entry.ruleset)}
            meta={featureCount(entry.features.length)}
          >
            <p className="ruleset-description">{entry.summary}</p>
            <FeatureList features={entry.features} />
          </RulesetEntry>
        ))}
      </RulesetGroup>

      <RulesetGroup title="Domains" count={DOMAINS.length}>
        {DOMAINS.map((entry) => (
          <DomainReference key={entry.id} entry={entry} />
        ))}
      </RulesetGroup>
    </div>
  );
}

function RulesetGroup({
  title,
  count,
  children,
}: {
  title: string;
  count: number;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(true);

  return (
    <details
      className="ruleset-group"
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary className="ruleset-summary">
        <span className="ruleset-caret" aria-hidden="true">
          <CaretRight size={14} weight="bold" />
        </span>
        <span className="ruleset-summary-title">{title}</span>
        <span className="ruleset-count">{count}</span>
      </summary>
      <div className="ruleset-group-body">{children}</div>
    </details>
  );
}

function RulesetEntry({
  title,
  tag,
  meta,
  children,
}: {
  title: string;
  tag?: string;
  meta?: string;
  children: ReactNode;
}) {
  return (
    <details className="ruleset-entry">
      <summary className="ruleset-summary ruleset-entry-summary">
        <span className="ruleset-caret" aria-hidden="true">
          <CaretRight size={13} weight="bold" />
        </span>
        <span className="ruleset-entry-title">{title}</span>
        {tag ? <span className="ruleset-tag">{tag}</span> : null}
        {meta ? <span className="ruleset-meta">{meta}</span> : null}
      </summary>
      <div className="ruleset-entry-body">{children}</div>
    </details>
  );
}

function ClassReference({ entry }: { entry: DaggerheartClass }) {
  const subclasses = entry.subclassIds
    .map((id) => SUBCLASS_BY_ID.get(id))
    .filter((subclass): subclass is DaggerheartSubclass => Boolean(subclass));

  return (
    <RulesetEntry
      title={entry.name}
      tag={rulesetLabel(entry.ruleset)}
      meta={`${entry.startingEvasion} evasion · ${entry.startingHp} HP`}
    >
      <p className="ruleset-description">{entry.summary}</p>

      <dl className="ruleset-stats">
        <div>
          <dt>Domains</dt>
          <dd>
            {entry.domains
              .map((domainId) => DOMAIN_NAME_BY_ID.get(domainId) ?? domainId)
              .join(', ')}
          </dd>
        </div>
        <div>
          <dt>Armor</dt>
          <dd>{ARMOR_NAME_BY_ID.get(entry.armorId) ?? entry.armorId}</dd>
        </div>
      </dl>

      <div className="ruleset-block">
        <span className="ruleset-label">Hope Feature</span>
        <FeatureBlock
          name={entry.hopeFeature.name}
          text={entry.hopeFeature.summary}
        />
      </div>

      <div className="ruleset-block">
        <span className="ruleset-label">Class Features</span>
        {entry.classFeatures.map((feature) => (
          <FeatureBlock
            key={feature.name}
            name={feature.name}
            text={feature.summary}
          />
        ))}
      </div>

      <div className="ruleset-block">
        <span className="ruleset-label">Subclasses</span>
        {subclasses.map((subclass) => (
          <FeatureBlock
            key={subclass.id}
            name={subclass.name}
            text={subclass.summary}
          />
        ))}
      </div>

      <div className="ruleset-block">
        <span className="ruleset-label">Suggested Traits</span>
        <p className="ruleset-inline">{traitsLine(entry.suggestedTraits)}</p>
      </div>

      <div className="ruleset-block">
        <span className="ruleset-label">Suggested Equipment</span>
        <p className="ruleset-inline">
          {equipmentLine(entry.suggestedEquipment)}
        </p>
      </div>
    </RulesetEntry>
  );
}

function DomainReference({ entry }: { entry: DaggerheartDomain }) {
  const cards = CARDS_BY_DOMAIN.get(entry.id) ?? [];
  const levels = [...new Set(cards.map((card) => card.level))].sort(
    (a, b) => a - b,
  );

  return (
    <RulesetEntry
      title={entry.name}
      tag={rulesetLabel(entry.ruleset)}
      meta={`${cards.length} cards`}
    >
      <p className="ruleset-description">{entry.summary}</p>
      {levels.map((level) => (
        <section className="ruleset-level" key={level}>
          <h4 className="ruleset-level-title">Level {level}</h4>
          {cards
            .filter((card) => card.level === level)
            .map((card) => (
              <DomainCardReference key={card.id} card={card} />
            ))}
        </section>
      ))}
    </RulesetEntry>
  );
}

function DomainCardReference({ card }: { card: DaggerheartDomainCard }) {
  return (
    <article className="ruleset-card">
      <header>
        <strong>{card.name}</strong>
        <span className="ruleset-tag card-type">{card.type}</span>
        <span className="ruleset-card-meta">
          {card.recallCost} recall
        </span>
      </header>
      <p className="ruleset-card-summary">{card.summary}</p>
      {card.rulesText && card.rulesText !== card.summary ? (
        <p className="ruleset-card-rules">{card.rulesText}</p>
      ) : null}
    </article>
  );
}

function FeatureList({ features }: { features: DaggerheartFeature[] }) {
  return (
    <>
      {features.map((feature) => (
        <FeatureBlock
          key={feature.name}
          name={feature.name}
          text={feature.summary}
        />
      ))}
    </>
  );
}

function FeatureBlock({ name, text }: { name: string; text: string }) {
  return (
    <div className="ruleset-feature">
      <strong>{name}</strong>
      <p>{text}</p>
    </div>
  );
}
