import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import {
  Link,
  Navigate,
  useNavigate,
  useParams,
} from 'react-router-dom';
import { DAGGERHEART_CATALOG } from '../../shared/daggerheart';
import type {
  CampaignCharacter,
  CharacterTrait,
} from '../../shared/daggerheart/types';
import type { PublicRoom } from '../../shared/types';
import { ApiError, api } from '../lib/api';
import {
  createEmptyCharacterDraft,
  defaultDomainCards,
  draftToInput,
  enabledAncestries,
  enabledClasses,
  enabledCommunities,
  validateDraft,
  type CharacterDraft,
} from '../lib/characters';
import { CharacterImageField } from '../components/CharacterImageField';
import {
  CharacterClassStep,
  CharacterDetailsStep,
  CharacterHeritageStep,
  CharacterStepPills,
} from '../components/CharacterCreatorSteps';
import { CharacterAvatar } from '../components/CharacterAvatar';
import {
  DamageThresholds,
  EquipmentStats,
  ProficiencyTracker,
} from '../components/EquipmentStats';
import { participantApi } from '../lib/participantApi';
import { getParticipantToken } from '../lib/storage';

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong.';
}

export function CharacterCreatorPage() {
  const { roomId = '' } = useParams();
  const token = roomId ? getParticipantToken(roomId) : null;

  if (!roomId) {
    return (
      <main className="landing">
        <div className="card narrow">
          <h1>Missing session link.</h1>
          <Link className="button primary" to="/">
            Return home
          </Link>
        </div>
      </main>
    );
  }

  if (!token) {
    return <Navigate to={`/join/${roomId}`} replace />;
  }

  return <CharacterCreator roomId={roomId} token={token} />;
}

