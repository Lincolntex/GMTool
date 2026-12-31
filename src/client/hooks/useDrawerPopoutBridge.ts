import { useCallback, useEffect, useRef, useState } from 'react';
import type { PublicRoom, TokenInfo } from '../../shared/types';
import {
  getMainInstanceId,
  popoutChannelName,
  type DrawerDockContext,
  type MainToPopoutMessage,
  type PopoutAction,
  type PopoutDrawer,
  type PopoutState,
  type PopoutToMainMessage,
} from '../lib/drawerPopout';

interface MainPopoutHandlers {
  onCreateToken: (
    kind: 'enemy' | 'npc',
    name: string,
    adversaryId?: string | null,
  ) => void;
  onRenameToken: (tokenId: string, name: string) => void;
  onDeleteToken: (tokenId: string) => void;
  onToggleHidden: (tokenId: string, hidden: boolean) => void;
  onAssignAdversary: (tokenId: string, adversaryId: string | null) => void;
  onUpdateAdversaryVital: (
    tokenId: string,
    stat: 'hp' | 'stress',
    current: number,
  ) => void;
  onSelectScene: (index: number) => void;
  onStartPlacement: (tokenId: string) => void;
  onPingToken?: (token: TokenInfo) => void;
  getToken: (tokenId: string) => TokenInfo | null;
  onDock: (drawer: PopoutDrawer, context: DrawerDockContext) => void;
  onPopoutOpened: (drawer: PopoutDrawer, tokenId?: string) => void;
}

interface MainPopoutBridgeOptions {
  enabled: boolean;
  roomId: string;
  room: PublicRoom;
  selfId: string | null;
  charactersVersion: number;
  inventoryVersion: number;
  connected: boolean;
  handlers: MainPopoutHandlers;
}

/**
 * Runs in the main session window. It owns the socket and relays state and
 * intents for every pop-out window attached to this tab.
 */
export function useMainPopoutBridge({
  enabled,
  roomId,
  room,
  selfId,
  charactersVersion,
  inventoryVersion,
  connected,
  handlers,
}: MainPopoutBridgeOptions): string {
  const [mainId] = useState(getMainInstanceId);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const stateRef = useRef<PopoutState>({
    room,
    selfId,
    charactersVersion,
    inventoryVersion,
    connected,
  });
  const handlersRef = useRef(handlers);
  stateRef.current = {
    room,
    selfId,
    charactersVersion,
    inventoryVersion,
    connected,
  };
  handlersRef.current = handlers;

  useEffect(() => {
    if (!enabled || typeof BroadcastChannel === 'undefined') return;

    const channel = new BroadcastChannel(popoutChannelName(roomId, mainId));
    channelRef.current = channel;

    const postState = (): void => {
      channel.postMessage({
        type: 'state',
        state: stateRef.current,
      } satisfies MainToPopoutMessage);
    };

    channel.onmessage = (event: MessageEvent<PopoutToMainMessage>) => {
      const message = event.data;
      if (!message || typeof message !== 'object') return;

      if (message.type === 'hello') {
        postState();
        return;
      }

      if (message.type === 'action') {
        const handler = handlersRef.current;
        const action = message.action;
        if (!action) return;

        switch (action.type) {
          case 'create-token':
            handler.onCreateToken(action.kind, action.name, action.adversaryId);
            break;
          case 'rename-token':
            handler.onRenameToken(action.tokenId, action.name);
            break;
          case 'delete-token':
            window.focus();
            handler.onDeleteToken(action.tokenId);
            break;
          case 'toggle-hidden':
            handler.onToggleHidden(action.tokenId, action.hidden);
            break;
          case 'assign-adversary':
            handler.onAssignAdversary(action.tokenId, action.adversaryId);
            break;
          case 'update-adversary-vital':
            handler.onUpdateAdversaryVital(
              action.tokenId,
              action.stat,
              action.current,
            );
            break;
          case 'select-scene':
            handler.onSelectScene(action.index);
            break;
          case 'start-placement':
            window.focus();
            handler.onStartPlacement(action.tokenId);
            break;
          case 'ping-token': {
            const token = handler.getToken(action.tokenId);
            if (token) {
              window.focus();
              handler.onPingToken?.(token);
            }
            break;
          }
        }
        return;
      }

      if (message.type === 'dock') {
        handlersRef.current.onDock(message.drawer, message.context);
        window.focus();
        return;
      }

      if (message.type === 'popout:opened') {
        handlersRef.current.onPopoutOpened(message.drawer, message.tokenId);
      }
    };

    postState();
    const heartbeat = window.setInterval(() => {
      channel.postMessage({ type: 'heartbeat' } satisfies MainToPopoutMessage);
    }, 10000);

    return () => {
      window.clearInterval(heartbeat);
      channel.postMessage({ type: 'main:closing' } satisfies MainToPopoutMessage);
      channel.close();
      channelRef.current = null;
    };
  }, [enabled, mainId, roomId]);

  useEffect(() => {
    if (!enabled) return;
    channelRef.current?.postMessage({
      type: 'state',
      state: { room, selfId, charactersVersion, inventoryVersion, connected },
    } satisfies MainToPopoutMessage);
  }, [
    charactersVersion,
    connected,
    enabled,
    inventoryVersion,
    room,
    selfId,
  ]);

  return mainId;
}

