import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { SessionDrawers } from '../components/SessionDrawers';
import { usePopoutBridge } from '../hooks/useDrawerPopoutBridge';
import { api } from '../lib/api';
import {
  buildPopoutUrl,
  isPopoutDrawer,
  openPopoutWindow,
  popoutWindowName,
  type PopoutDrawer,
} from '../lib/drawerPopout';
import { getParticipantToken } from '../lib/storage';
import type { Role, TokenInfo } from '../../shared/types';

interface SessionCheck {
  authenticated: boolean;
}

type AuthState = 'checking' | 'ready' | 'error';

const DRAWER_LABELS: Record<PopoutDrawer, string> = {
  left: 'Session drawer',
  notes: 'Notes',
  inventory: 'Inventory',
  stats: 'Stats',
};

const LEFT_TAB_LABELS: Record<string, string> = {
  scene: 'Scenes',
  token: 'Token',
  character: 'Character',
  domainCards: 'Domain cards',
  requests: 'Requests',
};

export function PopoutDrawerPage() {
  const { roomId = '', drawer: drawerParam } = useParams();
  const [searchParams] = useSearchParams();
  const drawer = isPopoutDrawer(drawerParam) ? drawerParam : 'left';
  const validDrawer = isPopoutDrawer(drawerParam);
  const roleParam = searchParams.get('role');
  const role: Role = roleParam === 'gm' ? 'gm' : 'player';
  const mainId = searchParams.get('main') ?? '';
  const requestedTab = searchParams.get('tab') ?? undefined;
  const requestedTokenId = searchParams.get('token') ?? undefined;
  const [authState, setAuthState] = useState<AuthState>('checking');
  const [authError, setAuthError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [closing, setClosing] = useState<'close' | 'dock' | null>(null);

  useEffect(() => {
    if (!roomId || !validDrawer || !mainId) {
      setAuthState('error');
      setAuthError(
        'This pop-out link is invalid. Open it from the session window.',
      );
      return;
    }
    if (roleParam !== 'gm' && roleParam !== 'player') {
      setAuthState('error');
      setAuthError('This pop-out link has an invalid role.');
      return;
    }

    let cancelled = false;
    async function checkAuth(): Promise<void> {
      if (role === 'gm') {
        try {
          const session = await api<SessionCheck>('/api/gm/session');
          if (cancelled) return;
          if (!session.authenticated) {
            setAuthState('error');
            setAuthError(
              'GM login required. Sign in from the GM dashboard, then open the pop-out again.',
            );
            return;
          }
          setAuthState('ready');
        } catch {
          if (!cancelled) {
            setAuthState('error');
            setAuthError('Could not verify the GM session.');
          }
        }
        return;
      }

      if (!getParticipantToken(roomId)) {
        setAuthState('error');
        setAuthError(
          'Join the session in this browser before opening a player pop-out.',
        );
        return;
      }
      setAuthState('ready');
    }

    void checkAuth();
    return () => {
      cancelled = true;
    };
  }, [mainId, role, roleParam, roomId, validDrawer]);

  const bridge = usePopoutBridge({
    enabled: authState === 'ready',
    roomId,
    mainId,
    drawer,
  });

  useEffect(() => {
    const label =
      drawer === 'left' && requestedTab
        ? LEFT_TAB_LABELS[requestedTab] ?? DRAWER_LABELS.left
        : DRAWER_LABELS[drawer];
    document.title = `Waystone VTT · ${label}`;
  }, [drawer, requestedTab]);

  function closeWindow(): void {
    setClosing('close');
    window.close();
  }

  function dockBack(context: { tab?: string; tokenId?: string }): void {
    setClosing('dock');
    bridge.sendDock(context);
    window.setTimeout(() => window.close(), 50);
  }

  function openStats(tokenId: string): void {
    const url = buildPopoutUrl({
      roomId,
      role,
      mainId,
      drawer: 'stats',
      tokenId,
    });
    const opened = openPopoutWindow(
      url,
      popoutWindowName(roomId, mainId, 'stats'),
    );
    if (!opened) {
      setActionError(
        'The Stats window was blocked. Allow pop-ups for this site and try again.',
      );
      return;
    }
    setActionError(null);
    bridge.notifyOpened('stats', tokenId);
  }

  function relayStartPlacement(tokenId: string): void {
    bridge.sendAction({ type: 'start-placement', tokenId });
  }

  function relayCreateToken(
    kind: 'enemy' | 'npc',
    name: string,
    adversaryId?: string | null,
  ): void {
    bridge.sendAction({
      type: 'create-token',
      kind,
      name,
      adversaryId: adversaryId ?? null,
    });
  }

  function relayAssignAdversary(
    tokenId: string,
    adversaryId: string | null,
  ): Promise<void> {
    bridge.sendAction({ type: 'assign-adversary', tokenId, adversaryId });
    return Promise.resolve();
  }

  function relayUpdateAdversaryVital(
    tokenId: string,
    stat: 'hp' | 'stress',
    current: number,
  ): Promise<void> {
    bridge.sendAction({
      type: 'update-adversary-vital',
      tokenId,
      stat,
      current,
    });
    return Promise.resolve();
  }

  function relayRenameToken(tokenId: string, name: string): void {
    bridge.sendAction({ type: 'rename-token', tokenId, name });
  }

  function relayDeleteToken(tokenId: string): void {
    bridge.sendAction({ type: 'delete-token', tokenId });
  }

  function relayToggleHidden(tokenId: string, hidden: boolean): void {
    bridge.sendAction({ type: 'toggle-hidden', tokenId, hidden });
  }

  function relaySelectScene(index: number): void {
    bridge.sendAction({ type: 'select-scene', index });
  }

  function relayPingToken(token: TokenInfo): void {
    bridge.sendAction({ type: 'ping-token', tokenId: token.id });
  }

  if (closing) {
    return (
      <main className="popout-app popout-status">
        <div className="card narrow">
          <span className="eyebrow">Drawer pop-out</span>
          <h1>{closing === 'dock' ? 'Docked back' : 'Closing window'}</h1>
          <p className="muted">
            {closing === 'dock'
              ? 'The drawer is back in the main session window. You can close this window.'
              : 'This drawer window is closing. You can close it if it remains open.'}
          </p>
          <button
            className="button ghost"
            type="button"
            onClick={() => window.close()}
          >
            Close window
          </button>
        </div>
      </main>
    );
  }

  if (authState !== 'ready') {
    return (
      <main className="popout-app popout-status">
        <div className="card narrow">
          <span className="eyebrow">Drawer pop-out</span>
          <h1>
            {authState === 'checking'
              ? 'Opening drawer...'
              : 'Cannot open drawer'}
          </h1>
          {authState === 'error' ? (
            <>
              <p className="notice error">{authError}</p>
              <button
                className="button primary"
                type="button"
                onClick={closeWindow}
              >
                Close window
              </button>
            </>
          ) : (
            <p className="muted">Checking this browser's session access.</p>
          )}
        </div>
      </main>
    );
  }

  if (!bridge.room) {
    return (
      <main className="popout-app popout-status">
        <div className="card narrow">
          <span className="eyebrow">Drawer pop-out</span>
          <h1>Waiting for the session window</h1>
          <p className="muted">
            Keep the main Waystone VTT session window open. This drawer will
            appear here once it connects.
          </p>
          <button className="button ghost" type="button" onClick={closeWindow}>
            Close window
          </button>
        </div>
      </main>
    );
  }

  return (
    <div className="popout-app">
      <SessionDrawers
        role={role}
        room={bridge.room}
        selfId={bridge.selfId}
        placingTokenId={null}
        sceneBusy={false}
        charactersVersion={bridge.charactersVersion}
        inventoryVersion={bridge.inventoryVersion}
        connected={bridge.mainSocketConnected}
        onStartPlacement={relayStartPlacement}
        onCreateToken={relayCreateToken}
        onAssignAdversary={relayAssignAdversary}
        onUpdateAdversaryVital={relayUpdateAdversaryVital}
        onRenameToken={relayRenameToken}
        onDeleteToken={relayDeleteToken}
        onToggleHidden={relayToggleHidden}
        onPingToken={relayPingToken}
        onSelectScene={relaySelectScene}
        popout={{
          drawer,
          leftTab: requestedTab,
          statsTokenId: requestedTokenId,
          onDockBack: dockBack,
          onClose: closeWindow,
          onOpenStats: openStats,
        }}
      />

      {!bridge.connected ? (
        <div className="popout-banner" role="status">
          Main session window disconnected. Keep it open and refresh this window.
        </div>
      ) : null}

      {actionError ? (
        <div className="notice error popout-error" role="status">
          {actionError}
        </div>
      ) : null}
    </div>
  );
}
