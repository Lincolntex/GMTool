import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ChangeEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { DAGGERHEART_CATALOG } from '../../shared/daggerheart';
import { CHARACTER_TRAIT_KEYS } from '../../shared/daggerheart/derive';
import type {
  CampaignCharacter,
  CharacterInput,
  CharacterTrait,
} from '../../shared/daggerheart/types';
import {
  characterToDraft,
  classDomainCards,
  createEmptyCharacterDraft,
  defaultDomainCards,
  enabledAncestries,
  enabledClasses,
  enabledCommunities,
  validateDraft,
  type CharacterDraft,
} from '../lib/characters';
import { api } from '../lib/api';
import { CharacterAvatar } from './CharacterAvatar';

interface CharacterEditorDialogProps {
  character: CampaignCharacter | null;
  onClose: () => void;
  onSaved: () => void;
  onSubmit: (input: CharacterInput, selectable: boolean) => Promise<void>;
}

const TRAIT_LABELS: Record<CharacterTrait, string> = {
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

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong.';
}

function rulesetLabel(ruleset: 'core' | 'hope-and-fear'): string {
  return RULESET_LABELS[ruleset];
}

export function CharacterEditorDialog({
  character,
  onClose,
  onSaved,
  onSubmit,
}: CharacterEditorDialogProps) {
  const [draft, setDraft] = useState<CharacterDraft>(() =>
    character ? characterToDraft(character) : createEmptyCharacterDraft(),
  );
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [serverErrors, setServerErrors] = useState<string[]>([]);
  const dialogRef = useRef<HTMLElement>(null);
  const initialDraft = useRef(JSON.stringify(draft));
  const previousFocus = useRef<HTMLElement | null>(null);

  const dirty = JSON.stringify(draft) !== initialDraft.current;
  const validation = useMemo(() => validateDraft(draft), [draft]);
  const visibleErrors = [...serverErrors, ...(showErrors ? validation.errors : [])];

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
  const experienceFields = [0, 1];

  useEffect(() => {
    previousFocus.current = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();

    return () => {
      previousFocus.current?.focus();
    };
  }, []);

  function updateDraft(patch: Partial<CharacterDraft>): void {
    setDraft((previous) => ({ ...previous, ...patch }));
    setServerErrors([]);
  }

  function changeClass(classId: string): void {
    const classRecord = enabledClasses().find((entry) => entry.id === classId);
    if (!classRecord) return;

    setDraft((previous) => ({
      ...previous,
      classId: classRecord.id,
      subclassId: classRecord.subclassIds[0],
      traits: { ...classRecord.suggestedTraits },
      domainCardIds: defaultDomainCards(classRecord.id),
    }));
    setServerErrors([]);
  }

  function changeTrait(trait: CharacterTrait, value: number): void {
    setDraft((previous) => ({
      ...previous,
      traits: { ...previous.traits, [trait]: value },
    }));
    setServerErrors([]);
  }

  function changeExperience(index: number, name: string): void {
    setDraft((previous) => ({
      ...previous,
      experiences: previous.experiences.map((entry, entryIndex) =>
        entryIndex === index ? { ...entry, name } : entry,
      ),
    }));
    setServerErrors([]);
  }

  function toggleDomainCard(cardId: string): void {
    setDraft((previous) => {
      if (previous.domainCardIds.includes(cardId)) {
        return {
          ...previous,
          domainCardIds: previous.domainCardIds.filter((id) => id !== cardId),
        };
      }
      if (previous.domainCardIds.length >= 2) return previous;
      return {
        ...previous,
        domainCardIds: [...previous.domainCardIds, cardId],
      };
    });
    setServerErrors([]);
  }

  function requestClose(): void {
    if (saving || uploading) return;
    if (dirty && !window.confirm('Discard unsaved character changes?')) return;
    onClose();
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLElement>): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      requestClose();
      return;
    }
    if (event.key !== 'Tab') return;

    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
    );
    if (!focusable || focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) return;

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  async function handleImageFile(
    event: ChangeEvent<HTMLInputElement>,
  ): Promise<void> {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setServerErrors([
        'Character image must be a PNG, JPEG, or WebP image.',
      ]);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setServerErrors(['Character image must be 5 MB or smaller.']);
      return;
    }

    setUploading(true);
    setServerErrors([]);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const uploaded = await api<{ url: string }>('/api/character-images', {
        method: 'POST',
        body: formData,
      });
      updateDraft({ imageUrl: uploaded.url });
    } catch (uploadError) {
      setServerErrors([errorMessage(uploadError)]);
    } finally {
      setUploading(false);
    }
  }

  async function submit(event: FormEvent): Promise<void> {
    event.preventDefault();

    if (step < 3) {
      setStep(step + 1);
      return;
    }

    setShowErrors(true);
    const result = validateDraft(draft);
    if (!result.input || result.errors.length > 0) {
      setServerErrors([]);
      return;
    }

    setSaving(true);
    setServerErrors([]);
    try {
      await onSubmit(result.input, draft.selectable);
      setSaving(false);
      onSaved();
    } catch (submitError) {
      setServerErrors([errorMessage(submitError)]);
      setSaving(false);
    }
  }

  const dialog = (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
    >
      <section
        className="character-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="character-dialog-title"
        ref={dialogRef}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
      >
        <header className="character-dialog-head">
          <div>
            <span className="eyebrow">Characters</span>
            <h2 id="character-dialog-title">
              {character ? 'Edit character' : 'Add character'}
            </h2>
          </div>
          <button
            className="icon-button"
            type="button"
            onClick={requestClose}
            aria-label="Close character editor"
          >
            ×
          </button>
        </header>

        <div className="character-steps" aria-label="Character editor steps">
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

        <form className="character-form" onSubmit={(event) => void submit(event)}>
          {visibleErrors.length > 0 ? (
            <div className="notice error" role="alert">
              <strong>Fix these before saving:</strong>
              <ul>
                {visibleErrors.map((message, index) => (
                  <li key={`${index}-${message}`}>{message}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {step === 1 ? (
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
                        onChange={() => changeClass(classRecord.id)}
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
                          onChange={() =>
                            updateDraft({ subclassId: subclass.id })
                          }
                        />
                        <span className="character-choice-title">
                          {subclass.name}
                        </span>
                        <span className="character-choice-summary">
                          {subclass.summary}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </div>
          ) : null}

          {step === 2 ? (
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
                        onChange={() =>
                          updateDraft({ ancestryId: ancestry.id })
                        }
                      />
                      <span className="character-choice-title">
                        {ancestry.name}
                        <span className="badge">
                          {rulesetLabel(ancestry.ruleset)}
                        </span>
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
                        onChange={() =>
                          updateDraft({ communityId: community.id })
                        }
                      />
                      <span className="character-choice-title">
                        {community.name}
                        <span className="badge">
                          {rulesetLabel(community.ruleset)}
                        </span>
                      </span>
                      <span className="character-choice-summary">
                        {community.summary}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="character-step-panel">
              <div className="character-details-grid">
                <label className="field">
                  <span>Name</span>
                  <input
                    value={draft.name}
                    onChange={(event) =>
                      updateDraft({ name: event.target.value.slice(0, 60) })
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
                      updateDraft({ pronouns: event.target.value.slice(0, 40) })
                    }
                    maxLength={40}
                    placeholder="Optional"
                    name="character-pronouns"
                  />
                </label>
              </div>

              <div className="character-image-row">
                <CharacterAvatar
                  name={draft.name || '?'}
                  imageUrl={draft.imageUrl}
                  size="lg"
                />
                <div className="character-image-actions">
                  <label className="field">
                    <span>Character image</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(event) => void handleImageFile(event)}
                      disabled={uploading || saving}
                      name="character-image"
                    />
                    <small className="muted">
                      {uploading
                        ? 'Uploading...'
                        : 'PNG, JPEG, or WebP. Maximum 5 MB.'}
                    </small>
                  </label>
                  {draft.imageUrl ? (
                    <button
                      className="button ghost small"
                      type="button"
                      onClick={() => updateDraft({ imageUrl: null })}
                      disabled={uploading || saving}
                    >
                      Remove image
                    </button>
                  ) : null}
                </div>
              </div>

              <fieldset className="character-fieldset">
                <legend>Traits</legend>
                <div className="character-trait-grid">
                  {CHARACTER_TRAIT_KEYS.map((trait) => (
                    <label key={trait} className="character-trait-field">
                      <span>{TRAIT_LABELS[trait]}</span>
                      <select
                        value={draft.traits[trait]}
                        onChange={(event) =>
                          changeTrait(trait, Number(event.target.value))
                        }
                        name={`trait-${trait}`}
                      >
                        {[-1, 0, 1, 2].map((value) => (
                          <option key={value} value={value}>
                            {value > 0 ? `+${value}` : value}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="character-fieldset">
                <legend>Experiences</legend>
                {experienceFields.map((index) => (
                  <label key={index} className="character-experience-row">
                    <span>Experience {index + 1}</span>
                    <input
                      value={draft.experiences[index]?.name ?? ''}
                      onChange={(event) =>
                        changeExperience(index, event.target.value.slice(0, 60))
                      }
                      maxLength={60}
                      placeholder="e.g. Sailed the Shattered Coast"
                      name={`experience-${index + 1}`}
                    />
                    <span className="character-experience-modifier">+2</span>
                  </label>
                ))}
              </fieldset>

              <fieldset className="character-fieldset">
                <legend>Domain cards</legend>
                <p className="muted small">
                  Choose two level-1 cards from this class's domains.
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
                          onChange={() => toggleDomainCard(card.id)}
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
              </fieldset>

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
                </p>
                {validation.sheet ? (
                  <div className="character-review-stats">
                    <span>Evasion {validation.sheet.evasion}</span>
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
                    <span>
                      Armor {validation.sheet.armor.current}/
                      {validation.sheet.armor.max} · {validation.sheet.armor.name}
                    </span>
                  </div>
                ) : (
                  <p className="muted small">
                    Finish the name and two experiences to preview the sheet.
                  </p>
                )}
              </div>

              <label className="character-toggle">
                <input
                  type="checkbox"
                  checked={draft.selectable}
                  onChange={(event) =>
                    updateDraft({ selectable: event.target.checked })
                  }
                  name="selectable"
                />
                <span>
                  <strong>Selectable</strong>
                  <small>
                    Players can choose this character in the session selector.
                  </small>
                </span>
              </label>
            </div>
          ) : null}

          <footer className="character-dialog-actions">
            <button
              className="button ghost"
              type="button"
              onClick={requestClose}
              disabled={saving || uploading}
            >
              Cancel
            </button>
            <div className="character-dialog-actions-right">
              {step > 1 ? (
                <button
                  className="button"
                  type="button"
                  onClick={() => setStep(step - 1)}
                  disabled={saving || uploading}
                >
                  Back
                </button>
              ) : null}
              <button
                className="button primary"
                type="submit"
                disabled={saving || uploading}
              >
                {step < 3
                  ? 'Next'
                  : saving
                    ? 'Saving...'
                    : character
                      ? 'Save character'
                      : 'Create character'}
              </button>
            </div>
          </footer>
        </form>
      </section>
    </div>
  );

  return createPortal(dialog, document.body);
}
