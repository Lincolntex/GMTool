import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { CornersIn, CornersOut } from '@phosphor-icons/react';
import {
  cellAtPoint,
  cellCenter,
  gridGeometry,
  tokenDiameterPercent,
} from '../../shared/grid';
import type { CampaignScene, TokenCell, TokenInfo } from '../../shared/types';
import {
  MIN_INTERACTIVE_CELL_PX,
  MIN_SCENE_SCALE,
  SCENE_KEY_ZOOM_FACTOR,
  cellScreenWidth,
  centerCameraOnPoint,
  isScreenPointVisible,
  normalizedToScreen,
  playableScaleForGrid,
} from '../lib/sceneCamera';
import { useSceneNavigation } from '../hooks/useSceneNavigation';
import { tokenInitials, tokenShapeForToken } from '../lib/tokens';
import { SceneMapCanvas } from './SceneMapCanvas';
import { SceneMinimap } from './SceneMinimap';
import { SceneNavigationControls } from './SceneNavigationControls';
import { TokenGlyph } from './ShapeIcon';

interface ScenePreviewProps {
  scene: CampaignScene;
  expanded?: boolean;
  onAspectChange?: (aspect: number) => void;
  placingTokenId?: string | null;
  onStartPlacement?: (tokenId: string) => void;
  onPlaceToken?: (tokenId: string, col: number, row: number) => void;
  onCancelPlacement?: () => void;
}

