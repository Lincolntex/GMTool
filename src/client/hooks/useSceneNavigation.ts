import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
import {
  MAX_SCENE_SCALE,
  MIN_SCENE_SCALE,
  SCENE_KEY_ZOOM_FACTOR,
  SCENE_WHEEL_SENSITIVITY,
  clampSceneCamera,
  clientPointToNormalized,
  createDefaultCamera,
  fitSceneFrame,
  frameScreenRect,
  panSceneCamera,
  zoomSceneCamera,
  type SceneCamera,
  type SceneScreenRect,
} from '../lib/sceneCamera';

interface PanState {
  pointerId: number;
  startX: number;
  startY: number;
  startCamera: SceneCamera;
}

interface PinchState {
  pointerIds: [number, number];
  startDistance: number;
  startCenter: { x: number; y: number };
  startCamera: SceneCamera;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function useSceneNavigation({
  viewportRef,
  aspect,
  backgroundKey,
  sceneKey,
}: {
  viewportRef: RefObject<HTMLDivElement>;
  aspect: number;
  backgroundKey: string;
  sceneKey: string | number;
}) {
  const [viewportSize, setViewportSize] = useState({ width: 0, height: 0 });
  const [camera, setCamera] = useState<SceneCamera>(createDefaultCamera);
  const [panning, setPanning] = useState(false);
  const [spaceHeld, setSpaceHeldState] = useState(false);
  const [sceneFocused, setSceneFocused] = useState(false);
  const [minimapOpen, setMinimapOpen] = useState(true);
  const [zoomAnnouncement, setZoomAnnouncement] = useState('');

  const cameraRef = useRef<SceneCamera>(createDefaultCamera());
  const frameSizeRef = useRef({ width: 0, height: 0 });
  const viewportSizeRef = useRef({ width: 0, height: 0 });
  const spaceHeldRef = useRef(false);
  const sceneFocusedRef = useRef(false);
  const panRef = useRef<PanState | null>(null);
  const dragCandidateRef = useRef<PanState | null>(null);
  const pinchRef = useRef<PinchState | null>(null);
  const touchPointersRef = useRef(new Map<number, { x: number; y: number }>());
  const panEndedAtRef = useRef(0);
  const announceTimerRef = useRef<number | null>(null);
  const isPanningRef = useRef(false);

  const frame = useMemo(
    () => fitSceneFrame(viewportSize.width, viewportSize.height, aspect),
    [aspect, viewportSize.height, viewportSize.width],
  );
  frameSizeRef.current = frame;
  viewportSizeRef.current = viewportSize;

  const frameRect: SceneScreenRect = useMemo(
    () =>
      frameScreenRect(
        camera,
        frame.width,
        frame.height,
        viewportSize.width,
        viewportSize.height,
      ),
    [camera, frame.height, frame.width, viewportSize.height, viewportSize.width],
  );

  const commitCamera = useCallback((next: SceneCamera): void => {
    const current = cameraRef.current;
    if (
      next.scale === current.scale &&
      next.x === current.x &&
      next.y === current.y
    ) {
      return;
    }
    cameraRef.current = next;
    setCamera(next);
  }, []);

  const announceZoom = useCallback((scale: number): void => {
    if (announceTimerRef.current !== null) {
      window.clearTimeout(announceTimerRef.current);
    }
    announceTimerRef.current = window.setTimeout(() => {
      setZoomAnnouncement(`${Math.round(scale * 100)}% zoom`);
      announceTimerRef.current = null;
    }, 300);
  }, []);

  const resetCamera = useCallback((): void => {
    const next = createDefaultCamera();
    const current = cameraRef.current;
    if (
      current.scale === next.scale &&
      current.x === next.x &&
      current.y === next.y
    ) {
      return;
    }
    commitCamera(next);
    announceZoom(next.scale);
  }, [announceZoom, commitCamera]);

  const zoomAt = useCallback(
    (scale: number, clientX?: number, clientY?: number): void => {
      const viewport = viewportRef.current;
      if (!viewport || panRef.current || pinchRef.current) return;
      const base = frameSizeRef.current;
      if (base.width <= 0 || base.height <= 0) return;
      const rect = viewport.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const anchorX = clientX ?? rect.left + rect.width / 2;
      const anchorY = clientY ?? rect.top + rect.height / 2;
      const next = zoomSceneCamera(
        cameraRef.current,
        scale,
        { x: anchorX, y: anchorY },
        {
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
        },
        base.width,
        base.height,
      );
      if (next === cameraRef.current) return;
      commitCamera(next);
      announceZoom(next.scale);
    },
    [announceZoom, commitCamera, viewportRef],
  );

  const panCameraBy = useCallback(
    (deltaX: number, deltaY: number): void => {
      const viewport = viewportRef.current;
      if (!viewport) return;
      const base = frameSizeRef.current;
      const rect = viewport.getBoundingClientRect();
      commitCamera(
        panSceneCamera(
          cameraRef.current,
          deltaX,
          deltaY,
          base.width,
          base.height,
          rect.width,
          rect.height,
        ),
      );
    },
    [commitCamera, viewportRef],
  );

  const releaseSpace = useCallback((): void => {
    if (!spaceHeldRef.current) return;
    spaceHeldRef.current = false;
    setSpaceHeldState(false);
  }, []);

  const setSpaceHeld = useCallback((held: boolean): void => {
    spaceHeldRef.current = held;
    setSpaceHeldState(held);
  }, []);

  const toggleMinimap = useCallback((): void => {
    setMinimapOpen((open) => !open);
  }, []);

  const readClientPoint = useCallback(
    (clientX: number, clientY: number): { x: number; y: number } | null => {
      const viewport = viewportRef.current;
      if (!viewport) return null;
      const bounds = viewport.getBoundingClientRect();
      const point = clientPointToNormalized(
        clientX,
        clientY,
        bounds,
        cameraRef.current,
        frameSizeRef.current.width,
        frameSizeRef.current.height,
      );
      if (!point) return null;
      return { x: clamp01(point.x), y: clamp01(point.y) };
    },
    [viewportRef],
  );

  const recentlyPanned = useCallback((): boolean => {
    return performance.now() - panEndedAtRef.current < 200;
  }, []);

  // Measure the viewport and keep the fit-to-view frame in sync.
  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const viewportElement = viewport;

    function updateSize(): void {
      const width = viewportElement.clientWidth;
      const height = viewportElement.clientHeight;
      setViewportSize((previous) =>
        previous.width === width && previous.height === height
          ? previous
          : { width, height },
      );
    }

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(viewportElement);
    return () => observer.disconnect();
  }, [viewportRef]);

  // Reset camera when switching scenes/backgrounds or aspect.
  useLayoutEffect(() => {
    resetCamera();
  }, [backgroundKey, sceneKey, resetCamera]);

  useLayoutEffect(() => {
    resetCamera();
  }, [aspect, resetCamera]);

  // Keep the camera clamped whenever the viewport/frame changes.
  useLayoutEffect(() => {
    const clamped = clampSceneCamera(
      cameraRef.current,
      frame.width,
      frame.height,
      viewportSize.width,
      viewportSize.height,
    );
    commitCamera(clamped);
  }, [commitCamera, frame.height, frame.width, viewportSize.height, viewportSize.width]);

  useEffect(() => {
    return () => {
      if (announceTimerRef.current !== null) {
        window.clearTimeout(announceTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    function handleWindowKeyUp(event: KeyboardEvent): void {
      if (event.code === 'Space') releaseSpace();
    }

    function handleWindowBlur(): void {
      releaseSpace();
      dragCandidateRef.current = null;
      pinchRef.current = null;
      touchPointersRef.current.clear();
      if (panRef.current) {
        panRef.current = null;
        isPanningRef.current = false;
        setPanning(false);
        panEndedAtRef.current = performance.now();
      }
    }

    window.addEventListener('keyup', handleWindowKeyUp);
    window.addEventListener('blur', handleWindowBlur);
    return () => {
      window.removeEventListener('keyup', handleWindowKeyUp);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [releaseSpace]);

  // Scene focus controls whether wheel events belong to the scene or the page.
  useEffect(() => {
    function handleDocumentPointerDown(event: PointerEvent): void {
      const viewport = viewportRef.current;
      const target = event.target as Node | null;
      const inside = Boolean(viewport && target && viewport.contains(target));
      sceneFocusedRef.current = inside;
      setSceneFocused(inside);
    }

    document.addEventListener('pointerdown', handleDocumentPointerDown, true);
    return () =>
      document.removeEventListener('pointerdown', handleDocumentPointerDown, true);
  }, [viewportRef]);

  // Wheel zoom only when the scene is focused; otherwise let the page scroll.
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const viewportElement = viewport;

    function handleWheel(event: WheelEvent): void {
      if (!sceneFocusedRef.current) return;
      if (event.altKey || event.metaKey) return;
      if (dragCandidateRef.current || panRef.current || pinchRef.current) return;

      event.preventDefault();
      const raw =
        Math.abs(event.deltaY) >= Math.abs(event.deltaX)
          ? event.deltaY
          : event.deltaX;
      const pixels =
        event.deltaMode === 1
          ? raw * 16
          : event.deltaMode === 2
            ? raw * viewportElement.clientHeight
            : raw;
      const factor = Math.min(
        1.18,
        Math.max(0.85, Math.exp(-pixels * SCENE_WHEEL_SENSITIVITY)),
      );
      zoomAt(cameraRef.current.scale * factor, event.clientX, event.clientY);
    }

    viewportElement.addEventListener('wheel', handleWheel, { passive: false });
    return () => viewportElement.removeEventListener('wheel', handleWheel);
  }, [viewportRef, zoomAt]);

  function handleViewportPointerDown(
    event: ReactPointerEvent<HTMLDivElement>,
  ): void {
    const target = event.target as HTMLElement | null;
    const viewport = viewportRef.current;
    if (!viewport) return;

    if (event.pointerType === 'touch') {
      if (target?.closest('.scene-zoom-controls, .scene-minimap-shell')) return;
      touchPointersRef.current.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });
      if (touchPointersRef.current.size >= 2) {
        const entries = [...touchPointersRef.current.entries()].slice(0, 2);
        const [first, second] = entries;
        const [firstId, firstPoint] = first;
        const [secondId, secondPoint] = second;
        pinchRef.current = {
          pointerIds: [firstId, secondId],
          startDistance: Math.max(
            1,
            Math.hypot(
              firstPoint.x - secondPoint.x,
              firstPoint.y - secondPoint.y,
            ),
          ),
          startCenter: {
            x: (firstPoint.x + secondPoint.x) / 2,
            y: (firstPoint.y + secondPoint.y) / 2,
          },
          startCamera: cameraRef.current,
        };
        dragCandidateRef.current = null;
        panRef.current = null;
        isPanningRef.current = false;
        setPanning(false);
        event.preventDefault();
      } else {
        dragCandidateRef.current = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          startCamera: cameraRef.current,
        };
      }
      return;
    }

    if (target?.closest('button')) return;
    if (event.shiftKey) return;

    const middleButton = event.button === 1;
    const spaceLeftButton = event.button === 0 && spaceHeldRef.current;
    const leftButton = event.button === 0;
    if (!middleButton && !spaceLeftButton && !leftButton) return;
    if (cameraRef.current.scale <= MIN_SCENE_SCALE) return;

    if (middleButton || spaceLeftButton) {
      if (middleButton) event.preventDefault();
      event.preventDefault();
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Synthetic events may not have an active pointer to capture.
      }
      panRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        startCamera: cameraRef.current,
      };
      isPanningRef.current = true;
      setPanning(true);
      return;
    }

    if (leftButton) {
      dragCandidateRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        startCamera: cameraRef.current,
      };
    }
  }

  function handleViewportPointerMove(
    event: ReactPointerEvent<HTMLDivElement>,
  ): void {
    const viewport = viewportRef.current;
    if (!viewport) return;

    if (event.pointerType === 'touch' && touchPointersRef.current.has(event.pointerId)) {
      touchPointersRef.current.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });
    }

    const pinch = pinchRef.current;
    if (pinch) {
      const first = touchPointersRef.current.get(pinch.pointerIds[0]);
      const second = touchPointersRef.current.get(pinch.pointerIds[1]);
      if (!first || !second) return;
      event.preventDefault();
      const distance = Math.hypot(first.x - second.x, first.y - second.y);
      const center = {
        x: (first.x + second.x) / 2,
        y: (first.y + second.y) / 2,
      };
      const rect = viewport.getBoundingClientRect();
      const base = frameSizeRef.current;
      const scaled = zoomSceneCamera(
        pinch.startCamera,
        pinch.startCamera.scale * (distance / pinch.startDistance),
        { x: pinch.startCenter.x, y: pinch.startCenter.y },
        { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
        base.width,
        base.height,
      );
      const panned = panSceneCamera(
        scaled,
        center.x - pinch.startCenter.x,
        center.y - pinch.startCenter.y,
        base.width,
        base.height,
        rect.width,
        rect.height,
      );
      commitCamera(panned);
      return;
    }

    const pan = panRef.current;
    if (pan && pan.pointerId === event.pointerId) {
      event.preventDefault();
      const base = frameSizeRef.current;
      const rect = viewport.getBoundingClientRect();
      commitCamera(
        panSceneCamera(
          pan.startCamera,
          event.clientX - pan.startX,
          event.clientY - pan.startY,
          base.width,
          base.height,
          rect.width,
          rect.height,
        ),
      );
      return;
    }

    const candidate = dragCandidateRef.current;
    if (!candidate || candidate.pointerId !== event.pointerId) return;
    const distance = Math.hypot(
      event.clientX - candidate.startX,
      event.clientY - candidate.startY,
    );
    if (distance <= 4) return;

    event.preventDefault();
    dragCandidateRef.current = null;
    panRef.current = candidate;
    isPanningRef.current = true;
    setPanning(true);
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Synthetic events may not have an active pointer to capture.
    }
    const base = frameSizeRef.current;
    const rect = viewport.getBoundingClientRect();
    commitCamera(
      panSceneCamera(
        candidate.startCamera,
        event.clientX - candidate.startX,
        event.clientY - candidate.startY,
        base.width,
        base.height,
        rect.width,
        rect.height,
      ),
    );
  }

  function finishPointer(event: ReactPointerEvent<HTMLDivElement>): void {
    if (event.pointerType === 'touch') {
      touchPointersRef.current.delete(event.pointerId);
    }
    if (pinchRef.current?.pointerIds.includes(event.pointerId)) {
      pinchRef.current = null;
    }
    const pan = panRef.current;
    if (pan && pan.pointerId === event.pointerId) {
      panRef.current = null;
      isPanningRef.current = false;
      setPanning(false);
      panEndedAtRef.current = performance.now();
      try {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
      } catch {
        // The browser may have already released capture.
      }
      return;
    }
    if (dragCandidateRef.current?.pointerId === event.pointerId) {
      dragCandidateRef.current = null;
    }
  }

  function handleViewportPointerUp(event: ReactPointerEvent<HTMLDivElement>): void {
    finishPointer(event);
  }

  function handleViewportPointerCancel(
    event: ReactPointerEvent<HTMLDivElement>,
  ): void {
    finishPointer(event);
  }

  return {
    viewportSize,
    frameSize: frame,
    frameRect,
    camera,
    cameraRef,
    commitCamera,
    panning,
    spaceHeld,
    setSpaceHeld,
    releaseSpace,
    sceneFocused,
    minimapOpen,
    setMinimapOpen,
    toggleMinimap,
    zoomAnnouncement,
    isPanningRef,
    zoomAt,
    resetCamera,
    panCameraBy,
    readClientPoint,
    recentlyPanned,
    handleViewportPointerDown,
    handleViewportPointerMove,
    handleViewportPointerUp,
    handleViewportPointerCancel,
    canZoomIn: camera.scale < MAX_SCENE_SCALE,
    canZoomOut: camera.scale > MIN_SCENE_SCALE,
  };
}

export { SCENE_KEY_ZOOM_FACTOR };
