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
const CROWDED_SCENE_MIN_WIDTH = 120;
const CROWDED_SIDE_COMFORT_WIDTH = 360;
const DESKTOP_RAIL_WIDTH = 56;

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

/**
 * When the left, stats, and right drawers are all open there is not enough
 * room for three full-size panels. Keep the stats drawer at its preferred
 * width when possible and split the remainder between the two side drawers,
 * leaving a slice of scene visible when the viewport allows it.
 */
export function fitThreeDrawerWidths(
  leftWidth: number,
  rightWidth: number,
  statsWidth: number,
  viewportWidth: number,
  railWidth = DESKTOP_RAIL_WIDTH,
): { left: number; right: number; stats: number } {
  const sceneMin = Math.min(
    CROWDED_SCENE_MIN_WIDTH,
    Math.max(
      0,
      viewportWidth -
        railWidth * 2 -
        CROWDED_SIDE_COMFORT_WIDTH * 2 -
        STATS_DRAWER_MIN_WIDTH,
    ),
  );
  const budget = Math.max(0, viewportWidth - railWidth * 2 - sceneMin);
  const stats = Math.min(
    statsWidth,
    Math.max(
      STATS_DRAWER_MIN_WIDTH,
      budget - CROWDED_SIDE_COMFORT_WIDTH * 2,
    ),
  );
  const sideBudget = Math.max(0, budget - stats);
  const half = Math.floor(sideBudget / 2);
  const left = Math.min(leftWidth, half);
  const right = Math.min(rightWidth, sideBudget - left);

  return {
    left: Math.min(left, Math.max(0, sideBudget - right)),
    right,
    stats,
  };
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
