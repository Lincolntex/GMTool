import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { Link } from 'react-router-dom';
import {
  ArrowSquareIn,
  ArrowSquareOut,
  Backpack,
  Cards,
  Image as ImageIcon,
  Notebook,
  Triangle,
  User,
  Users,
  WarningCircle,
  type Icon as PhosphorIcon,
} from '@phosphor-icons/react';
import type { PublicRoom, Role, TokenInfo } from '../../shared/types';
import type { DaggerheartAdversary } from '../../shared/adversaries/types';
import type { DomainCardChoiceInput } from '../../shared/daggerheart';
import type { CharacterVitalKey } from '../../shared/daggerheart/types';
import { gmTokenShape } from '../../shared/shapes';
import { useMainPopoutBridge } from '../hooks/useDrawerPopoutBridge';
import { api } from '../lib/api';
import { characterSummaryLine } from '../lib/characters';
import {
  buildPopoutUrl,
  openPopoutWindow,
  popoutWindowName,
  type DrawerDockContext,
  type PopoutDrawer,
} from '../lib/drawerPopout';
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
import { AdversaryPicker } from './AdversaryPicker';
import { AdversarySheet } from './AdversarySheet';
import { CharacterAvatar } from './CharacterAvatar';
import { CharacterDomainCards } from './CharacterDomainCards';
import { CharacterImageField } from './CharacterImageField';
import { CharacterSheet } from './CharacterSheet';
import { CharacterTokenFace } from './CharacterTokenFace';
import { DrawerResizeHandle } from './DrawerResizeHandle';
import { GmPartyDrawer } from './GmPartyDrawer';
import { InventoryDrawer } from './InventoryDrawer';
import { SessionNavButton } from './SessionNavButton';
import { SessionNotes } from './SessionNotes';
import { TokenGlyph } from './ShapeIcon';

interface SessionNavItem {
  id: string;
  label: string;
  icon: PhosphorIcon;
  shortcut: string;
}

export interface SessionDrawersPopout {
  drawer: PopoutDrawer;
  leftTab?: string;
  statsTokenId?: string | null;
  onDockBack: (context: DrawerDockContext) => void;
  onClose: () => void;
  onOpenStats?: (tokenId: string) => void;
}

interface SessionDrawersProps {
  role: Role;
  room: PublicRoom;
  socket?: Socket | null;
  selfId: string | null;
  placingTokenId: string | null;
  sceneBusy: boolean;
  charactersVersion: number;
  inventoryVersion: number;
  connected?: boolean;
  onStartPlacement: (tokenId: string) => void;
  onCreateToken: (
    kind: 'enemy' | 'npc',
    name: string,
    adversaryId?: string | null,
  ) => void;
  onRenameToken: (tokenId: string, name: string) => void;
  onDeleteToken: (tokenId: string) => void;
  onToggleHidden: (tokenId: string, hidden: boolean) => void;
  onAssignAdversary?: (
    tokenId: string,
    adversaryId: string | null,
  ) => Promise<void>;
  onUpdateAdversaryVital?: (
    tokenId: string,
    stat: 'hp' | 'stress',
    current: number,
  ) => Promise<void>;
  onPingToken?: (token: TokenInfo) => void;
  onSelectScene: (index: number) => void;
  popout?: SessionDrawersPopout;
}

const GM_LEFT_TABS: SessionNavItem[] = [
  { id: 'scene', label: 'Scenes', icon: ImageIcon, shortcut: 'S' },
  { id: 'token', label: 'Token', icon: Triangle, shortcut: 'T' },
  { id: 'party', label: 'Party', icon: Users, shortcut: 'P' },
  { id: 'requests', label: 'Requests', icon: WarningCircle, shortcut: 'R' },
];

const PLAYER_LEFT_TABS: SessionNavItem[] = [
  { id: 'scene', label: 'Scene', icon: ImageIcon, shortcut: 'S' },
  { id: 'character', label: 'Character', icon: User, shortcut: 'C' },
  { id: 'domainCards', label: 'Domain cards', icon: Cards, shortcut: 'D' },
];

