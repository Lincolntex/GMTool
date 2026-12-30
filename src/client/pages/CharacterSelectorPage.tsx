import { useCallback, useEffect, useState } from 'react';
import {
  Link,
  Navigate,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { CharacterAvatar } from '../components/CharacterAvatar';
import { CharacterImageField } from '../components/CharacterImageField';
import { ApiError, api } from '../lib/api';
import { characterSummaryLine } from '../lib/characters';
import { participantApi } from '../lib/participantApi';
import { getLastCharacterId, getParticipantToken, setLastCharacterId } from '../lib/storage';
import type { CampaignCharacter } from '../../shared/daggerheart/types';
import type {
  CharacterListItem,
  PublicParticipant,
  PublicRoom,
} from '../../shared/types';

interface RoomCharactersResponse {
  characters: CharacterListItem[];
  participant: PublicParticipant | null;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong.';
}

export function CharacterSelectorPage() {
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

  return <CharacterSelector roomId={roomId} token={token} />;
}

function CharacterSelector({ roomId, token }: { roomId: string; token: string }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const createdId = searchParams.get('created');

  const [room, setRoom] = useState<PublicRoom | null>(null);
  const [characters, setCharacters] = useState<CharacterListItem[]>([]);
  const [participant, setParticipant] = useState<PublicParticipant | null>(null);
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyCharacterId, setBusyCharacterId] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);
  const [lastPlayedId] = useState<string | null>(() =>
    getLastCharacterId(roomId),
  );

  const load = useCallback(
    async (options?: { silent?: boolean }): Promise<void> => {
      if (!options?.silent) setLoading(true);
      setError(null);
      try {
        const [roomResponse, charactersResponse] = await Promise.all([
          api<{ room: PublicRoom }>(`/api/rooms/${roomId}`),
          participantApi<RoomCharactersResponse>(
            token,
            `/api/rooms/${roomId}/characters`,
          ),
        ]);
        setRoom(roomResponse.room);
        setCharacters(charactersResponse.characters);
        setParticipant(charactersResponse.participant);
        setUnavailable(null);
      } catch (loadError) {
        if (options?.silent) {
          if (
            loadError instanceof ApiError &&
            (loadError.status === 404 || loadError.status === 409)
          ) {
            setRoom(null);
            setUnavailable(loadError.message);
          }
          return;
        }
        setRoom(null);
        if (loadError instanceof ApiError && (loadError.status === 404 || loadError.status === 409)) {
          setUnavailable(loadError.message);
        } else {
          setError(errorMessage(loadError));
        }
      } finally {
        if (!options?.silent) setLoading(false);
      }
    },
    [roomId, token],
  );

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    function handleFocus(): void {
      void load({ silent: true });
    }
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [load]);

  useEffect(() => {
    if (!createdId) return;
    const node = document.querySelector<HTMLElement>(
      `[data-character-id="${createdId}"]`,
    );
    node?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [createdId, characters]);

  function statusFor(character: CharacterListItem): 'selected' | 'taken' | 'available' {
    if (
      character.assignedTo &&
      participant &&
      character.assignedTo.participantId === participant.id
    ) {
      return 'selected';
    }
    return character.assignedTo ? 'taken' : 'available';
  }

  async function selectCharacter(character: CharacterListItem): Promise<void> {
    setBusyCharacterId(character.id);
    setError(null);
    setNotice(null);
    try {
      await participantApi(token, `/api/rooms/${roomId}/character`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ characterId: character.id }),
      });
      setLastCharacterId(roomId, character.id);
      navigate(`/session/${roomId}`);
    } catch (selectError) {
      if (selectError instanceof ApiError && selectError.status === 409) {
        await load({ silent: true });
      }
      setError(errorMessage(selectError));
    } finally {
      setBusyCharacterId(null);
    }
  }

  async function clearSelection(): Promise<void> {
    setClearing(true);
    setError(null);
    setNotice(null);
    try {
      await participantApi(token, `/api/rooms/${roomId}/character`, {
        method: 'DELETE',
      });
      setNotice('Selection cleared.');
      await load({ silent: true });
    } catch (clearError) {
      setError(errorMessage(clearError));
    } finally {
      setClearing(false);
    }
  }

  async function saveCharacterImage(
    characterId: string,
    imageUrl: string | null,
  ): Promise<void> {
    const updated = await participantApi<{ character: CampaignCharacter }>(
      token,
      `/api/rooms/${roomId}/characters/${characterId}/image`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl }),
      },
    );

    setCharacters((previous) =>
      previous.map((character) =>
        character.id === characterId
          ? { ...character, imageUrl: updated.character.imageUrl }
          : character,
      ),
    );
    setNotice(
      updated.character.imageUrl
        ? 'Character image saved.'
        : 'Character image removed.',
    );
  }

  if (loading) {
    return (
      <main className="landing">
        <div className="card narrow centered">Loading characters…</div>
      </main>
    );
  }

  if (unavailable) {
    return (
      <main className="landing">
        <div className="card narrow">
          <span className="eyebrow">Characters</span>
          <h1>Session unavailable</h1>
          <p className="notice error">{unavailable}</p>
          <Link className="button primary" to="/">
            Return home
          </Link>
        </div>
      </main>
    );
  }

  const selfCharacter = participant?.character ?? null;
  const selfCharacterVisible = selfCharacter
    ? characters.some((character) => character.id === selfCharacter.id)
    : false;

  return (
    <div className="app-shell selector-shell">
      <header className="topbar">
        <Link to="/" className="brand">
          Waystone <span>VTT</span>
        </Link>
        <div className="topbar-actions">
          <Link className="button ghost small" to={`/session/${roomId}`}>
            Back to session
          </Link>
        </div>
      </header>

      <main className="selector-page">
        <header className="selector-head">
          <div>
            <span className="eyebrow">Characters</span>
            <h1>Select character</h1>
            <p className="muted">
              Choose one character for this session. A character can only be used
              by one player at a time.
            </p>
            {room ? <p className="muted small">{room.title}</p> : null}
          </div>
          <div className="selector-head-actions">
            <Link
              className="button primary"
              to={`/session/${roomId}/characters/new`}
            >
              Create a character
            </Link>
            {selfCharacter ? (
              <button
                className="button ghost"
                type="button"
                onClick={() => void clearSelection()}
                disabled={clearing}
              >
                {clearing ? 'Clearing...' : 'Clear selection'}
              </button>
            ) : null}
          </div>
        </header>

        {error ? (
          <div className="notice error selector-notice" role="alert">
            <span>{error}</span>
            <button
              className="button ghost small"
              type="button"
              onClick={() => void load()}
            >
              Retry
            </button>
          </div>
        ) : null}

        {notice ? (
          <div className="notice success selector-notice" role="status">
            {notice}
          </div>
        ) : null}

        {selfCharacter && !selfCharacterVisible ? (
          <div className="notice warning selector-notice">
            <span>
              Your selected character is no longer offered to players. You can
              keep it for this session or clear the selection.
            </span>
            <button
              className="button ghost small"
              type="button"
              onClick={() => void clearSelection()}
              disabled={clearing}
            >
              Clear selection
            </button>
          </div>
        ) : null}

        {characters.length === 0 ? (
          <div className="character-empty selector-empty">
            <p>
              No characters are available for this session yet. Create one, or
              ask the GM to add one to the campaign.
            </p>
            <Link
              className="button primary"
              to={`/session/${roomId}/characters/new`}
            >
              Create a character
            </Link>
          </div>
        ) : (
          <div className="selector-grid">
            {characters.map((character) => {
              const status = statusFor(character);
              const isCreated = character.id === createdId;
              const isLastPlayed =
                character.id === lastPlayedId && status !== 'selected';

              return (
                <article
                  key={character.id}
                  data-character-id={character.id}
                  className={[
                    'selector-card',
                    status === 'selected' ? 'is-selected' : '',
                    status === 'taken' ? 'is-taken' : '',
                    isCreated ? 'is-created' : '',
                    isLastPlayed ? 'is-last-played' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <div className="selector-card-head">
                    <CharacterAvatar
                      name={character.name}
                      imageUrl={character.imageUrl}
                      size="lg"
                    />
                    <div className="selector-card-identity">
                      <div className="selector-card-title">
                        <h2>{character.name}</h2>
                        <span className={`badge source-${character.source}`}>
                          {character.source === 'gm' ? 'GM' : 'Player'}
                        </span>
                      </div>
                      <p className="selector-card-meta">
                        {characterSummaryLine(character)} · Level{' '}
                        {character.level}
                      </p>
                      <div className="selector-card-badges">
                        {status === 'selected' ? (
                          <span className="badge selected-badge">
                            Selected by you
                          </span>
                        ) : null}
                        {isCreated ? (
                          <span className="badge created-badge">Just created</span>
                        ) : null}
                        {isLastPlayed ? (
                          <span className="badge last-played-badge">
                            Last played
                          </span>
                        ) : null}
                        {character.pendingLevelUps.length > 0 ? (
                          <span className="badge level-up-badge">
                            Level up needed
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="selector-card-actions">
                    {status === 'available' ? (
                      <button
                        className="button primary"
                        type="button"
                        onClick={() => void selectCharacter(character)}
                        disabled={Boolean(busyCharacterId) || clearing}
                      >
                        {busyCharacterId === character.id
                          ? 'Selecting...'
                          : 'Select character'}
                      </button>
                    ) : null}

                    {status === 'selected' ? (
                      <>
                        <span className="selector-status">Your character</span>
                        <CharacterImageField
                          roomId={roomId}
                          token={token}
                          name={character.name}
                          imageUrl={character.imageUrl}
                          showAvatar={false}
                          onUploaded={(url) =>
                            saveCharacterImage(character.id, url)
                          }
                          onRemoved={() =>
                            saveCharacterImage(character.id, null)
                          }
                        />
                      </>
                    ) : null}

                    {status === 'taken' ? (
                      <button className="button" type="button" disabled>
                        Selected by{' '}
                        {character.assignedTo?.participantName ?? 'another player'}
                      </button>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