interface PopoutBridgeOptions {
  enabled: boolean;
  roomId: string;
  mainId: string;
  drawer: PopoutDrawer;
}

/**
 * Runs in a pop-out window. It never opens a socket; it waits for state from
 * the main window and sends user intents back over the same channel.
 */
export function usePopoutBridge({
  enabled,
  roomId,
  mainId,
  drawer,
}: PopoutBridgeOptions) {
  const [state, setState] = useState<PopoutState | null>(null);
  const [connected, setConnected] = useState(false);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const lastSeen = useRef(0);

  useEffect(() => {
    if (!enabled || !mainId || typeof BroadcastChannel === 'undefined') {
      return;
    }

    const channel = new BroadcastChannel(popoutChannelName(roomId, mainId));
    channelRef.current = channel;

    channel.onmessage = (event: MessageEvent<MainToPopoutMessage>) => {
      const message = event.data;
      if (!message || typeof message !== 'object') return;

      if (message.type === 'state') {
        lastSeen.current = Date.now();
        setState(message.state);
        setConnected(true);
        return;
      }
      if (message.type === 'heartbeat') {
        lastSeen.current = Date.now();
        setConnected(true);
        return;
      }
      if (message.type === 'main:closing') {
        lastSeen.current = 0;
        setConnected(false);
      }
    };

    const hello = (): void => {
      channel.postMessage({ type: 'hello' } satisfies PopoutToMainMessage);
    };
    const handleFocus = (): void => hello();
    const handleVisibility = (): void => {
      if (document.visibilityState === 'visible') hello();
    };

    hello();
    const helloInterval = window.setInterval(hello, 10000);
    const watchdog = window.setInterval(() => {
      if (lastSeen.current > 0 && Date.now() - lastSeen.current > 30000) {
        setConnected(false);
      }
    }, 5000);
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(helloInterval);
      window.clearInterval(watchdog);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
      channel.close();
      channelRef.current = null;
    };
  }, [enabled, mainId, roomId]);

  const sendAction = useCallback((action: PopoutAction): void => {
    channelRef.current?.postMessage({
      type: 'action',
      action,
    } satisfies PopoutToMainMessage);
  }, []);

  const sendDock = useCallback(
    (context: DrawerDockContext): void => {
      channelRef.current?.postMessage({
        type: 'dock',
        drawer,
        context,
      } satisfies PopoutToMainMessage);
    },
    [drawer],
  );

  const notifyOpened = useCallback(
    (openedDrawer: PopoutDrawer, tokenId?: string): void => {
      channelRef.current?.postMessage({
        type: 'popout:opened',
        drawer: openedDrawer,
        tokenId,
      } satisfies PopoutToMainMessage);
    },
    [],
  );

  return {
    room: state?.room ?? null,
    selfId: state?.selfId ?? null,
    charactersVersion: state?.charactersVersion ?? 0,
    inventoryVersion: state?.inventoryVersion ?? 0,
    mainSocketConnected: state?.connected ?? false,
    connected,
    sendAction,
    sendDock,
    notifyOpened,
  };
}
