import type { PublicRoom, Role } from '../../shared/types';

export type PopoutDrawer = 'left' | 'notes' | 'inventory' | 'stats';

export interface DrawerDockContext {
  tab?: string;
  tokenId?: string;
}

export interface PopoutState {
  room: PublicRoom;
  selfId: string | null;
  charactersVersion: number;
  inventoryVersion: number;
  connected: boolean;
}

export type PopoutAction =
  | {
      type: 'create-token';
      kind: 'enemy' | 'npc';
      name: string;
      adversaryId?: string | null;
    }
  | { type: 'rename-token'; tokenId: string; name: string }
  | { type: 'delete-token'; tokenId: string }
  | { type: 'toggle-hidden'; tokenId: string; hidden: boolean }
  | {
      type: 'assign-adversary';
      tokenId: string;
      adversaryId: string | null;
    }
  | {
      type: 'update-adversary-vital';
      tokenId: string;
      stat: 'hp' | 'stress';
      current: number;
    }
  | { type: 'select-scene'; index: number }
  | { type: 'start-placement'; tokenId: string }
  | { type: 'ping-token'; tokenId: string };

export type PopoutToMainMessage =
  | { type: 'hello' }
  | { type: 'action'; action: PopoutAction }
  | { type: 'dock'; drawer: PopoutDrawer; context: DrawerDockContext }
  | { type: 'popout:opened'; drawer: PopoutDrawer; tokenId?: string };

export type MainToPopoutMessage =
  | { type: 'state'; state: PopoutState }
  | { type: 'heartbeat' }
  | { type: 'main:closing' };

const MAIN_INSTANCE_KEY = 'gmtool.main-instance';
const CHANNEL_PREFIX = 'gmtool-drawer-popout';
const WINDOW_PREFIX = 'gmtool-drawer-window';

function randomId(): string {
  return crypto.randomUUID();
}

/** Stable per-tab id so pop-outs only talk to the session window that opened them. */
export function getMainInstanceId(): string {
  try {
    const existing = window.sessionStorage.getItem(MAIN_INSTANCE_KEY);
    if (existing) return existing;
    const next = randomId();
    window.sessionStorage.setItem(MAIN_INSTANCE_KEY, next);
    return next;
  } catch {
    return randomId();
  }
}

export function popoutChannelName(roomId: string, mainId: string): string {
  return `${CHANNEL_PREFIX}:${roomId}:${mainId}`;
}

export function popoutWindowName(
  roomId: string,
  mainId: string,
  drawer: PopoutDrawer,
): string {
  return `${WINDOW_PREFIX}:${roomId}:${mainId}:${drawer}`;
}

export function buildPopoutUrl(options: {
  roomId: string;
  role: Role;
  mainId: string;
  drawer: PopoutDrawer;
  tab?: string;
  tokenId?: string;
}): string {
  const params = new URLSearchParams({
    role: options.role,
    main: options.mainId,
  });
  if (options.tab) params.set('tab', options.tab);
  if (options.tokenId) params.set('token', options.tokenId);
  return `${window.location.origin}/session/${options.roomId}/popout/${options.drawer}?${params.toString()}`;
}

export function openPopoutWindow(url: string, name: string): Window | null {
  const width = 540;
  const height = Math.min(
    920,
    Math.max(600, window.screen.availHeight - 80),
  );
  const left = Math.max(
    0,
    Math.round(window.screenX + (window.outerWidth - width) / 2),
  );
  const top = Math.max(
    0,
    Math.round(window.screenY + (window.outerHeight - height) / 2),
  );
  return window.open(
    url,
    name,
    `popup=yes,width=${width},height=${height},left=${left},top=${top}`,
  );
}

export function isPopoutDrawer(
  value: string | null | undefined,
): value is PopoutDrawer {
  return (
    value === 'left' ||
    value === 'notes' ||
    value === 'inventory' ||
    value === 'stats'
  );
}
