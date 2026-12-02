import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Cards,
  Image as ImageIcon,
  Notebook,
  Triangle,
  User,
  WarningCircle,
  type Icon as PhosphorIcon,
} from '@phosphor-icons/react';
import type { PublicRoom, Role, TokenInfo } from '../../shared/types';
import { gmTokenShape } from '../../shared/shapes';
import { characterSummaryLine } from '../lib/characters';
import { participantApi } from '../lib/participantApi';
import { useRoomCharacter } from '../lib/roomCharacter';
import {
  COMPACT_RAIL_WIDTH,
  DESKTOP_RAIL_WIDTH,
  DRAWER_EDGE_GUTTER,
  DRAWER_HANDLE_SIZE,
  SIDE_DRAWER_DEFAULT_WIDTH,
  SIDE_DRAWER_MAX_WIDTH,
  SIDE_DRAWER_MIN_WIDTH,
  STATS_DRAWER_DEFAULT_WIDTH,
  STATS_DRAWER_MAX_WIDTH,
  STATS_DRAWER_MIN_WIDTH,
  useCompactLayout,
  useDrawerWidth,
  useViewportWidth,
} from '../lib/useDrawerWidth';
import { getParticipantToken } from '../lib/storage';
import { GM_TOKEN_COLORS, tokenInitials, tokenShapeForToken } from '../lib/tokens';
import { CharacterAvatar } from './CharacterAvatar';
import { CharacterDomainCards } from './CharacterDomainCards';
import { CharacterImageField } from './CharacterImageField';
import { CharacterSheet } from './CharacterSheet';
import { CharacterTokenFace } from './CharacterTokenFace';
import { DrawerResizeHandle } from './DrawerResizeHandle';
import { SessionNavButton } from './SessionNavButton';
import { TokenGlyph } from './ShapeIcon';

interface SessionNavItem {
  id: string;
  label: string;
  icon: PhosphorIcon;
}

interface SessionDrawersProps {
  role: Role;
  room: PublicRoom;
  selfId: string | null;
  placingTokenId: string | null;
  sceneBusy: boolean;
  charactersVersion: number;
  onStartPlacement: (tokenId: string) => void;
  onCreateToken: (kind: 'enemy' | 'npc', name: string) => void;
  onRenameToken: (tokenId: string, name: string) => void;
  onDeleteToken: (tokenId: string) => void;
  onToggleHidden: (tokenId: string, hidden: boolean) => void;
  onPingToken?: (token: TokenInfo) => void;
  onSelectScene: (index: number) => void;
}

const GM_LEFT_TABS: SessionNavItem[] = [
  { id: 'scene', label: 'Scenes', icon: ImageIcon },
  { id: 'token', label: 'Token', icon: Triangle },
  { id: 'requests', label: 'Requests', icon: WarningCircle },
];

const PLAYER_LEFT_TABS: SessionNavItem[] = [
  { id: 'scene', label: 'Scene', icon: ImageIcon },
  { id: 'character', label: 'Character', icon: User },
  { id: 'domainCards', label: 'Domain cards', icon: Cards },
];

const RIGHT_TABS: SessionNavItem[] = [
  { id: 'notes', label: 'Notes', icon: Notebook },
];

function DrawerCoin({
  token,
  room,
  large = false,
}: {
  token: TokenInfo;
  room: PublicRoom;
  large?: boolean;
}) {
  const character =
    token.kind === 'player'
      ? room.participants.find(
          (participant) => participant.id === token.ownerId,
        )?.character ?? null
      : null;

  return (
    <span
      className={large ? 'drawer-token-shape drawer-token-shape-large' : 'drawer-token-shape'}
      aria-hidden="true"
    >
      {token.kind === 'player' ? (
        <CharacterTokenFace
          shape={tokenShapeForToken(token)}
          color={token.color}
          name={character?.name ?? token.label}
          imageUrl={character?.imageUrl ?? null}
        />
      ) : (
        <TokenGlyph
          shape={tokenShapeForToken(token)}
          color={token.color}
          label={tokenInitials(token.label)}
        />
      )}
    </span>
  );
}

