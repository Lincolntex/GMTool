import { useCallback, useEffect, useState } from 'react';
import { deriveEquipmentEffects } from '../../shared/daggerheart';
import type { CampaignCharacter, CharacterInput } from '../../shared/daggerheart/types';
import type { GmCharacterListItem } from '../../shared/types';
import { api } from '../lib/api';
import { characterSummaryLine } from '../lib/characters';
import { CharacterAvatar } from './CharacterAvatar';
import { CharacterEditorDialog } from './CharacterEditorDialog';
import {
  DamageThresholds,
  EquipmentStats,
  ProficiencyTracker,
} from './EquipmentStats';
import { StatModifierIcons } from './ModifierIcon';

interface CharacterSectionProps {
  campaignId: string | null;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong.';
}

export function CharacterSection({ campaignId }: CharacterSectionProps) {
  const [characters, setCharacters] = useState<GmCharacterListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dialog, setDialog] = useState<{ character: CampaignCharacter | null } | null>(
    null,
  );
  const [loadingCharacterId, setLoadingCharacterId] = useState<string | null>(
    null,
  );
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadCharacters = useCallback(async (): Promise<void> => {
    if (!campaignId) {
      setCharacters([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await api<{ characters: GmCharacterListItem[] }>(
        `/api/campaigns/${campaignId}/characters`,
      );
      setCharacters(
        [...response.characters].sort((left, right) =>
          left.name.localeCompare(right.name),
        ),
      );
    } catch (loadError) {
      setError(errorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, [campaignId]);

  useEffect(() => {
    void loadCharacters();
  }, [loadCharacters]);

  useEffect(() => {
    const handleFocus = () => void loadCharacters();
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [loadCharacters]);

  function openCreate(): void {
    if (!campaignId) return;
    setError(null);
    setDialog({ character: null });
  }

  async function openEdit(item: GmCharacterListItem): Promise<void> {
    if (!campaignId) return;

    setLoadingCharacterId(item.id);
    setError(null);
    try {
      const response = await api<{ character: CampaignCharacter }>(
        `/api/campaigns/${campaignId}/characters/${item.id}`,
      );
      setDialog({ character: response.character });
    } catch (loadError) {
      setError(errorMessage(loadError));
    } finally {
      setLoadingCharacterId(null);
    }
  }

  async function saveCharacter(
    input: CharacterInput,
    selectable: boolean,
  ): Promise<void> {
    if (!campaignId) {
      throw new Error('Save the campaign before adding characters.');
    }

    const body = JSON.stringify({ ...input, selectable });
    if (dialog?.character) {
      await api(`/api/campaigns/${campaignId}/characters/${dialog.character.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body,
      });
    } else {
      await api(`/api/campaigns/${campaignId}/characters`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
      });
    }

    await loadCharacters();
  }

  async function deleteCharacter(item: GmCharacterListItem): Promise<void> {
    if (!campaignId) return;

    const assigned = item.assignedTo;
    const message = assigned
      ? `Delete ${item.name}? This character is selected by ${assigned.participantName} in the live session. Their token will return to the player's initials and they will need to select another character.`
      : `Delete ${item.name}? This cannot be undone.`;
    if (!window.confirm(message)) return;

    setDeletingId(item.id);
    setError(null);
    try {
      await api(`/api/campaigns/${campaignId}/characters/${item.id}`, {
        method: 'DELETE',
      });
      await loadCharacters();
    } catch (deleteError) {
      setError(errorMessage(deleteError));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="card character-section" aria-labelledby="character-section-title">
      <div className="character-section-head">
        <div>
          <span className="eyebrow">Characters</span>
          <h2 id="character-section-title">Playable characters</h2>
          <p className="muted small">
            Character changes save immediately and independently of the campaign.
          </p>
        </div>
        <button
          className="button primary"
          type="button"
          onClick={openCreate}
          disabled={!campaignId}
        >
          Add character
        </button>
      </div>

      {!campaignId ? (
        <p className="notice">
          Save the campaign before adding characters.
        </p>
      ) : null}

      {error ? (
        <div className="notice error" role="alert">
          <span>{error}</span>
          <button
            className="button ghost small"
            type="button"
            onClick={() => void loadCharacters()}
          >
            Retry
          </button>
        </div>
      ) : null}

      {campaignId && loading ? (
        <p className="muted small">Loading characters...</p>
      ) : null}

      {campaignId && !loading && characters.length === 0 ? (
        <p className="character-empty">
          No characters yet. Add one for your players, or let them create their
          own during the session.
        </p>
      ) : null}

      {characters.length > 0 ? (
        <div className="character-list">
          {characters.map((item) => {
            const busy =
              loadingCharacterId === item.id || deletingId === item.id;
            const equipmentEffects = deriveEquipmentEffects(item.equippedItems);
            return (
              <article className="character-row" key={item.id}>
                <CharacterAvatar name={item.name} imageUrl={item.imageUrl} />
                <div className="character-row-main">
                  <div className="character-row-title">
                    <strong>{item.name}</strong>
                    <span className={`badge source-${item.source}`}>
                      {item.source === 'gm' ? 'GM' : 'Player'}
                    </span>
                    <span
                      className={
                        item.selectable
                          ? 'badge selectable-badge'
                          : 'badge selectable-badge off'
                      }
                    >
                      {item.selectable ? 'Selectable' : 'Not selectable'}
                    </span>
                    <span className="badge">Level {item.level}</span>
                    {item.pendingLevelUps.length > 0 ? (
                      <span className="badge level-up-badge">
                        Level up needed
                      </span>
                    ) : null}
                  </div>
                  <p className="character-row-meta">
                    {characterSummaryLine(item)}
                  </p>
                  <div className="character-row-stats">
                    <span>
                      Evasion {item.evasion}{' '}
                      <StatModifierIcons
                        effects={equipmentEffects}
                        stats={['evasion']}
                        size={10}
                      />
                    </span>
                    <DamageThresholds
                      major={item.damageThresholds.major}
                      severe={item.damageThresholds.severe}
                      level={item.level}
                      compact
                      modifiers={
                        <StatModifierIcons
                          effects={equipmentEffects}
                          stats={['majorThreshold', 'severeThreshold']}
                          size={10}
                        />
                      }
                    />
                  </div>
                  <ProficiencyTracker
                    proficiency={item.proficiency}
                    compact
                  />
                  <EquipmentStats
                    equippedItems={item.equippedItems}
                    proficiency={item.proficiency}
                    compact
                  />
                  {item.assignedTo ? (
                    <p className="character-row-assignment">
                      Selected by {item.assignedTo.participantName} in the live
                      session
                    </p>
                  ) : null}
                </div>
                <div className="character-row-actions">
                  <button
                    className="button small"
                    type="button"
                    onClick={() => void openEdit(item)}
                    disabled={busy}
                  >
                    {loadingCharacterId === item.id ? 'Loading...' : 'Edit'}
                  </button>
                  <button
                    className="button danger small"
                    type="button"
                    onClick={() => void deleteCharacter(item)}
                    disabled={busy}
                  >
                    {deletingId === item.id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : null}

      {dialog ? (
        <CharacterEditorDialog
          key={dialog.character?.id ?? 'new'}
          character={dialog.character}
          onSubmit={saveCharacter}
          onClose={() => setDialog(null)}
          onSaved={() => setDialog(null)}
        />
      ) : null}
    </section>
  );
}
