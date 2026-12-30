import { useCallback, useEffect, useState } from 'react';
import { ArrowSquareOut, Users, Lightning } from '@phosphor-icons/react';
import type { Socket } from 'socket.io-client';
import type { CampaignCharacter, CharacterListItem } from '../../shared/daggerheart/types';
import { tierForLevel } from '../../shared/daggerheart';
import { api } from '../lib/api';
import { LevelUpDialog } from './LevelUpDialog';

interface GmPartyDrawerProps {
  roomId: string;
  charactersVersion: number;
  socket?: Socket | null;
  onOpenCharacter?: (characterId: string) => void;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong.';
}

export function GmPartyDrawer({
  roomId,
  charactersVersion,
  socket,
  onOpenCharacter,
}: GmPartyDrawerProps) {
  const [characters, setCharacters] = useState<CharacterListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [activeLevelUp, setActiveLevelUp] = useState<CampaignCharacter | null>(
    null,
  );
  const [loadingCharacterId, setLoadingCharacterId] = useState<string | null>(
    null,
  );

  const load = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const response = await api<{ characters: CharacterListItem[] }>(
        `/api/rooms/${roomId}/characters`,
      );
      setCharacters(
        [...response.characters].sort((left, right) =>
          left.name.localeCompare(right.name),
        ),
      );
      setError(null);
    } catch (loadError) {
      setError(errorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, [roomId]);

  useEffect(() => {
    void load();
  }, [load, charactersVersion]);

  async function triggerPartyLevelUp(): Promise<void> {
    if (busy) return;
    if (
      !window.confirm(
        'Trigger a level up for every character in this campaign, including inactive characters? Characters will need to complete their level-up choices.',
      )
    ) {
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const response = await api<{ updated: number }>(
        `/api/rooms/${roomId}/level-up`,
        { method: 'POST' },
      );
      setNotice(
        response.updated > 0
          ? `Level up triggered for ${response.updated} character${response.updated === 1 ? '' : 's'}.`
          : 'No characters were eligible for a level up.',
      );
      await load();
    } catch (triggerError) {
      setError(errorMessage(triggerError));
    } finally {
      setBusy(false);
    }
  }

  async function openLevelUp(characterId: string): Promise<void> {
    setLoadingCharacterId(characterId);
    setError(null);
    try {
      const response = await api<{ character: CampaignCharacter }>(
        `/api/rooms/${roomId}/characters/${characterId}`,
      );
      setActiveLevelUp(response.character);
    } catch (loadError) {
      setError(errorMessage(loadError));
    } finally {
      setLoadingCharacterId(null);
    }
  }

  const pendingCount = characters.filter(
    (character) => character.pendingLevelUps.length > 0,
  ).length;

  return (
    <div className="drawer-section gm-party-drawer">
      <p className="muted small">
        Trigger a party-wide level up for every campaign character, including
        inactive characters. Players complete their own choices; you can help
        or adjust any character here.
      </p>
      <button
        className="button primary small gm-party-trigger"
        type="button"
        onClick={() => void triggerPartyLevelUp()}
        disabled={busy || loading}
      >
        <Lightning size={15} weight="fill" aria-hidden="true" />
        {busy ? 'Triggering...' : 'Level up party'}
      </button>
      {notice ? (
        <p className="notice success small" role="status">
          {notice}
        </p>
      ) : null}
      {error ? (
        <p className="notice error small" role="alert">
          {error}
        </p>
      ) : null}
      <div className="drawer-subhead">
        <span className="header-label">Party characters</span>
        <span className="muted small">
          {pendingCount > 0 ? `${pendingCount} pending` : characters.length}
        </span>
      </div>
      {loading && characters.length === 0 ? (
        <p className="muted small">Loading characters…</p>
      ) : null}
      {!loading && characters.length === 0 ? (
        <p className="muted small">No characters in this campaign yet.</p>
      ) : null}
      {characters.length > 0 ? (
        <div className="gm-party-list">
          {characters.map((character) => {
            const pending = character.pendingLevelUps.length > 0;
            return (
              <article
                className={
                  pending
                    ? 'gm-party-row needs-level-up'
                    : 'gm-party-row'
                }
                key={character.id}
              >
                <div className="gm-party-row-main">
                  <strong>{character.name}</strong>
                  <span className="muted small">
                    Level {character.level} · Tier{' '}
                    {tierForLevel(character.level)} · Proficiency{' '}
                    {character.proficiency}
                  </span>
                  {pending ? (
                    <span className="badge level-up-badge">
                      Needs Level {character.pendingLevelUps[0]}
                      {character.pendingLevelUps.length > 1
                        ? ` (+${character.pendingLevelUps.length - 1})`
                        : ''}
                    </span>
                  ) : null}
                </div>
                <div className="gm-party-row-actions">
                  {pending ? (
                    <button
                      className="button primary small"
                      type="button"
                      onClick={() => void openLevelUp(character.id)}
                      disabled={loadingCharacterId === character.id}
                    >
                      {loadingCharacterId === character.id
                        ? 'Loading...'
                        : 'Help level up'}
                    </button>
                  ) : null}
                  {onOpenCharacter ? (
                    <button
                      className="icon-button"
                      type="button"
                      title="Open character stats"
                      aria-label={`Open ${character.name} stats`}
                      onClick={() => onOpenCharacter(character.id)}
                    >
                      <ArrowSquareOut size={15} />
                    </button>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      ) : null}
      {activeLevelUp ? (
        <LevelUpDialog
          character={activeLevelUp}
          roomId={roomId}
          role="gm"
          socket={socket}
          onClose={() => setActiveLevelUp(null)}
          onCompleted={(updated) => {
            setActiveLevelUp(updated.progression.pendingLevelUps.length > 0 ? updated : null);
            void load();
          }}
        />
      ) : null}
      <div className="gm-party-foot">
        <Users size={14} aria-hidden="true" />
        <span className="muted small">
          Pending level-ups block that character when selected in play.
        </span>
      </div>
    </div>
  );
}
