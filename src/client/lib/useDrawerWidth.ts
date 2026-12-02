import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';

export const SIDE_DRAWER_DEFAULT_WIDTH = 540;
export const SIDE_DRAWER_MIN_WIDTH = 280;
export const SIDE_DRAWER_MAX_WIDTH = 720;
export const STATS_DRAWER_DEFAULT_WIDTH = 450;
export const STATS_DRAWER_MIN_WIDTH = 260;
export const STATS_DRAWER_MAX_WIDTH = 640;

const STORAGE_PREFIX = 'gmtool.drawer-width.v1';
const COMPACT_QUERY = '(max-width: 620px)';
const VIEWPORT_GUTTER = 280;

function widthLimit(maxWidth: number): number {
  if (typeof window === 'undefined') return maxWidth;
  return Math.max(
    SIDE_DRAWER_MIN_WIDTH,
    Math.min(maxWidth, window.innerWidth - VIEWPORT_GUTTER),
  );
}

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
 * Drag/keyboard-resizable drawer width, persisted per browser. The width is
 * clamped against the viewport so a stored desktop size cannot swallow a
 * smaller window on the next visit.
 */
export function useDrawerWidth(
  storageKey: string,
  defaultWidth: number,
  minWidth: number,
  maxWidth: number,
  compact: boolean,
) {
  const [width, setWidthState] = useState(() => {
    const stored = readStoredWidth(storageKey);
    return clampDrawerWidth(
      stored ?? defaultWidth,
      minWidth,
      compact ? maxWidth : widthLimit(maxWidth),
    );
  });
  const widthRef = useRef(width);
  widthRef.current = width;
  const dragCleanup = useRef<(() => void) | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        `${STORAGE_PREFIX}.${storageKey}`,
        String(width),
      );
    } catch {
      // Private mode or a full storage quota: resizing still works for this visit.
    }
  }, [storageKey, width]);

  useEffect(() => {
    function handleViewportResize(): void {
      setWidthState((current) =>
        clampDrawerWidth(
          current,
          minWidth,
          compact ? maxWidth : widthLimit(maxWidth),
        ),
      );
    }
    handleViewportResize();
    window.addEventListener('resize', handleViewportResize);
    return () => window.removeEventListener('resize', handleViewportResize);
  }, [compact, minWidth, maxWidth]);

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

      const liveMax = (): number =>
        compact ? maxWidth : widthLimit(maxWidth);
      const move = (moveEvent: PointerEvent): void => {
        setWidthState(
          clampDrawerWidth(
            startWidth + (moveEvent.clientX - startX) * direction,
            minWidth,
            liveMax(),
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
    [compact, maxWidth, minWidth],
  );

  const nudge = useCallback(
    (delta: number): void => {
      setWidthState((current) =>
        clampDrawerWidth(
          current + delta,
          minWidth,
          compact ? maxWidth : widthLimit(maxWidth),
        ),
      );
    },
    [compact, maxWidth, minWidth],
  );

  const reset = useCallback((): void => {
    setWidthState(
      clampDrawerWidth(
        defaultWidth,
        minWidth,
        compact ? maxWidth : widthLimit(maxWidth),
      ),
    );
  }, [compact, defaultWidth, maxWidth, minWidth]);

  return { width, beginResize, nudge, reset };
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