export function SessionDrawers({
  role,
  room,
  selfId,
  placingTokenId,
  sceneBusy,
  charactersVersion,
  onStartPlacement,
  onCreateToken,
  onRenameToken,
  onDeleteToken,
  onToggleHidden,
  onPingToken,
  onSelectScene,
}: SessionDrawersProps) {
  const leftTabs = role === 'gm' ? GM_LEFT_TABS : PLAYER_LEFT_TABS;
  const [leftId, setLeftId] = useState<string | null>(null);
  const [rightId, setRightId] = useState<string | null>(null);
  const [tokenName, setTokenName] = useState('');
  const [editingTokenId, setEditingTokenId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [statsTokenId, setStatsTokenId] = useState<string | null>(null);
  const [frontDrawer, setFrontDrawer] = useState<
    'left' | 'stats' | 'right' | null
  >(null);
  const compactLayout = useCompactLayout();
  const viewportWidth = useViewportWidth();
  const railWidth = compactLayout ? COMPACT_RAIL_WIDTH : DESKTOP_RAIL_WIDTH;
  const sideDrawerMax = compactLayout
    ? SIDE_DRAWER_MAX_WIDTH
    : Math.max(
        SIDE_DRAWER_MIN_WIDTH,
        viewportWidth -
          railWidth * 2 -
          DRAWER_HANDLE_SIZE -
          DRAWER_EDGE_GUTTER,
      );
  const leftDrawer = useDrawerWidth(
    'left',
    SIDE_DRAWER_DEFAULT_WIDTH,
    SIDE_DRAWER_MIN_WIDTH,
    sideDrawerMax,
  );
  const rightDrawer = useDrawerWidth(
    'right',
    SIDE_DRAWER_DEFAULT_WIDTH,
    SIDE_DRAWER_MIN_WIDTH,
    sideDrawerMax,
  );
  const statsDrawerMax = compactLayout
    ? STATS_DRAWER_MAX_WIDTH
    : Math.max(
        STATS_DRAWER_MIN_WIDTH,
        viewportWidth -
          railWidth * 2 -
          leftDrawer.width -
          DRAWER_HANDLE_SIZE -
          DRAWER_EDGE_GUTTER,
      );
  const statsDrawer = useDrawerWidth(
    'stats',
    STATS_DRAWER_DEFAULT_WIDTH,
    STATS_DRAWER_MIN_WIDTH,
    statsDrawerMax,
  );
  const editCommitted = useRef(false);
  const navButtons = useRef<Record<string, HTMLButtonElement | null>>({});
  const leftIdRef = useRef<string | null>(null);
  const rightIdRef = useRef<string | null>(null);
  leftIdRef.current = leftId;
  rightIdRef.current = rightId;

  // Drawer widths live on the root so the stats drawer can follow the left
  // drawer's resized edge. Layout effects apply them before the next paint.
  useLayoutEffect(() => {
    if (compactLayout) return;
    const root = document.documentElement;
    root.style.setProperty(
      '--session-drawer-left-width',
      `${leftDrawer.width}px`,
    );
    root.style.setProperty(
      '--session-drawer-right-width',
      `${rightDrawer.width}px`,
    );
    root.style.setProperty(
      '--session-stats-drawer-width',
      `${statsDrawer.width}px`,
    );
    return () => {
      root.style.removeProperty('--session-drawer-left-width');
      root.style.removeProperty('--session-drawer-right-width');
      root.style.removeProperty('--session-stats-drawer-width');
    };
  }, [
    compactLayout,
    leftDrawer.width,
    rightDrawer.width,
    statsDrawer.width,
  ]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      if (event.key === 'Escape') {
        const left = leftIdRef.current;
        const right = rightIdRef.current;
        setLeftId(null);
        setRightId(null);
        setStatsTokenId(null);
        setFrontDrawer(null);
        if (left) navButtons.current[`left:${left}`]?.focus();
        else if (right) navButtons.current[`right:${right}`]?.focus();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useLayoutEffect(() => {
    const topbar = document.querySelector<HTMLElement>('.topbar');
    if (!topbar) return;
    const bar = topbar;
    const header = document.querySelector<HTMLElement>('.session-header');
    const root = document.documentElement;

    function syncTopOffset(): void {
      const topbarHeight = Math.ceil(bar.getBoundingClientRect().height);
      root.style.setProperty('--session-top-offset', `${topbarHeight}px`);

      if (compactLayout) {
        root.style.removeProperty('--session-drawer-top');
        return;
      }

      const headerBottom = header
        ? Math.ceil(header.getBoundingClientRect().bottom)
        : topbarHeight;
      root.style.setProperty(
        '--session-drawer-top',
        `${Math.max(topbarHeight, headerBottom)}px`,
      );
    }

    syncTopOffset();
    const observer = new ResizeObserver(syncTopOffset);
    observer.observe(topbar);
    if (header) observer.observe(header);

    return () => {
      observer.disconnect();
      root.style.removeProperty('--session-top-offset');
      root.style.removeProperty('--session-drawer-top');
    };
  }, [compactLayout]);

  function toggleLeft(tabId: string): void {
    const isOpen = leftId === tabId;
    if (isOpen && frontDrawer === 'left') {
      setLeftId(null);
      setStatsTokenId(null);
      setFrontDrawer(rightId ? 'right' : null);
      return;
    }
    setLeftId(tabId);
    if (tabId !== 'token') setStatsTokenId(null);
    setFrontDrawer('left');
  }

  function toggleRight(tabId: string): void {
    const isOpen = rightId === tabId;
    if (isOpen && frontDrawer === 'right') {
      setRightId(null);
      setFrontDrawer(statsTokenId ? 'stats' : leftId ? 'left' : null);
      return;
    }
    setRightId(tabId);
    setFrontDrawer('right');
    if (compactLayout) setStatsTokenId(null);
  }

  function openStats(tokenId: string): void {
    if (compactLayout) setRightId(null);
    setStatsTokenId(tokenId);
    setFrontDrawer('stats');
  }

  function closeLeft(): void {
    const current = leftId;
    setLeftId(null);
    setStatsTokenId(null);
    if (frontDrawer === 'left' || frontDrawer === 'stats') {
      setFrontDrawer(rightId ? 'right' : null);
    }
    if (current) navButtons.current[`left:${current}`]?.focus();
  }

  function closeRight(): void {
    const current = rightId;
    setRightId(null);
    if (frontDrawer === 'right') {
      setFrontDrawer(statsTokenId ? 'stats' : leftId ? 'left' : null);
    }
    if (current) navButtons.current[`right:${current}`]?.focus();
  }

  function closeStats(): void {
    setStatsTokenId(null);
    if (frontDrawer === 'stats') {
      setFrontDrawer(leftId ? 'left' : rightId ? 'right' : null);
    }
  }

  function beginRename(token: TokenInfo): void {
    editCommitted.current = false;
    setEditingTokenId(token.id);
    setDraftName(token.label);
  }

  function commitRename(token: TokenInfo): void {
    if (editCommitted.current) return;
    editCommitted.current = true;
    const name = draftName.trim();
    setEditingTokenId(null);
    setDraftName('');
    if (name && name !== token.label) onRenameToken(token.id, name);
  }

  function cancelRename(): void {
    editCommitted.current = true;
    setEditingTokenId(null);
    setDraftName('');
  }

  const leftLabel = leftTabs.find((tab) => tab.id === leftId)?.label ?? '';
  const rightLabel =
    RIGHT_TABS.find((tab) => tab.id === rightId)?.label ?? 'Notes';
  const hasGrid = Boolean(room.scene.grid);
  const movementLocked = role === 'player' && room.spotlight === 'gm';

  const gmTokens = room.tokens.filter((token) => token.kind !== 'player');
  const playerTokens = room.tokens.filter((token) => token.kind === 'player');
  const placedVisibleTokens = room.tokens.filter(
    (token) => !token.hidden && token.cell,
  );
  const statsToken = statsTokenId
    ? room.tokens.find((token) => token.id === statsTokenId) ?? null
    : null;
  const statsIsFront =
    Boolean(statsToken) &&
    (frontDrawer === 'stats' || frontDrawer === 'left');
  const self =
    room.participants.find((participant) => participant.id === selfId) ?? null;
  const selfCharacter = self?.character ?? null;
  const selfToken =
    room.tokens.find(
      (token) => token.kind === 'player' && token.ownerId === selfId,
    ) ?? null;

  const selfSheet = useRoomCharacter(
    room.id,
    selfCharacter?.id ?? null,
    role,
    charactersVersion,
    leftId === 'character' || leftId === 'domainCards',
  );

  const statsParticipant =
    statsToken && statsToken.kind === 'player'
      ? room.participants.find(
          (participant) => participant.id === statsToken.ownerId,
        ) ?? null
      : null;
  const statsSheet = useRoomCharacter(
    room.id,
    statsParticipant?.character?.id ?? null,
    role,
    charactersVersion,
    role === 'gm' && Boolean(statsToken),
  );

  const participantToken =
    role === 'player' ? getParticipantToken(room.id) : null;

  async function saveCharacterImage(
    characterId: string,
    imageUrl: string | null,
  ): Promise<void> {
    if (!participantToken) {
      throw new Error('Join the session before changing the image.');
    }
    await participantApi(
      participantToken,
      `/api/rooms/${room.id}/characters/${characterId}/image`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl }),
      },
    );
  }

  return (
    <>
      <nav className="session-nav session-nav-left" aria-label="Session tools">
        {leftTabs.map((tab) => (
          <SessionNavButton
            key={tab.id}
            label={tab.label}
            icon={tab.icon}
            active={leftId === tab.id}
            side="left"
            controlsId="session-drawer-left"
            buttonRef={(node) => {
              navButtons.current[`left:${tab.id}`] = node;
            }}
            onClick={() => toggleLeft(tab.id)}
          />
        ))}
      </nav>

      <nav className="session-nav session-nav-right" aria-label="Session notes">
        {RIGHT_TABS.map((tab) => (
          <SessionNavButton
            key={tab.id}
            label={tab.label}
            icon={tab.icon}
            active={rightId === tab.id}
            side="right"
            controlsId="session-drawer-right"
            buttonRef={(node) => {
              navButtons.current[`right:${tab.id}`] = node;
            }}
            onClick={() => toggleRight(tab.id)}
          />
        ))}
      </nav>

      {leftId ? (
        <aside
          id="session-drawer-left"
          className={[
            'session-drawer',
            'session-drawer-left',
            frontDrawer === 'left' ? 'is-front' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-label={leftLabel}
          onPointerDown={() => setFrontDrawer('left')}
          onFocusCapture={() => setFrontDrawer('left')}
        >
          {!compactLayout && !statsToken ? (
            <DrawerResizeHandle
              label="Resize left drawer"
              edge="right"
              width={leftDrawer.width}
              minWidth={SIDE_DRAWER_MIN_WIDTH}
              maxWidth={sideDrawerMax}
              onBeginResize={leftDrawer.beginResize}
              onNudge={leftDrawer.nudge}
              onReset={leftDrawer.reset}
            />
          ) : null}
          <div className="drawer-head">
            <strong className="drawer-title">{leftLabel}</strong>
            <button
              className="icon-button"
              type="button"
              onClick={closeLeft}
              aria-label="Close drawer"
            >
              ×
            </button>
          </div>

          <div className="drawer-body">
            {leftId === 'scene' && role === 'gm' ? (
              <div className="drawer-section">
                <p className="muted small">Switch the live scene for everyone.</p>
                <div className="drawer-scene-list">
                  {room.sceneList.map((scene, index) => (
                    <button
                      key={`${scene.title}-${index}`}
                      className={
                        index === room.activeSceneIndex
                          ? 'drawer-scene active'
                          : 'drawer-scene'
                      }
                      type="button"
                      disabled={sceneBusy}
                      onClick={() => onSelectScene(index)}
                    >
                      <span className="drawer-scene-index">{index + 1}</span>
                      <span className="drawer-scene-copy">
                        <strong>{scene.title}</strong>
                        <small>{scene.hasGrid ? 'Grid ready' : 'No grid'}</small>
                      </span>
                      {index === room.activeSceneIndex ? (
                        <span className="drawer-scene-active">Live</span>
                      ) : null}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {leftId === 'scene' && role === 'player' ? (
              <div className="drawer-section">
                <p className="muted small">
                  Click a placed token to ping it on your scene.
                </p>

                {placedVisibleTokens.length === 0 ? (
                  <p className="muted small">
                    No placed visible tokens on this scene.
                  </p>
                ) : (
                  <div className="player-token-list">
                    {placedVisibleTokens.map((token) => (
                      <button
                        key={token.id}
                        className="player-token-row"
                        type="button"
                        aria-label={`Ping ${token.label}`}
                        title={`Ping ${token.label}`}
                        onClick={() => onPingToken?.(token)}
                      >
                        <DrawerCoin token={token} room={room} />
                        <span>{token.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : null}

            {leftId === 'token' && role === 'gm' ? (
              <div className="drawer-section">
                <p className="muted small">
                  Add a red enemy or green NPC token. Each click creates an unplaced copy
                  under Active Tokens.
                </p>

                {!hasGrid ? (
                  <div className="notice warning">
                    This scene has no grid. Add one in the campaign builder before
                    launching the session.
                  </div>
                ) : null}

                <label className="field token-name-field">
                  <span>Token name</span>
                  <input
                    value={tokenName}
                    onChange={(event) => setTokenName(event.target.value.slice(0, 24))}
                    maxLength={24}
                    placeholder="Optional — defaults to Enemy 1 / NPC 1"
                  />
                  <small className="muted">Initials appear on the token.</small>
                </label>

                <div className="token-sources">
                  <button
                    className="token-source"
                    type="button"
                    disabled={!hasGrid}
                    onClick={() => {
                      onCreateToken('enemy', tokenName);
                      setTokenName('');
                    }}
                  >
                    <span
                      className="drawer-token-shape drawer-token-shape-large"
                      aria-hidden="true"
                    >
                      <TokenGlyph
                        shape={gmTokenShape('enemy')}
                        color={GM_TOKEN_COLORS.enemy}
                      />
                    </span>
                    <span className="token-source-copy">
                      <strong>Enemy</strong>
                      <small>Red token</small>
                    </span>
                    <span className="token-source-action">Add</span>
                  </button>

                  <button
                    className="token-source"
                    type="button"
                    disabled={!hasGrid}
                    onClick={() => {
                      onCreateToken('npc', tokenName);
                      setTokenName('');
                    }}
                  >
                    <span
                      className="drawer-token-shape drawer-token-shape-large"
                      aria-hidden="true"
                    >
                      <TokenGlyph
                        shape={gmTokenShape('npc')}
                        color={GM_TOKEN_COLORS.npc}
                      />
                    </span>
                    <span className="token-source-copy">
                      <strong>NPC</strong>
                      <small>Green token</small>
                    </span>
                    <span className="token-source-action">Add</span>
                  </button>
                </div>

                <div className="drawer-subhead">
                  <span className="header-label">Active Tokens</span>
                  <span className="muted small">{gmTokens.length}</span>
                </div>

                {gmTokens.length === 0 ? (
                  <p className="muted small">
                    No tokens yet. Add an enemy or NPC above.
                  </p>
                ) : (
                  <div className="drawer-token-list">
                    {gmTokens.map((token) => (
                      <div
                        key={token.id}
                        className={
                          token.hidden
                            ? 'active-token-row is-hidden'
                            : 'active-token-row'
                        }
                      >
                        <button
                          className={[
                            'active-token-icon',
                            token.cell ? 'is-on-scene' : '',
                            token.hidden ? 'is-hidden' : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                          type="button"
                          disabled={!hasGrid}
                          title={token.cell ? 'Move token' : 'Place token'}
                          aria-label={
                            token.cell
                              ? `Move ${token.label}`
                              : `Place ${token.label}`
                          }
                          onClick={() => {
                            closeLeft();
                            onStartPlacement(token.id);
                          }}
                        >
                          <DrawerCoin token={token} room={room} />
                        </button>

                        {editingTokenId === token.id ? (
                          <input
                            className="active-token-name-input"
                            value={draftName}
                            maxLength={24}
                            autoFocus
                            onChange={(event) =>
                              setDraftName(event.target.value.slice(0, 24))
                            }
                            onBlur={() => commitRename(token)}
                            onKeyDown={(event) => {
                              if (event.key === 'Enter') {
                                event.preventDefault();
                                commitRename(token);
                              }
                              if (event.key === 'Escape') {
                                event.preventDefault();
                                cancelRename();
                              }
                            }}
                          />
                        ) : (
                          <button
                            className="active-token-name"
                            type="button"
                            title="Rename token"
                            onClick={() => beginRename(token)}
                          >
                            {token.label}
                          </button>
                        )}

                        <div className="active-token-actions">
                          <button
                            className={
                              token.hidden
                                ? 'token-action active'
                                : 'token-action'
                            }
                            type="button"
                            onClick={() =>
                              onToggleHidden(token.id, !token.hidden)
                            }
                          >
                            {token.hidden ? 'Show' : 'Hide'}
                          </button>
                          <button
                            className="token-action"
                            type="button"
                            onClick={() => openStats(token.id)}
                          >
                            Stats
                          </button>
                          <button
                            className="token-action danger"
                            type="button"
                            onClick={() => onDeleteToken(token.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {playerTokens.length > 0 ? (
                  <>
                    <div className="drawer-subhead">
                      <span className="header-label">Players</span>
                      <span className="muted small">{playerTokens.length}</span>
                    </div>
                    <div className="drawer-token-list">
                      {playerTokens.map((token) => (
                        <div key={token.id} className="active-token-row">
                          <button
                            className={
                              token.cell
                                ? 'active-token-icon is-on-scene'
                                : 'active-token-icon'
                            }
                            type="button"
                            disabled={!hasGrid}
                            title={token.cell ? 'Move token' : 'Place token'}
                            aria-label={
                              token.cell
                                ? `Move ${token.label}`
                                : `Place ${token.label}`
                            }
                            onClick={() => {
                              closeLeft();
                              onStartPlacement(token.id);
                            }}
                          >
                            <DrawerCoin token={token} room={room} />
                          </button>
                          <span className="active-token-label">{token.label}</span>
                          <div className="active-token-actions">
                            <button
                              className="token-action"
                              type="button"
                              onClick={() => openStats(token.id)}
                            >
                              Stats
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : null}
              </div>
            ) : null}

            {leftId === 'requests' && role === 'gm' ? (
              <div className="drawer-empty">
                <span className="eyebrow">Requests</span>
                <p className="muted">
                  Movement requests and approvals will appear here in a later pass.
                </p>
              </div>
            ) : null}

            {leftId === 'character' && role === 'player' ? (
              <div className="drawer-section">
                <span className="eyebrow">Character</span>
                <h3 className="drawer-character-name">
                  {selfCharacter?.name ?? self?.name ?? 'Your character'}
                </h3>

                {selfCharacter ? (
                  <div className="drawer-character-identity">
                    <CharacterAvatar
                      name={selfCharacter.name}
                      imageUrl={selfCharacter.imageUrl}
                      size="sm"
                    />
                    <p className="muted small">
                      {characterSummaryLine(selfCharacter)}
                    </p>
                  </div>
                ) : (
                  <p className="muted small">
                    No character selected yet. Pick one to play this session.
                  </p>
                )}

                <div className="drawer-character-actions">
                  <Link
                    className="button primary small"
                    to={`/session/${room.id}/characters`}
                  >
                    Select character
                  </Link>
                </div>

                {selfCharacter && role === 'player' && participantToken ? (
                  <>
                    <div className="drawer-subhead">
                      <span className="header-label">Portrait</span>
                    </div>
                    <CharacterImageField
                      roomId={room.id}
                      token={participantToken}
                      name={selfCharacter.name}
                      imageUrl={selfCharacter.imageUrl}
                      onUploaded={(url) =>
                        saveCharacterImage(selfCharacter.id, url)
                      }
                      onRemoved={() =>
                        saveCharacterImage(selfCharacter.id, null)
                      }
                    />
                  </>
                ) : null}

                <p className="muted small">{room.title}</p>

                {selfToken ? (
                  <div
                    className={[
                      'character-token',
                      selfToken.cell ? 'is-on-scene' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    <button
                      className="character-token-icon"
                      type="button"
                      disabled={!hasGrid || movementLocked}
                      title={
                        movementLocked
                          ? 'GM spotlight: movement paused'
                          : selfToken.cell
                            ? 'Move token'
                            : 'Place token'
                      }
                      aria-label={
                        movementLocked
                          ? `${selfToken.label}: movement paused`
                          : selfToken.cell
                            ? `Move ${selfToken.label}`
                            : `Place ${selfToken.label}`
                      }
                      onClick={() => {
                        closeLeft();
                        onStartPlacement(selfToken.id);
                      }}
                    >
                      <DrawerCoin token={selfToken} room={room} large />
                    </button>
                    <span className="character-token-copy">
                      <strong>{selfToken.label}</strong>
                      <small>
                        {movementLocked
                          ? 'The GM has the spotlight. Movement is paused.'
                          : selfToken.cell
                            ? 'Click the token icon to move your token'
                            : 'Click the token icon to place your token'}
                      </small>
                    </span>
                  </div>
                ) : (
                  <p className="muted small">Your token will appear here shortly.</p>
                )}

                {!hasGrid ? (
                  <div className="notice warning">
                    This scene has no grid, so tokens cannot be placed here.
                  </div>
                ) : movementLocked ? (
                  <p className="muted small">
                    The GM has the spotlight. Your token movement is paused.
                  </p>
                ) : (
                  <p className="muted small">
                    While placing, use Backspace or Delete to return your token to the
                    drawer.
                  </p>
                )}

                <div className="drawer-subhead">
                  <span className="header-label">Sheet</span>
                </div>
                {selfCharacter ? (
                  <>
                    {selfSheet.loading && !selfSheet.character ? (
                      <p className="muted small">Loading character sheet…</p>
                    ) : null}
                    {selfSheet.error ? (
                      <p className="notice error">{selfSheet.error}</p>
                    ) : null}
                    {selfSheet.character ? (
                      <CharacterSheet
                        character={selfSheet.character}
                        onOpenDomainCards={() => setLeftId('domainCards')}
                      />
                    ) : null}
                  </>
                ) : (
                  <p className="muted small">
                    Select a character to see their sheet.
                  </p>
                )}
              </div>
            ) : null}

            {leftId === 'domainCards' && role === 'player' ? (
              <div className="drawer-section">
                <span className="eyebrow">Domain cards</span>
                {selfCharacter ? (
                  <>
                    {selfSheet.loading && !selfSheet.character ? (
                      <p className="muted small">Loading domain cards…</p>
                    ) : null}
                    {selfSheet.error ? (
                      <p className="notice error">{selfSheet.error}</p>
                    ) : null}
                    {selfSheet.character ? (
                      <CharacterDomainCards character={selfSheet.character} />
                    ) : null}
                  </>
                ) : (
                  <p className="muted small">
                    Select a character to see their domain cards.
                  </p>
                )}
              </div>
            ) : null}
          </div>
        </aside>
      ) : null}

      {leftId === 'token' && role === 'gm' && statsToken ? (
        <aside
          className={[
            'session-stats-drawer',
            statsIsFront ? 'is-front' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-label="Token stats"
          onPointerDown={() => setFrontDrawer('stats')}
          onFocusCapture={() => setFrontDrawer('stats')}
        >
          {!compactLayout ? (
            <>
              <DrawerResizeHandle
                label="Resize token drawer"
                edge="left"
                direction={1}
                inside
                width={leftDrawer.width}
                minWidth={SIDE_DRAWER_MIN_WIDTH}
                maxWidth={sideDrawerMax}
                onBeginResize={leftDrawer.beginResize}
                onNudge={leftDrawer.nudge}
                onReset={leftDrawer.reset}
              />
              <DrawerResizeHandle
                label="Resize token stats drawer"
                edge="right"
                width={statsDrawer.width}
                minWidth={STATS_DRAWER_MIN_WIDTH}
                maxWidth={statsDrawerMax}
                onBeginResize={statsDrawer.beginResize}
                onNudge={statsDrawer.nudge}
                onReset={statsDrawer.reset}
              />
            </>
          ) : null}
          <div className="drawer-head">
            <strong className="drawer-title">Stats</strong>
            <button
              className="icon-button"
              type="button"
              onClick={closeStats}
              aria-label="Close stats"
            >
              ×
            </button>
          </div>
          <div className="drawer-body">
            <div className="drawer-section stats-detail">
              <span className="stats-token-icon">
                <DrawerCoin token={statsToken} room={room} large />
              </span>
              <span className="eyebrow">
                {statsToken.kind === 'player'
                  ? 'Player character'
                  : statsToken.kind === 'enemy'
                    ? 'Enemy'
                    : 'NPC'}
              </span>
              <h3 className="drawer-character-name">{statsToken.label}</h3>
              {statsToken.kind === 'player' ? (
                <>
                  {statsSheet.loading && !statsSheet.character ? (
                    <p className="muted small">Loading character sheet…</p>
                  ) : null}
                  {statsSheet.error ? (
                    <p className="notice error">{statsSheet.error}</p>
                  ) : null}
                  {statsSheet.character ? (
                    <CharacterSheet character={statsSheet.character} />
                  ) : statsSheet.loading ? null : (
                    <p className="muted small">No character selected.</p>
                  )}
                </>
              ) : (
                <p className="muted small">
                  Enemy and NPC tokens do not have character sheets.
                </p>
              )}
            </div>
          </div>
        </aside>
      ) : null}

      {rightId ? (
        <aside
          id="session-drawer-right"
          className={[
            'session-drawer',
            'session-drawer-right',
            frontDrawer === 'right' ? 'is-front' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-label={rightLabel}
          onPointerDown={() => setFrontDrawer('right')}
          onFocusCapture={() => setFrontDrawer('right')}
        >
          {!compactLayout ? (
            <DrawerResizeHandle
              label="Resize notes drawer"
              edge="left"
              width={rightDrawer.width}
              minWidth={SIDE_DRAWER_MIN_WIDTH}
              maxWidth={sideDrawerMax}
              onBeginResize={rightDrawer.beginResize}
              onNudge={rightDrawer.nudge}
              onReset={rightDrawer.reset}
            />
          ) : null}
          <div className="drawer-head">
            <strong className="drawer-title">{rightLabel}</strong>
            <button
              className="icon-button"
              type="button"
              onClick={closeRight}
              aria-label="Close drawer"
            >
              ×
            </button>
          </div>
          <div className="drawer-body">
            <div className="drawer-empty">
              <span className="eyebrow">Notes</span>
              <p className="muted">
                Session notes will live here in a later pass. Voice and chat stay in
                Discord.
              </p>
            </div>
          </div>
        </aside>
      ) : null}
    </>
  );
}
