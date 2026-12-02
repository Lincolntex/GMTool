import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';

export const SIDE_DRAWER_DEFAULT_WIDTH = 540;
export const SIDE_DRAWER_MIN_WIDTH = 280;
export const SIDE_DRAWER_MAX_WIDTH = 2400;
export const STATS_DRAWER_DEFAULT_WIDTH = 450;
export const STATS_DRAWER_MIN_WIDTH = 260;
export const STATS_DRAWER_MAX_WIDTH = 2400;

export const DRAWER_EDGE_GUTTER = 8;
export const DRAWER_HANDLE_SIZE = 14;
export const DESKTOP_RAIL_WIDTH = 56;
export const COMPACT_RAIL_WIDTH = 48;

const STORAGE_PREFIX = 'gmtool.drawer-width.v1';
const COMPACT_QUERY = '(max-width: 620px)';

export function clampDrawerWidth(
  value: number,
  minWidth: number,
  maxWidth: number,
): number {
  return Math.round(Math.min(Math.max(value, minWidth), maxWidth));
}

function readStoredWidth(storageKey: string): number | null {
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}.${storageKey}`);
    if (!raw) return null;
    const value = Number(raw);
    return Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
}

/**
 * Drag/keyboard-resizable drawer width, persisted per browser. The caller
 * supplies the maximum so a drawer can grow across other panels while its
 * handle stays reachable inside the rails.
 */
export function useDrawerWidth(
  storageKey: string,
  defaultWidth: number,
  minWidth: number,
  maxWidth: number,
) {
  const [desiredWidth, setDesiredWidth] = useState(() =>
    Math.max(readStoredWidth(storageKey) ?? defaultWidth, minWidth),
  );
  // Render within the current maximum without losing the user's desired size.
  // When the viewport or neighboring drawer frees up room, it returns.
  const width = Math.min(desiredWidth, maxWidth);
  const widthRef = useRef(width);
  widthRef.current = width;
  const dragCleanup = useRef<(() => void) | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        `${STORAGE_PREFIX}.${storageKey}`,
        String(desiredWidth),
      );
    } catch {
      // Private mode or a full storage quota: resizing still works for this visit.
    }
  }, [desiredWidth, storageKey]);

  useEffect(
    () => () => {
      dragCleanup.current?.();
    },
    [],
  );

  const beginResize = useCallback(
    (
      event: ReactPointerEvent<HTMLElement>,
      direction: 1 | -1,
    ): void => {
      if (event.button !== 0) return;
      dragCleanup.current?.();

      const startX = event.clientX;
      const startWidth = widthRef.current;
      const handle = event.currentTarget;
      try {
        handle.setPointerCapture(event.pointerId);
      } catch {
        // Pointer capture is a nicety; the window listeners still track the drag.
      }
      document.body.classList.add('is-resizing-drawer');

      const move = (moveEvent: PointerEvent): void => {
        setDesiredWidth(
          clampDrawerWidth(
            startWidth + (moveEvent.clientX - startX) * direction,
            minWidth,
            maxWidth,
          ),
        );
      };

      let finished = false;
      const finish = (): void => {
        if (finished) return;
        finished = true;
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', finish);
        window.removeEventListener('pointercancel', finish);
        document.body.classList.remove('is-resizing-drawer');
        dragCleanup.current = null;
      };

      dragCleanup.current = finish;
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', finish);
      window.addEventListener('pointercancel', finish);
    },
    [maxWidth, minWidth],
  );

  const nudge = useCallback(
    (delta: number): void => {
      setDesiredWidth(
        clampDrawerWidth(widthRef.current + delta, minWidth, maxWidth),
      );
    },
    [maxWidth, minWidth],
  );

  const reset = useCallback((): void => {
    setDesiredWidth(Math.max(defaultWidth, minWidth));
  }, [defaultWidth, minWidth]);

  return { width, beginResize, nudge, reset };
}

export function useViewportWidth(): number {
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window === 'undefined' ? 0 : window.innerWidth,
  );

  useEffect(() => {
    const update = (): void => setViewportWidth(window.innerWidth);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return viewportWidth;
}

export function useCompactLayout(): boolean {
  const [compact, setCompact] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia(COMPACT_QUERY).matches,
  );

  useEffect(() => {
    const query = window.matchMedia(COMPACT_QUERY);
    const update = (): void => setCompact(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  return compact;
}
