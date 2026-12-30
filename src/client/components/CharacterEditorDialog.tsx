import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { createPortal } from 'react-dom';
import type {
  CampaignCharacter,
  CharacterInput,
  CharacterTrait,
} from '../../shared/daggerheart/types';
import {
  characterToDraft,
  createEmptyCharacterDraft,
  defaultDomainCards,
  enabledClasses,
  validateDraft,
  type CharacterDraft,
} from '../lib/characters';
import { api } from '../lib/api';
import {
  CharacterClassStep,
  CharacterDetailsStep,
  CharacterHeritageStep,
  CharacterStepPills,
} from './CharacterCreatorSteps';
import { CharacterAvatar } from './CharacterAvatar';

interface CharacterEditorDialogProps {
  character: CampaignCharacter | null;
  onClose: () => void;
  onSaved: () => void;
  onSubmit: (input: CharacterInput, selectable: boolean) => Promise<void>;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong.';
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
  const validation = useMemo(
    () => validateDraft(draft, { allowAdvanced: Boolean(character) }),
    [draft, character],
  );
  const visibleErrors = [...serverErrors, ...(showErrors ? validation.errors : [])];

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

    setDraft((previous) => {
      const domainCardIds = defaultDomainCards(classRecord.id);
      return {
        ...previous,
        classId: classRecord.id,
        subclassId: classRecord.subclassIds[0],
        traits: { ...classRecord.suggestedTraits },
        equipment: { ...classRecord.suggestedEquipment },
        domainCardIds,
        domainLoadoutIds: [...domainCardIds],
        domainVaultIds: [],
      };
    });
    setServerErrors([]);
  }

  function swapTraits(from: CharacterTrait, to: CharacterTrait): void {
    setDraft((previous) => ({
      ...previous,
      traits: {
        ...previous.traits,
        [from]: previous.traits[to],
        [to]: previous.traits[from],
      },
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
        const domainCardIds = previous.domainCardIds.filter(
          (id) => id !== cardId,
        );
        return {
          ...previous,
          domainCardIds,
          domainLoadoutIds: [...domainCardIds],
          domainVaultIds: [],
        };
      }
      if (previous.domainCardIds.length >= 2) return previous;
      const domainCardIds = [...previous.domainCardIds, cardId];
      return {
        ...previous,
        domainCardIds,
        domainLoadoutIds: [...domainCardIds],
        domainVaultIds: [],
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

    if (saving || uploading) return;

    if (step < 3) {
      setStep(step + 1);
      return;
    }

    setShowErrors(true);
    const result = validateDraft(draft, {
      allowAdvanced: Boolean(character),
    });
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

  const imageSlot = (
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
  );

  const adminFields = character ? (
    <div className="character-admin-fields">
      <label className="field">
        <span>Level</span>
        <select
          value={draft.level}
          onChange={(event) =>
            updateDraft({ level: Number(event.target.value) })
          }
          name="character-level"
        >
          {Array.from({ length: 10 }, (_, index) => index + 1).map((level) => (
            <option key={level} value={level}>
              Level {level}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Proficiency</span>
        <select
          value={draft.proficiency}
          onChange={(event) =>
            updateDraft({ proficiency: Number(event.target.value) })
          }
          name="character-proficiency"
        >
          {Array.from({ length: 6 }, (_, index) => index + 1).map((value) => (
            <option key={value} value={value}>
              ×{value}
            </option>
          ))}
        </select>
      </label>
    </div>
  ) : null;

  const selectableToggle = (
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
        <small>Players can choose this character in the session selector.</small>
      </span>
    </label>
  );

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

        <CharacterStepPills step={step} />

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
            <CharacterClassStep
              draft={draft}
              onClassChange={changeClass}
              onPatch={updateDraft}
            />
          ) : null}

          {step === 2 ? (
            <CharacterHeritageStep draft={draft} onPatch={updateDraft} />
          ) : null}

          {step === 3 ? (
            <CharacterDetailsStep
              draft={draft}
              onPatch={updateDraft}
              onSwapTraits={swapTraits}
              onExperienceChange={changeExperience}
              onToggleDomainCard={toggleDomainCard}
              imageSlot={imageSlot}
              extra={
                <>
                  {adminFields}
                  {selectableToggle}
                </>
              }
            />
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