const RIGHT_TABS: SessionNavItem[] = [
  { id: 'notes', label: 'Notes', icon: Notebook, shortcut: 'N' },
  { id: 'inventory', label: 'Inventory', icon: Backpack, shortcut: 'I' },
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
  socket,
  selfId,
  placingTokenId,
  sceneBusy,
  charactersVersion,
  inventoryVersion,
  connected = true,
  onStartPlacement,
  onCreateToken,
  onRenameToken,
  onDeleteToken,
  onToggleHidden,
  onAssignAdversary,
  onUpdateAdversaryVital,
  onPingToken,
  onSelectScene,
  popout,
}: SessionDrawersProps) {
  const leftTabs = role === 'gm' ? GM_LEFT_TABS : PLAYER_LEFT_TABS;
  const popoutLeftTab =
    popout?.drawer === 'left'
      ? leftTabs.some((tab) => tab.id === popout.leftTab)
        ? popout.leftTab ?? null
        : leftTabs[0]?.id ?? null
      : popout?.drawer === 'stats' && role === 'gm'
        ? 'token'
        : null;
  const [leftId, setLeftId] = useState<string | null>(popoutLeftTab);
  const [rightId, setRightId] = useState<string | null>(
    popout?.drawer === 'notes' || popout?.drawer === 'inventory'
      ? popout.drawer
      : null,
  );
  const [tokenName, setTokenName] = useState('');
  const [selectedAdversary, setSelectedAdversary] =
    useState<DaggerheartAdversary | null>(null);
  const [editingTokenId, setEditingTokenId] = useState<string | null>(null);
  const [statsAdversaryError, setStatsAdversaryError] = useState<string | null>(
    null,
  );
  const [draftName, setDraftName] = useState('');
  const [statsTokenId, setStatsTokenId] = useState<string | null>(
    popout?.drawer === 'stats' ? popout.statsTokenId ?? null : null,
  );
  const [popoutError, setPopoutError] = useState<string | null>(null);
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

  const mainId = useMainPopoutBridge({
    enabled: !popout,
    roomId: room.id,
    room,
    selfId,
    charactersVersion,
    inventoryVersion,
    connected,
    handlers: {
      onCreateToken,
      onRenameToken,
      onDeleteToken,
      onToggleHidden,
      onSelectScene,
      onStartPlacement,
      onAssignAdversary: (tokenId, adversaryId) => {
        void onAssignAdversary?.(tokenId, adversaryId);
      },
      onUpdateAdversaryVital: (tokenId, stat, current) => {
        void onUpdateAdversaryVital?.(tokenId, stat, current);
      },
      onPingToken,
      getToken: (tokenId) =>
        room.tokens.find((token) => token.id === tokenId) ?? null,
      onDock: dockDrawer,
      onPopoutOpened: handlePopoutOpened,
    },
  });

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
        if (popout) {
          popout.onClose();
          return;
        }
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

  useEffect(() => {
    setStatsAdversaryError(null);
  }, [statsTokenId]);

  useLayoutEffect(() => {
    const topbar = document.querySelector<HTMLElement>('.topbar');
    if (!topbar) return;
    const bar = topbar;
    const root = document.documentElement;

    function syncTopOffset(): void {
      const topbarHeight = Math.ceil(bar.getBoundingClientRect().height);
      root.style.setProperty('--session-top-offset', `${topbarHeight}px`);
    }

    syncTopOffset();
    const observer = new ResizeObserver(syncTopOffset);
    observer.observe(bar);

    return () => {
      observer.disconnect();
      root.style.removeProperty('--session-top-offset');
    };
  }, []);

  function dockDrawer(
    drawer: PopoutDrawer,
    context: DrawerDockContext,
  ): void {
    if (drawer === 'left') {
      setStatsTokenId(null);
      setLeftId(
        context.tab ??
          (role === 'gm' ? GM_LEFT_TABS[0].id : PLAYER_LEFT_TABS[0].id),
      );
      setFrontDrawer('left');
      return;
    }
    if (drawer === 'notes' || drawer === 'inventory') {
      setRightId(drawer);
      setFrontDrawer('right');
      return;
    }
    setLeftId('token');
    setStatsTokenId(context.tokenId ?? null);
    setFrontDrawer('stats');
  }

  function handlePopoutOpened(
    drawer: PopoutDrawer,
    tokenId?: string,
  ): void {
    if (drawer === 'left') {
      setLeftId(null);
      setStatsTokenId(null);
      return;
    }
    if (drawer === 'notes' || drawer === 'inventory') {
      setRightId(null);
      return;
    }
    if (tokenId) {
      setStatsTokenId((current) => (current === tokenId ? null : current));
    }
  }

  function openDrawerPopout(
    drawer: PopoutDrawer,
    context: DrawerDockContext,
  ): void {
    if (popout) return;
    const url = buildPopoutUrl({
      roomId: room.id,
      role,
      mainId,
      drawer,
      tab: context.tab,
      tokenId: context.tokenId,
    });
    const opened = openPopoutWindow(
      url,
      popoutWindowName(room.id, mainId, drawer),
    );
    if (!opened) {
      setPopoutError(
        'The pop-out window was blocked. Allow pop-ups for this site and try again.',
      );
      return;
    }

    setPopoutError(null);
    if (drawer === 'left') {
      setLeftId(null);
      setStatsTokenId(null);
    } else if (drawer === 'notes' || drawer === 'inventory') {
      setRightId(null);
    } else {
      setStatsTokenId(null);
    }
  }

  function startPlacement(tokenId: string): void {
    if (!popout) closeLeft();
    onStartPlacement(tokenId);
  }

  function dockPopout(): void {
    popout?.onDockBack({
      tab: leftId ?? undefined,
      tokenId: statsTokenId ?? undefined,
    });
  }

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

  // Hotkeys mirror the toolbar: a role-specific letter toggles its drawer and
  // brings it to the front. The ref keeps the listener stable while still
  // calling the current toggle closures.
  const shortcutActionsRef = useRef<Record<string, () => void>>({});
  shortcutActionsRef.current = {};
  for (const tab of leftTabs) {
    shortcutActionsRef.current[tab.shortcut.toLowerCase()] = () =>
      toggleLeft(tab.id);
  }
  for (const tab of RIGHT_TABS) {
    shortcutActionsRef.current[tab.shortcut.toLowerCase()] = () =>
      toggleRight(tab.id);
  }

  useEffect(() => {
    if (popout) return;

    function isEditableTarget(target: EventTarget | null): boolean {
      if (!(target instanceof HTMLElement)) return false;
      return (
        target.isContentEditable ||
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT'
      );
    }

    function handleShortcut(event: KeyboardEvent): void {
      if (
        event.defaultPrevented ||
        event.repeat ||
        event.isComposing ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey
      ) {
        return;
      }
      if (isEditableTarget(event.target)) return;
      if (document.querySelector('[aria-modal="true"], dialog[open]')) return;

      const action = shortcutActionsRef.current[event.key.toLowerCase()];
      if (!action) return;
      event.preventDefault();
      action();
    }

    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [popout]);

  function openStats(tokenId: string): void {
    if (popout) {
      popout.onOpenStats?.(tokenId);
      return;
    }
    if (compactLayout) setRightId(null);
    setStatsTokenId(tokenId);
    setFrontDrawer('stats');
  }

  function closeLeft(): void {
    if (popout) {
      popout.onClose();
      return;
    }
    const current = leftId;
    setLeftId(null);
    setStatsTokenId(null);
    if (frontDrawer === 'left' || frontDrawer === 'stats') {
      setFrontDrawer(rightId ? 'right' : null);
    }
    if (current) navButtons.current[`left:${current}`]?.focus();
  }

  function closeRight(): void {
    if (popout) {
      popout.onClose();
      return;
    }
    const current = rightId;
    setRightId(null);
    if (frontDrawer === 'right') {
      setFrontDrawer(statsTokenId ? 'stats' : leftId ? 'left' : null);
    }
    if (current) navButtons.current[`right:${current}`]?.focus();
  }

  function closeStats(): void {
    if (popout) {
      popout.onClose();
      return;
    }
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

  async function saveCharacterVitals(
    characterId: string,
    stat: CharacterVitalKey,
    current: number,
  ): Promise<void> {
    const path = `/api/rooms/${room.id}/characters/${characterId}/vitals`;
    const init: RequestInit = {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stat, current }),
    };
    if (role === 'player') {
      if (!participantToken) {
        throw new Error('Join the session before updating character vitals.');
      }
      await participantApi(participantToken, path, init);
      return;
    }
    await api(path, init);
  }

  async function saveDomainCardMove(
    characterId: string,
    cardId: string,
    direction: 'to-loadout' | 'to-vault',
  ): Promise<void> {
    const path = `/api/rooms/${room.id}/characters/${characterId}/domain-cards`;
    const init: RequestInit = {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cardId, direction }),
    };
    if (role === 'player') {
      if (!participantToken) {
        throw new Error('Join the session before moving domain cards.');
      }
      await participantApi(participantToken, path, init);
      return;
    }
    await api(path, init);
  }

  async function saveDomainCardChoice(
    characterId: string,
    payload: DomainCardChoiceInput,
  ): Promise<void> {
    const path = `/api/rooms/${room.id}/characters/${characterId}/domain-card-choices`;
    const init: RequestInit = {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    };
    if (role === 'player') {
      if (!participantToken) {
        throw new Error('Join the session before changing domain card choices.');
      }
      await participantApi(participantToken, path, init);
      return;
    }
    await api(path, init);
  }

  return (
    <>
      {!popout ? (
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
                shortcut={tab.shortcut}
                buttonRef={(node) => {
                  navButtons.current[`left:${tab.id}`] = node;
                }}
                onClick={() => toggleLeft(tab.id)}
              />
            ))}
          </nav>

          <nav className="session-nav session-nav-right" aria-label="Session notes and inventory">
            {RIGHT_TABS.map((tab) => (
              <SessionNavButton
                key={tab.id}
                label={tab.label}
                icon={tab.icon}
                active={rightId === tab.id}
                side="right"
                controlsId="session-drawer-right"
                shortcut={tab.shortcut}
                buttonRef={(node) => {
                  navButtons.current[`right:${tab.id}`] = node;
                }}
                onClick={() => toggleRight(tab.id)}
              />
            ))}
          </nav>
        </>
      ) : null}

      {leftId && (!popout || popout.drawer === 'left') ? (
        <aside
          id="session-drawer-left"
          className={[
            'session-drawer',
            'session-drawer-left',
            popout ? 'is-popout' : '',
            frontDrawer === 'left' ? 'is-front' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-label={leftLabel}
          onPointerDown={() => setFrontDrawer('left')}
          onFocusCapture={() => setFrontDrawer('left')}
        >
          {!compactLayout && !statsToken && !popout ? (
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
            <div className="drawer-head-actions">
              {!popout && !compactLayout ? (
                <button
                  className="icon-button"
                  type="button"
                  onClick={() =>
                    openDrawerPopout('left', { tab: leftId ?? undefined })
                  }
                  aria-label="Pop out drawer"
                  title="Pop out drawer"
                >
                  <ArrowSquareOut size={17} />
                </button>
              ) : null}
              {popout ? (
                <button
                  className="icon-button"
                  type="button"
                  onClick={dockPopout}
                  aria-label="Dock back to session"
                  title="Dock back to session"
                >
                  <ArrowSquareIn size={17} />
                </button>
              ) : null}
              <button
                className="icon-button"
                type="button"
                onClick={closeLeft}
                aria-label="Close drawer"
              >
                ×
              </button>
            </div>
          </div>

          {popout?.drawer === 'left' ? (
            <div className="drawer-tabbar" role="tablist" aria-label="Drawer tabs">
              {leftTabs.map((tab) => (
                <button
                  key={tab.id}
                  className={
                    leftId === tab.id ? 'drawer-tab active' : 'drawer-tab'
                  }
                  type="button"
                  role="tab"
                  aria-selected={leftId === tab.id}
                  onClick={() => setLeftId(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          ) : null}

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

                <div className="token-adversary-picker">
                  <AdversaryPicker
                    value={selectedAdversary?.id ?? null}
                    onChange={setSelectedAdversary}
                  />
                </div>

                <div className="token-sources">
                  <button
                    className="token-source"
                    type="button"
                    disabled={!hasGrid}
                    onClick={() => {
                      onCreateToken(
                        'enemy',
                        tokenName,
                        selectedAdversary?.id ?? null,
                      );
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
                      onCreateToken(
                        'npc',
                        tokenName,
                        selectedAdversary?.id ?? null,
                      );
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
                          onClick={() => startPlacement(token.id)}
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
                            onClick={() => startPlacement(token.id)}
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

            {leftId === 'party' && role === 'gm' ? (
              <GmPartyDrawer
                roomId={room.id}
                charactersVersion={charactersVersion}
                socket={socket ?? null}
              />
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
                    target={popout ? '_blank' : undefined}
                    rel={popout ? 'noreferrer' : undefined}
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
                      onClick={() => startPlacement(selfToken.id)}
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
                        restActive={room.rest}
                        onOpenDomainCards={() => setLeftId('domainCards')}
                        onUpdateVital={
                          role === 'player'
                            ? (stat, current) =>
                                saveCharacterVitals(
                                  selfSheet.character!.id,
                                  stat,
                                  current,
                                )
                            : undefined
                        }
                        onMoveDomainCard={(cardId, direction) =>
                          saveDomainCardMove(
                            selfSheet.character!.id,
                            cardId,
                            direction,
                          )
                        }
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
                      <CharacterDomainCards
                        character={selfSheet.character}
                        restActive={room.rest}
                        onMoveDomainCard={(cardId, direction) =>
                          saveDomainCardMove(
                            selfSheet.character!.id,
                            cardId,
                            direction,
                          )
                        }
                        onSaveCardChoice={(payload) =>
                          saveDomainCardChoice(
                            selfSheet.character!.id,
                            payload,
                          )
                        }
                      />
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

      {leftId === 'token' &&
      role === 'gm' &&
      statsToken &&
      (!popout || popout.drawer === 'stats') ? (
        <aside
          className={[
            'session-stats-drawer',
            popout ? 'is-popout' : '',
            statsIsFront ? 'is-front' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-label="Token stats"
          onPointerDown={() => setFrontDrawer('stats')}
          onFocusCapture={() => setFrontDrawer('stats')}
        >
          {!compactLayout && !popout ? (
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
            <div className="drawer-head-actions">
              {!popout && !compactLayout ? (
                <button
                  className="icon-button"
                  type="button"
                  onClick={() =>
                    openDrawerPopout('stats', {
                      tokenId: statsToken.id,
                    })
                  }
                  aria-label="Pop out stats"
                  title="Pop out stats"
                >
                  <ArrowSquareOut size={17} />
                </button>
              ) : null}
              {popout ? (
                <button
                  className="icon-button"
                  type="button"
                  onClick={dockPopout}
                  aria-label="Dock back to session"
                  title="Dock back to session"
                >
                  <ArrowSquareIn size={17} />
                </button>
              ) : null}
              <button
                className="icon-button"
                type="button"
                onClick={closeStats}
                aria-label="Close stats"
              >
                ×
              </button>
            </div>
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
                    <CharacterSheet
                      character={statsSheet.character}
                      restActive={room.rest}
                      onUpdateVital={
                        role === 'gm'
                          ? (stat, current) =>
                              saveCharacterVitals(
                                statsSheet.character!.id,
                                stat,
                                current,
                              )
                          : undefined
                      }
                      onMoveDomainCard={(cardId, direction) =>
                        saveDomainCardMove(
                          statsSheet.character!.id,
                          cardId,
                          direction,
                        )
                      }
                    />
                  ) : statsSheet.loading ? null : (
                    <p className="muted small">No character selected.</p>
                  )}
                </>
              ) : role === 'gm' ? (
                <div className="stats-adversary">
                  <div className="drawer-subhead">
                    <span className="header-label">Adversary stat block</span>
                  </div>
                  <AdversaryPicker
                    value={statsToken.adversaryId ?? null}
                    disabled={!onAssignAdversary}
                    onChange={(adversary) => {
                      setStatsAdversaryError(null);
                      if (!onAssignAdversary) return;
                      void onAssignAdversary(
                        statsToken.id,
                        adversary?.id ?? null,
                      ).catch((assignError: unknown) => {
                        setStatsAdversaryError(
                          assignError instanceof Error
                            ? assignError.message
                            : 'Could not assign that adversary.',
                        );
                      });
                    }}
                  />
                  {statsAdversaryError ? (
                    <p className="notice error small" role="alert">
                      {statsAdversaryError}
                    </p>
                  ) : null}
                  {statsToken.adversaryId ? (
                    <AdversarySheet
                      adversaryId={statsToken.adversaryId}
                      hpCurrent={statsToken.adversaryHpCurrent ?? null}
                      stressCurrent={statsToken.adversaryStressCurrent ?? null}
                      onUpdateVital={
                        onUpdateAdversaryVital
                          ? (stat, current) =>
                              onUpdateAdversaryVital(
                                statsToken.id,
                                stat,
                                current,
                              )
                          : undefined
                      }
                    />
                  ) : (
                    <p className="muted small">
                      Generic token. Choose an SRD adversary above to view its
                      stat block and manage HP and Stress.
                    </p>
                  )}
                </div>
              ) : (
                <p className="muted small">
                  Adversary stats are only available to the GM.
                </p>
              )}
            </div>
          </div>
        </aside>
      ) : null}

      {popout?.drawer === 'stats' && !statsToken ? (
        <aside
          className="session-stats-drawer is-popout"
          aria-label="Token stats"
        >
          <div className="drawer-head">
            <strong className="drawer-title">Stats</strong>
            <div className="drawer-head-actions">
              <button
                className="icon-button"
                type="button"
                onClick={dockPopout}
                aria-label="Dock back to session"
                title="Dock back to session"
              >
                <ArrowSquareIn size={17} />
              </button>
              <button
                className="icon-button"
                type="button"
                onClick={closeStats}
                aria-label="Close stats"
              >
                ×
              </button>
            </div>
          </div>
          <div className="drawer-body">
            <div className="drawer-empty">
              <span className="eyebrow">Stats</span>
              <p className="muted">This token is no longer available.</p>
            </div>
          </div>
        </aside>
      ) : null}

      {rightId && (!popout || popout.drawer === rightId) ? (
        <aside
          id="session-drawer-right"
          className={[
            'session-drawer',
            'session-drawer-right',
            popout ? 'is-popout' : '',
            frontDrawer === 'right' ? 'is-front' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-label={rightLabel}
          onPointerDown={() => setFrontDrawer('right')}
          onFocusCapture={() => setFrontDrawer('right')}
        >
          {!compactLayout && !popout ? (
            <DrawerResizeHandle
              label={`Resize ${rightLabel.toLowerCase()} drawer`}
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
            <div className="drawer-head-actions">
              {!popout && !compactLayout && rightId ? (
                <button
                  className="icon-button"
                  type="button"
                  onClick={() =>
                    openDrawerPopout(
                      rightId === 'inventory' ? 'inventory' : 'notes',
                      {},
                    )
                  }
                  aria-label={`Pop out ${rightLabel.toLowerCase()}`}
                  title={`Pop out ${rightLabel.toLowerCase()}`}
                >
                  <ArrowSquareOut size={17} />
                </button>
              ) : null}
              {popout ? (
                <button
                  className="icon-button"
                  type="button"
                  onClick={dockPopout}
                  aria-label="Dock back to session"
                  title="Dock back to session"
                >
                  <ArrowSquareIn size={17} />
                </button>
              ) : null}
              <button
                className="icon-button"
                type="button"
                onClick={closeRight}
                aria-label="Close drawer"
              >
                ×
              </button>
            </div>
          </div>
          {rightId === 'notes' ? (
            <SessionNotes
              role={role}
              roomId={room.id}
              participantId={selfId}
            />
          ) : rightId === 'inventory' ? (
            <InventoryDrawer
              role={role}
              room={room}
              selfId={selfId}
              selfCharacterId={selfCharacter?.id ?? null}
              charactersVersion={charactersVersion}
              inventoryVersion={inventoryVersion}
            />
          ) : null}
        </aside>
      ) : null}

      {popoutError ? (
        <div className="notice error popout-error" role="status">
          {popoutError}
        </div>
      ) : null}
    </>
  );
}