function clamp(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function ScenePreview({
  scene,
  expanded = false,
  onAspectChange,
  placingTokenId = null,
  onStartPlacement,
  onPlaceToken,
  onCancelPlacement,
}: ScenePreviewProps) {
  const [aspect, setAspect] = useState(16 / 9);
  const [hoverCell, setHoverCell] = useState<TokenCell | null>(null);
  const [maximized, setMaximized] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const maximizeButtonRef = useRef<HTMLButtonElement>(null);
  const wasMaximizedRef = useRef(false);
  const aspectCallback = useRef(onAspectChange);
  const background = scene.background;
  const backgroundKey =
    background.type === 'upload' ? background.url : background.preset;
  const geometry = gridGeometry(scene.grid, aspect);
  const selectedToken = placingTokenId
    ? scene.tokens.find((token) => token.id === placingTokenId) ?? null
    : null;

  const nav = useSceneNavigation({
    viewportRef,
    aspect,
    backgroundKey,
    sceneKey: scene.id,
  });
  const {
    viewportSize,
    frameSize,
    frameRect,
    camera,
    cameraRef,
    commitCamera,
    panning,
    spaceHeld,
    setSpaceHeld,
    releaseSpace,
    zoomAnnouncement,
    isPanningRef,
    zoomAt,
    resetCamera,
    panCameraBy,
    readClientPoint,
    recentlyPanned,
    minimapOpen,
    toggleMinimap,
  } = nav;

  useEffect(() => {
    aspectCallback.current = onAspectChange;
  }, [onAspectChange]);

  function applyAspect(next: number): void {
    setAspect(next);
    aspectCallback.current?.(next);
  }

  useEffect(() => {
    applyAspect(16 / 9);
    // Reset when a different scene or background is shown.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backgroundKey, scene.id]);

  useEffect(() => {
    if (!maximized) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [maximized]);

  useEffect(() => {
    if (maximized) {
      viewportRef.current?.focus({ preventScroll: true });
    } else if (wasMaximizedRef.current) {
      maximizeButtonRef.current?.focus({ preventScroll: true });
    }
    wasMaximizedRef.current = maximized;
  }, [maximized]);

  useEffect(() => {
    if (!maximized) return;

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key !== 'Escape') return;
      // Let the placement handler cancel placement first.
      if (placingTokenId) return;
      event.preventDefault();
      setMaximized(false);
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [maximized, placingTokenId]);

  useEffect(() => {
    setHoverCell(null);
  }, [placingTokenId, scene.id]);

  useEffect(() => {
    if (panning) setHoverCell(null);
  }, [panning]);

  useEffect(() => {
    if (!placingTokenId) return;

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCancelPlacement?.();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [placingTokenId, onCancelPlacement]);

  function toggleMaximized(): void {
    setMaximized((previous) => !previous);
  }

  function closeMaximized(): void {
    setMaximized(false);
  }

  function handlePanelKeyDown(event: ReactKeyboardEvent<HTMLElement>): void {
    if (!maximized || event.key !== 'Tab') return;

    const panel = panelRef.current;
    if (!panel) return;

    const focusable = [
      ...panel.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      ),
    ].filter(
      (element) =>
        !element.hasAttribute('disabled') && element.getClientRects().length > 0,
    );
    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function handleViewportPointerDownCapture(
    event: ReactPointerEvent<HTMLDivElement>,
  ): void {
    const target = event.target as HTMLElement | null;
    if (target?.closest('button')) return;
    viewportRef.current?.focus({ preventScroll: true });
  }

  function handleViewportKeyDown(
    event: ReactKeyboardEvent<HTMLDivElement>,
  ): void {
    const target = event.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable)
    ) {
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const zoomIn =
      event.key === '+' ||
      event.key === '=' ||
      event.code === 'Equal' ||
      event.code === 'NumpadAdd';
    if (zoomIn) {
      event.preventDefault();
      zoomAt(cameraRef.current.scale * SCENE_KEY_ZOOM_FACTOR);
      return;
    }

    const zoomOut =
      event.key === '-' ||
      event.key === '_' ||
      event.code === 'Minus' ||
      event.code === 'NumpadSubtract';
    if (zoomOut) {
      event.preventDefault();
      zoomAt(cameraRef.current.scale / SCENE_KEY_ZOOM_FACTOR);
      return;
    }

    const reset =
      event.key === '0' ||
      event.key === ')' ||
      event.code === 'Digit0' ||
      event.code === 'Numpad0';
    if (reset) {
      event.preventDefault();
      resetCamera();
      return;
    }

    if (!event.shiftKey && event.key.toLowerCase() === 'm') {
      event.preventDefault();
      toggleMinimap();
      return;
    }

    if (event.code === 'Space') {
      if (target?.closest('button')) return;
      event.preventDefault();
      setSpaceHeld(true);
      return;
    }

    if (
      event.key === 'ArrowUp' ||
      event.key === 'ArrowDown' ||
      event.key === 'ArrowLeft' ||
      event.key === 'ArrowRight'
    ) {
      event.preventDefault();
      if (cameraRef.current.scale <= MIN_SCENE_SCALE) return;

      const viewport = viewportRef.current;
      const step = viewport
        ? Math.max(
            32,
            Math.min(viewport.clientWidth, viewport.clientHeight) * 0.08,
          )
        : 40;
      const deltaX =
        event.key === 'ArrowLeft'
          ? step
          : event.key === 'ArrowRight'
            ? -step
            : 0;
      const deltaY =
        event.key === 'ArrowUp'
          ? step
          : event.key === 'ArrowDown'
            ? -step
            : 0;
      panCameraBy(deltaX, deltaY);
    }
  }

  function handleViewportKeyUp(event: ReactKeyboardEvent<HTMLDivElement>): void {
    if (event.code !== 'Space') return;
    releaseSpace();
  }

  function handleViewportBlur(): void {
    releaseSpace();
  }

  function readPoint(clientX: number, clientY: number): { x: number; y: number } | null {
    const point = readClientPoint(clientX, clientY);
    if (!point) return null;
    return { x: clamp(point.x), y: clamp(point.y) };
  }

  function tokenAt(cell: TokenCell, ignoreId?: string): boolean {
    return scene.tokens.some(
      (token) =>
        token.id !== ignoreId &&
        token.cell?.col === cell.col &&
        token.cell?.row === cell.row,
    );
  }

  const cellPx = geometry
    ? cellScreenWidth(geometry.cellWidth, frameSize.width, camera.scale)
    : MIN_INTERACTIVE_CELL_PX;
  const interactive = !geometry || cellPx >= MIN_INTERACTIVE_CELL_PX;

  function focusToken(token: TokenInfo): void {
    if (!token.cell || !geometry || frameSize.width <= 0 || frameSize.height <= 0) {
      return;
    }
    const targetScale = Math.max(
      cameraRef.current.scale,
      playableScaleForGrid(geometry.cellWidth, frameSize.width),
    );
    commitCamera(
      centerCameraOnPoint(
        cellCenter(geometry, token.cell),
        targetScale,
        frameSize.width,
        frameSize.height,
        viewportSize.width,
        viewportSize.height,
      ),
    );
  }

  function isTokenVisible(token: TokenInfo): boolean {
    if (!token.cell || !geometry || frameRect.width <= 0) return false;
    const center = normalizedToScreen(
      cellCenter(geometry, token.cell),
      camera,
      frameSize.width,
      frameSize.height,
      viewportSize.width,
      viewportSize.height,
    );
    const diameter =
      (tokenDiameterPercent(geometry, tokenShapeForToken(token)) / 100) *
      frameRect.width;
    return isScreenPointVisible(
      center,
      diameter / 2,
      viewportSize.width,
      viewportSize.height,
      48,
    );
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>): void {
    if (isPanningRef.current) return;
    if (!placingTokenId || !geometry || !interactive) {
      setHoverCell(null);
      return;
    }
    const point = readPoint(event.clientX, event.clientY);
    setHoverCell(point ? cellAtPoint(geometry, point.x, point.y) : null);
  }

  function handleFrameClick(event: ReactMouseEvent<HTMLDivElement>): void {
    if (recentlyPanned()) return;
    if (spaceHeld || event.shiftKey) return;
    if (!placingTokenId || !geometry || !onPlaceToken || !interactive) return;
    const point = readPoint(event.clientX, event.clientY);
    if (!point) return;
    const cell = cellAtPoint(geometry, point.x, point.y);
    if (!cell || tokenAt(cell, placingTokenId)) return;
    onPlaceToken(placingTokenId, cell.col, cell.row);
  }

  function handleTokenClick(event: ReactMouseEvent, token: TokenInfo): void {
    event.stopPropagation();
    if (recentlyPanned()) return;
    if (spaceHeld || event.shiftKey) return;
    if (!interactive) {
      focusToken(token);
      return;
    }
    if (!onStartPlacement) return;
    if (placingTokenId === token.id) {
      onCancelPlacement?.();
      return;
    }
    onStartPlacement(token.id);
  }

  const previewHeightCap = maximized
    ? 'calc(100dvh - 200px)'
    : expanded
      ? 'min(800px, calc(100dvh - 180px))'
      : 'min(600px, calc(100dvh - 180px))';
  const ghostOccupied =
    selectedToken && hoverCell ? tokenAt(hoverCell, selectedToken.id) : false;
  const zoomPercent = Math.round(camera.scale * 100);
  const viewportClassName = [
    'scene-preview-viewport',
    camera.scale > MIN_SCENE_SCALE ? 'is-zoomed' : '',
    panning ? 'is-panning' : '',
    spaceHeld && camera.scale > MIN_SCENE_SCALE ? 'is-space-held' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const frameStyle = {
    left: `${frameRect.left}px`,
    top: `${frameRect.top}px`,
    width: `${frameRect.width}px`,
    height: `${frameRect.height}px`,
  } as CSSProperties;
  const visibleTokens = geometry
    ? scene.tokens.filter((token) => token.cell && isTokenVisible(token))
    : [];

  return (
    <>
      {maximized ? (
        <div
          className="scene-preview-backdrop"
          aria-hidden="true"
          onClick={closeMaximized}
        />
      ) : null}

      <section
        ref={panelRef}
        className={maximized ? 'scene-preview-panel is-maximized' : 'scene-preview-panel'}
        role={maximized ? 'dialog' : undefined}
        aria-modal={maximized ? 'true' : undefined}
        aria-labelledby={maximized ? 'scene-preview-title' : undefined}
        onKeyDown={handlePanelKeyDown}
      >
        <div
          ref={viewportRef}
          className={viewportClassName}
          style={{
            width: `min(100%, calc(${previewHeightCap} * ${aspect}))`,
            aspectRatio: String(aspect),
          }}
          tabIndex={0}
          aria-label={`${scene.title} preview viewport`}
          aria-describedby="scene-preview-zoom-help"
          onKeyDown={handleViewportKeyDown}
          onKeyUp={handleViewportKeyUp}
          onBlur={handleViewportBlur}
          onPointerDownCapture={handleViewportPointerDownCapture}
          onPointerDown={nav.handleViewportPointerDown}
          onPointerMove={nav.handleViewportPointerMove}
          onPointerUp={nav.handleViewportPointerUp}
          onPointerCancel={nav.handleViewportPointerCancel}
        >
          <SceneMapCanvas
            background={background}
            aspect={aspect}
            camera={camera}
            frameWidth={frameSize.width}
            frameHeight={frameSize.height}
            viewportWidth={viewportSize.width}
            viewportHeight={viewportSize.height}
            grid={scene.grid}
            showGrid={Boolean(scene.grid)}
            onImageAspectChange={applyAspect}
          />

          <div
            className={[
              'scene-preview-frame',
              placingTokenId ? 'placing-token' : '',
              interactive ? '' : 'is-overview',
            ]
              .filter(Boolean)
              .join(' ')}
            style={frameStyle}
            onPointerMove={handlePointerMove}
            onPointerLeave={() => setHoverCell(null)}
            onClick={handleFrameClick}
          >
            {geometry ? (
              <div className="token-layer">
                {visibleTokens.map((token) => {
                  if (!token.cell) return null;
                  const center = cellCenter(geometry, token.cell);
                  const size = tokenDiameterPercent(
                    geometry,
                    tokenShapeForToken(token),
                  );
                  const selected = placingTokenId === token.id;

                  return (
                    <div
                      className={[
                        'board-token-wrap',
                        selected ? 'selected' : '',
                        token.hidden ? 'is-hidden' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      key={token.id}
                      style={{
                        left: `${center.x * 100}%`,
                        top: `${center.y * 100}%`,
                        width: `${size}%`,
                      }}
                    >
                      <button
                        className="board-token"
                        type="button"
                        title={token.label}
                        aria-label={`${token.label} token`}
                        style={{ '--token-color': token.color } as CSSProperties}
                        onClick={(event) => handleTokenClick(event, token)}
                      >
                        <TokenGlyph
                          shape={tokenShapeForToken(token)}
                          color={token.color}
                          label={tokenInitials(token.label)}
                        />
                      </button>
                    </div>
                  );
                })}

                {selectedToken && hoverCell && interactive ? (
                  <div
                    className={
                      ghostOccupied
                        ? 'board-token-wrap token-ghost token-ghost-invalid'
                        : 'board-token-wrap token-ghost'
                    }
                    style={{
                      left: `${cellCenter(geometry, hoverCell).x * 100}%`,
                      top: `${cellCenter(geometry, hoverCell).y * 100}%`,
                      width: `${tokenDiameterPercent(
                        geometry,
                        tokenShapeForToken(selectedToken),
                      )}%`,
                    }}
                    aria-hidden="true"
                  >
                    <div
                      className="board-token"
                      style={
                        { '--token-color': selectedToken.color } as CSSProperties
                      }
                    >
                      <TokenGlyph
                        shape={tokenShapeForToken(selectedToken)}
                        color={selectedToken.color}
                        label={tokenInitials(selectedToken.label)}
                      />
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>

          {!interactive ? (
            <div className="scene-preview-hint is-overview">
              Overview — zoom in to edit the scene
            </div>
          ) : selectedToken ? (
            <div className="scene-preview-hint">
              Click a square to place {selectedToken.label}. Escape cancels.
            </div>
          ) : null}

          {minimapOpen ? (
            <SceneMinimap
              background={background}
              aspect={aspect}
              camera={camera}
              frameWidth={frameSize.width}
              frameHeight={frameSize.height}
              viewportWidth={viewportSize.width}
              viewportHeight={viewportSize.height}
              geometry={geometry}
              tokens={scene.tokens}
              onCameraChange={commitCamera}
            />
          ) : null}

          <SceneNavigationControls
            zoomPercent={zoomPercent}
            canZoomIn={nav.canZoomIn}
            canZoomOut={nav.canZoomOut}
            onZoomIn={() =>
              zoomAt(cameraRef.current.scale * SCENE_KEY_ZOOM_FACTOR)
            }
            onZoomOut={() =>
              zoomAt(cameraRef.current.scale / SCENE_KEY_ZOOM_FACTOR)
            }
            onFit={resetCamera}
            minimapOpen={minimapOpen}
            onToggleMinimap={toggleMinimap}
          />
        </div>

        <p id="scene-preview-zoom-help" className="sr-only">
          Click the scene to focus it, then use the mouse wheel or plus and minus
          to zoom. Drag to pan, press 0 to fit the scene, M to toggle the
          minimap, and use the arrow keys to pan when zoomed.
        </p>

        <span className="sr-only" aria-live="polite">
          {zoomAnnouncement}
        </span>

        <div className="scene-preview-meta">
          <div>
            <span className="eyebrow">Preview</span>
            <h2 id="scene-preview-title">{scene.title}</h2>
          </div>
          <button
            ref={maximizeButtonRef}
            className="button ghost small scene-preview-maximize"
            type="button"
            aria-haspopup="dialog"
            aria-expanded={maximized}
            aria-label={maximized ? 'Restore preview size' : 'Maximize preview'}
            title={maximized ? 'Restore preview size' : 'Maximize preview'}
            onClick={toggleMaximized}
          >
            {maximized ? (
              <CornersIn size={14} weight="bold" aria-hidden="true" />
            ) : (
              <CornersOut size={14} weight="bold" aria-hidden="true" />
            )}
            {maximized ? 'Restore' : 'Maximize'}
          </button>
        </div>
      </section>
    </>
  );
}