function CharacterCreator({
  roomId,
  token,
}: {
  roomId: string;
  token: string;
}) {
  const navigate = useNavigate();
  const [room, setRoom] = useState<PublicRoom | null>(null);
  const [draft, setDraft] = useState<CharacterDraft | null>(null);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [serverErrors, setServerErrors] = useState<string[]>([]);
  const initialDraft = useRef<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const selectorPath = `/session/${roomId}/characters`;

  const validation = useMemo(
    () => (draft ? validateDraft(draft) : null),
    [draft],
  );
  const dirty =
    draft !== null &&
    initialDraft.current !== null &&
    JSON.stringify(draft) !== initialDraft.current;

  useEffect(() => {
    let cancelled = false;

    async function load(): Promise<void> {
      try {
        const roomResponse = await api<{ room: PublicRoom }>(
          `/api/rooms/${roomId}`,
        );
        if (cancelled) return;
        setRoom(roomResponse.room);

        const empty = createEmptyCharacterDraft();
        setDraft(empty);
        initialDraft.current = JSON.stringify(empty);
      } catch (loadError) {
        if (cancelled) return;
        if (loadError instanceof ApiError && (loadError.status === 404 || loadError.status === 409)) {
          setUnavailable(loadError.message);
        } else {
          setUnavailable(errorMessage(loadError));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [roomId, token]);

  useEffect(() => {
    if (!dirty) return;

    function handleBeforeUnload(event: BeforeUnloadEvent): void {
      event.preventDefault();
      event.returnValue = '';
    }

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [dirty]);

  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  const confirmLeave = useCallback((): boolean => {
    if (!dirty) return true;
    return window.confirm('Discard unsaved character changes?');
  }, [dirty]);

  function handleLeaveClick(event: ReactMouseEvent<HTMLAnchorElement>): void {
    if (!confirmLeave()) event.preventDefault();
  }

  function updateDraft(patch: Partial<CharacterDraft>): void {
    setDraft((previous) => (previous ? { ...previous, ...patch } : previous));
    setServerErrors([]);
  }

  function changeClass(classId: string): void {
    const classRecord = enabledClasses().find((entry) => entry.id === classId);
    if (!classRecord) return;

    setDraft((previous) => {
      if (!previous) return previous;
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
    setDraft((previous) =>
      previous
        ? {
            ...previous,
            traits: {
              ...previous.traits,
              [from]: previous.traits[to],
              [to]: previous.traits[from],
            },
          }
        : previous,
    );
    setServerErrors([]);
  }

  function changeExperience(index: number, name: string): void {
    setDraft((previous) =>
      previous
        ? {
            ...previous,
            experiences: previous.experiences.map((entry, entryIndex) =>
              entryIndex === index ? { ...entry, name } : entry,
            ),
          }
        : previous,
    );
    setServerErrors([]);
  }

  function toggleDomainCard(cardId: string): void {
    setDraft((previous) => {
      if (!previous) return previous;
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

  async function submit(event: FormEvent): Promise<void> {
    event.preventDefault();
    if (!draft || saving) return;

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
      const response = await participantApi<{ character: CampaignCharacter }>(
        token,
        `/api/rooms/${roomId}/characters`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(result.input),
        },
      );
      initialDraft.current = JSON.stringify(draft);
      navigate(`${selectorPath}?created=${response.character.id}`);
    } catch (submitError) {
      setServerErrors([errorMessage(submitError)]);
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="landing">
        <div className="card narrow centered">Loading character…</div>
      </main>
    );
  }

  if (unavailable || !draft) {
    return (
      <main className="landing">
        <div className="card narrow">
          <span className="eyebrow">Characters</span>
          <h1>Character unavailable</h1>
          <p className="notice error">
            {unavailable ?? 'This character could not be loaded.'}
          </p>
          <Link className="button primary" to={selectorPath}>
            Back to characters
          </Link>
        </div>
      </main>
    );
  }

  const visibleErrors = [
    ...serverErrors,
    ...(showErrors && validation ? validation.errors : []),
  ];

  const imageSlot = (
    <div className="character-image-row">
      <CharacterAvatar
        name={draft.name || '?'}
        imageUrl={draft.imageUrl}
        size="lg"
      />
      <CharacterImageField
        roomId={roomId}
        token={token}
        name={draft.name || '?'}
        imageUrl={draft.imageUrl}
        showAvatar={false}
        disabled={saving}
        onUploaded={(url) => updateDraft({ imageUrl: url })}
        onRemoved={() => updateDraft({ imageUrl: null })}
      />
    </div>
  );

  return (
    <div className="app-shell creator-shell">
      <header className="topbar">
        <Link to="/" className="brand">
          Waystone <span>VTT</span>
        </Link>
        <div className="topbar-actions">
          <Link
            className="button ghost small"
            to={selectorPath}
            onClick={handleLeaveClick}
          >
            Back to characters
          </Link>
        </div>
      </header>

      <main className="creator-page">
        <header className="creator-head">
          <div>
            <span className="eyebrow">Characters</span>
            <h1 ref={headingRef} tabIndex={-1}>
              Create a character
            </h1>
            <p className="muted">
              {room ? room.title : 'Choose a class, heritage, and character details.'}
            </p>
          </div>
        </header>

        <CharacterStepPills step={step} />

        <div className="creator-layout">
          <form
            className="character-form creator-form"
            onSubmit={(event) => void submit(event)}
          >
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
                showEquipmentSelector
                imageSlot={imageSlot}
              />
            ) : null}

            <footer className="creator-actions">
              <Link
                className="button ghost"
                to={selectorPath}
                onClick={handleLeaveClick}
              >
                Cancel
              </Link>
              <div className="creator-actions-right">
                {step > 1 ? (
                  <button
                    className="button"
                    type="button"
                    onClick={() => setStep(step - 1)}
                    disabled={saving}
                  >
                    Back
                  </button>
                ) : null}
                <button className="button primary" type="submit" disabled={saving}>
                  {step < 3 ? 'Next' : saving ? 'Saving...' : 'Create character'}
                </button>
              </div>
            </footer>
          </form>

          <CreatorSummary draft={draft} />
        </div>
      </main>
    </div>
  );
}

function CreatorSummary({ draft }: { draft: CharacterDraft }) {
  const validation = useMemo(() => validateDraft(draft), [draft]);
  const classRecord = enabledClasses().find(
    (entry) => entry.id === draft.classId,
  );
  const subclass = DAGGERHEART_CATALOG.subclasses.find(
    (entry) => entry.id === draft.subclassId,
  );
  const ancestry = enabledAncestries().find(
    (entry) => entry.id === draft.ancestryId,
  );
  const community = enabledCommunities().find(
    (entry) => entry.id === draft.communityId,
  );

  return (
    <aside className="creator-summary" aria-label="Character summary">
      <span className="eyebrow">Summary</span>
      <div className="creator-summary-identity">
        <CharacterAvatar
          name={draft.name || '?'}
          imageUrl={draft.imageUrl}
          size="md"
        />
        <div>
          <strong>{draft.name || 'New character'}</strong>
          <small className="muted">
            {[classRecord?.name, subclass?.name].filter(Boolean).join(' · ') ||
              'No class yet'}
          </small>
        </div>
      </div>

      <dl className="creator-summary-list">
        <div>
          <dt>Ancestry</dt>
          <dd>{ancestry?.name ?? '—'}</dd>
        </div>
        <div>
          <dt>Community</dt>
          <dd>{community?.name ?? '—'}</dd>
        </div>
      </dl>

      {validation.sheet ? (
        <>
          <div className="character-review-stats">
            <span>Evasion {validation.sheet.evasion}</span>
            <DamageThresholds
              major={validation.sheet.damageThresholds.major}
              severe={validation.sheet.damageThresholds.severe}
              level={validation.sheet.level}
              compact
            />
            <span>
              Armor {validation.sheet.armor.current}/{validation.sheet.armor.max}
            </span>
            <span>
              HP {validation.sheet.hp.current}/{validation.sheet.hp.max}
            </span>
            <span>
              Stress {validation.sheet.stress.current}/
              {validation.sheet.stress.max}
            </span>
            <span>
              Hope {validation.sheet.hope.current}/{validation.sheet.hope.max}
            </span>
          </div>
          <ProficiencyTracker
            proficiency={validation.sheet.proficiency}
            compact
          />
          <EquipmentStats
            equipment={validation.sheet.equipment}
            proficiency={validation.sheet.proficiency}
            compact
          />
        </>
      ) : (
        <p className="muted small">
          Finish the name and two experiences to preview the sheet.
        </p>
      )}
    </aside>
  );
}
