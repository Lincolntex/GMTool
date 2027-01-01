import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import type { Socket } from 'socket.io-client';
import {
  cellAtPoint,
  cellCenter,
  gridGeometry,
  tokenDiameterPercent,
} from '../../shared/grid';
import type {
  PingInfo,
  PointerInfo,
  PublicRoom,
  Role,
  TokenCell,
  TokenInfo,
  TokenShape,
} from '../../shared/types';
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
import { CharacterTokenFace } from './CharacterTokenFace';
import { RestWindow } from './RestWindow';
import { SceneMapCanvas } from './SceneMapCanvas';
import { SceneMinimap } from './SceneMinimap';
import { SceneNavigationControls } from './SceneNavigationControls';
import { ShapeIcon, TokenGlyph } from './ShapeIcon';

export interface LocalTokenPing {
  id: string;
  tokenId: string;
  cell: TokenCell;
  color: string;
  shape: TokenShape;
}

interface SceneStageProps {
  room: PublicRoom;
  socket: Socket | null;
  pointers: Record<string, PointerInfo>;
  pings: PingInfo[];
  localPing?: LocalTokenPing | null;
  role: Role;
  selfId: string | null;
  placingTokenId: string | null;
  onStartPlacement: (tokenId: string) => void;
  onCancelPlacement: () => void;
  onPlaceToken: (tokenId: string, col: number, row: number) => void;
  onUnplaceToken: (tokenId: string) => void;
}

interface DragState {
  pointerId: number;
  startX: number;
  startY: number;
  moved: boolean;
  startedAt: number;
  lastSentAt: number;
}

function clamp(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function SceneStage({
  room,
  socket,
  pointers,
  pings,
  localPing = null,
  role,
  selfId,
  placingTokenId,
  onStartPlacement,
  onCancelPlacement,
  onPlaceToken,
  onUnplaceToken,
}: SceneStageProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const [aspect, setAspect] = useState(16 / 9);
  const [hoverCell, setHoverCell] = useState<TokenCell | null>(null);
  const [sceneMaximized, setSceneMaximized] = useState(false);
  const [followTokenId, setFollowTokenId] = useState<string | null>(null);
  const background = room.scene.background;
  const backgroundKey =
    background.type === 'upload' ? background.url : background.preset;
  const geometry = gridGeometry(room.scene.grid, aspect);
  const tokens =
    role === 'gm' ? room.tokens : room.tokens.filter((token) => !token.hidden);
  const selectedToken = placingTokenId
    ? tokens.find((token) => token.id === placingTokenId) ?? null
    : null;
  const movementLocked = role === 'player' && room.spotlight === 'gm';
  const selfToken =
    role === 'player'
      ? room.tokens.find(
          (token) => token.kind === 'player' && token.ownerId === selfId,
        ) ?? null
      : null;

  const nav = useSceneNavigation({
    viewportRef,
    aspect,
    backgroundKey,
    sceneKey: `${room.id}:${room.activeSceneIndex}`,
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
    sceneFocused,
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

  function characterForToken(token: TokenInfo) {
    if (token.kind !== 'player' || !token.ownerId) return null;
    return (
      room.participants.find(
        (participant) => participant.id === token.ownerId,
      )?.character ?? null
    );
  }

  function tokenFace(token: TokenInfo) {
    if (token.kind !== 'player') {
      return (
        <TokenGlyph
          shape={tokenShapeForToken(token)}
          color={token.color}
          label={tokenInitials(token.label)}
        />
      );
    }

    const character = characterForToken(token);
    return (
      <CharacterTokenFace
        shape={tokenShapeForToken(token)}
        color={token.color}
        name={character?.name ?? token.label}
        imageUrl={character?.imageUrl ?? null}
      />
    );
  }

  function applyAspect(next: number): void {
    setAspect(next);
  }

  useLayoutEffect(() => {
    setAspect(16 / 9);
    setHoverCell(null);
  }, [backgroundKey, room.activeSceneIndex]);

  useEffect(() => {
    setHoverCell(null);
    setFollowTokenId(null);
  }, [placingTokenId, room.activeSceneIndex]);

  useEffect(() => {
    if (panning) setHoverCell(null);
  }, [panning]);

  useEffect(() => {
    if (!sceneMaximized) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [sceneMaximized]);

  useEffect(() => {
    if (!sceneMaximized) return;
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key !== 'Escape') return;
      if (placingTokenId) return;
      event.preventDefault();
      setSceneMaximized(false);
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [placingTokenId, sceneMaximized]);

  const cellPx = geometry
    ? cellScreenWidth(geometry.cellWidth, frameSize.width, camera.scale)
    : MIN_INTERACTIVE_CELL_PX;
  const interactive = !geometry || cellPx >= MIN_INTERACTIVE_CELL_PX;

  const followingToken = Boolean(selfToken && followTokenId === selfToken.id);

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

  function handleCenterToken(): void {
    if (!selfToken || !selfToken.cell || !geometry) return;
    if (followingToken) {
      setFollowTokenId(null);
      return;
    }
    focusToken(selfToken);
    setFollowTokenId(selfToken.id);
  }

  useEffect(() => {
    if (!followTokenId) return;
    const token = room.tokens.find((candidate) => candidate.id === followTokenId);
    if (!token?.cell || !geometry) return;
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
    // Only recenter when the followed token cell, scene geometry, or frame changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    commitCamera,
    followTokenId,
    frameSize.height,
    frameSize.width,
    geometry?.cellHeight,
    geometry?.cellWidth,
    geometry?.offsetX,
    geometry?.offsetY,
    selfToken?.cell?.col,
    selfToken?.cell?.row,
    viewportSize.height,
    viewportSize.width,
  ]);

  useEffect(() => {
    const tokenId: string = placingTokenId ?? '';
    if (!tokenId) return;

    function handleKeyDown(event: KeyboardEvent): void {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === 'Escape') {
        event.preventDefault();
        onCancelPlacement();
        return;
      }

      if (event.key === 'Backspace' || event.key === 'Delete') {
        event.preventDefault();
        if (!movementLocked && selectedToken?.cell && interactive) {
          onUnplaceToken(tokenId);
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    interactive,
    placingTokenId,
    selectedToken?.cell,
    movementLocked,
    onCancelPlacement,
    onUnplaceToken,
  ]);

  function readPoint(
    clientX: number,
    clientY: number,
  ): { x: number; y: number } | null {
    const point = readClientPoint(clientX, clientY);
    if (!point) return null;
    return { x: clamp(point.x), y: clamp(point.y) };
  }

  function tokenAt(
    cell: TokenCell,
    ignoreId?: string,
    ignoreHidden = false,
  ): TokenInfo | null {
    return (
      tokens.find(
        (token) =>
          token.id !== ignoreId &&
          token.cell?.col === cell.col &&
          token.cell?.row === cell.row &&
          (!ignoreHidden || !token.hidden),
      ) ?? null
    );
  }

  function finishPointer(
    event?: ReactPointerEvent<HTMLDivElement>,
    allowPing = true,
  ): void {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    socket?.emit('pointer:end');

    if (
      allowPing &&
      event &&
      !drag.moved &&
      performance.now() - drag.startedAt < 500
    ) {
      const point = readPoint(event.clientX, event.clientY);
      if (point) socket?.emit('pointer:ping', point);
    }

    try {
      if (event?.currentTarget.hasPointerCapture(drag.pointerId)) {
        event.currentTarget.releasePointerCapture(drag.pointerId);
      }
    } catch {
      // The browser may have already released capture.
    }
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>): void {
    if (!event.shiftKey || event.button !== 0) return;
    const point = readPoint(event.clientX, event.clientY);
    if (!point) return;

    event.preventDefault();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Synthetic events and some browsers may not have an active pointer to capture.
    }
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
      startedAt: performance.now(),
      lastSentAt: performance.now(),
    };
    socket?.emit('pointer:move', point);
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>): void {
    if (isPanningRef.current) return;

    if (placingTokenId && geometry && interactive) {
      const point = readPoint(event.clientX, event.clientY);
      setHoverCell(point ? cellAtPoint(geometry, point.x, point.y) : null);
    } else if (hoverCell) {
      setHoverCell(null);
    }

    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    if (!event.shiftKey) {
      finishPointer(undefined, false);
      return;
    }

    if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 5) {
      drag.moved = true;
    }

    const now = performance.now();
    if (now - drag.lastSentAt < 50) return;
    drag.lastSentAt = now;

    const point = readPoint(event.clientX, event.clientY);
    if (point) socket?.emit('pointer:move', point);
  }

  function handlePointerUp(event: ReactPointerEvent<HTMLDivElement>): void {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    finishPointer(event, true);
  }

  function handleViewportPointerDownCapture(
    event: ReactPointerEvent<HTMLDivElement>,
  ): void {
    const target = event.target as HTMLElement | null;
    if (target?.closest('button')) return;
    viewportRef.current?.focus({ preventScroll: true });
  }

  function handleSceneKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void {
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

    if (!event.shiftKey && event.key.toLowerCase() === 'h') {
      if (selfToken) {
        event.preventDefault();
        handleCenterToken();
      }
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

  function handleSceneKeyUp(event: ReactKeyboardEvent<HTMLDivElement>): void {
    if (event.code !== 'Space') return;
    releaseSpace();
  }

  function handleSceneBlur(): void {
    releaseSpace();
  }

  function handleFrameClick(event: ReactMouseEvent<HTMLDivElement>): void {
    if (movementLocked) return;
    if (recentlyPanned()) return;
    if (!placingTokenId || !geometry || event.shiftKey || !interactive) return;
    const point = readPoint(event.clientX, event.clientY);
    if (!point) return;
    const cell = cellAtPoint(geometry, point.x, point.y);
    if (!cell) return;
    if (tokenAt(cell, placingTokenId, selectedToken?.kind === 'player')) return;
    onPlaceToken(placingTokenId, cell.col, cell.row);
  }

  function handleTokenClick(event: ReactMouseEvent, token: TokenInfo): void {
    event.stopPropagation();
    if (movementLocked) return;
    if (recentlyPanned()) return;
    if (event.shiftKey) return;
    if (!interactive) {
      focusToken(token);
      return;
    }
    if (role === 'player' && token.ownerId !== selfId) return;
    if (placingTokenId === token.id) {
      onCancelPlacement();
      return;
    }
    onStartPlacement(token.id);
  }

  const showGrid =
    Boolean(room.scene.grid) &&
    (room.gridVisible || Boolean(placingTokenId));
  const ghostOccupied =
    selectedToken && hoverCell
      ? Boolean(
          tokenAt(hoverCell, selectedToken.id, selectedToken.kind === 'player'),
        )
      : false;
  const zoomPercent = Math.round(camera.scale * 100);
  const viewportClassName = [
    'scene-viewport',
    camera.scale > MIN_SCENE_SCALE ? 'is-zoomed' : '',
    panning ? 'is-panning' : '',
    spaceHeld && camera.scale > MIN_SCENE_SCALE ? 'is-space-held' : '',
    sceneFocused ? 'is-focused' : '',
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
    ? tokens.filter((token) => token.cell && isTokenVisible(token))
    : [];

  function isNormalizedVisible(point: { x: number; y: number }): boolean {
    if (viewportSize.width <= 0 || viewportSize.height <= 0) return false;
    const screen = normalizedToScreen(
      point,
      camera,
      frameSize.width,
      frameSize.height,
      viewportSize.width,
      viewportSize.height,
    );
    return isScreenPointVisible(
      screen,
      0,
      viewportSize.width,
      viewportSize.height,
      96,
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

  return (
    <section className="scene-panel">
      <div
        className={
          sceneMaximized ? 'scene-stage is-maximized' : 'scene-stage'
        }
        onKeyDown={handleSceneKeyDown}
        onKeyUp={handleSceneKeyUp}
      >
        <div
          className={
            background.type === 'upload'
              ? 'scene-backdrop scene-backdrop-image'
              : `scene-backdrop preset-${background.preset}`
          }
          style={
            background.type === 'upload'
              ? { backgroundImage: `url(${background.url})` }
              : undefined
          }
          aria-hidden="true"
        />

        <div
          ref={viewportRef}
          className={viewportClassName}
          tabIndex={0}
          aria-label={`${room.scene.title} scene viewport`}
          aria-describedby="scene-zoom-help"
          onPointerDownCapture={handleViewportPointerDownCapture}
          onPointerDown={nav.handleViewportPointerDown}
          onPointerMove={nav.handleViewportPointerMove}
          onPointerUp={nav.handleViewportPointerUp}
          onPointerCancel={nav.handleViewportPointerCancel}
          onBlur={handleSceneBlur}
        >
          <SceneMapCanvas
            background={background}
            aspect={aspect}
            camera={camera}
            frameWidth={frameSize.width}
            frameHeight={frameSize.height}
            viewportWidth={viewportSize.width}
            viewportHeight={viewportSize.height}
            grid={room.scene.grid}
            showGrid={showGrid}
            faint={!room.gridVisible}
            onImageAspectChange={applyAspect}
          />

          <div
            className={[
              'scene-frame',
              placingTokenId ? 'placing-token' : '',
              interactive ? '' : 'is-overview',
            ]
              .filter(Boolean)
              .join(' ')}
            style={frameStyle}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={() => setHoverCell(null)}
            onPointerCancel={(event) => finishPointer(event, false)}
            onClick={handleFrameClick}
            aria-label={`Scene: ${room.scene.title}`}
          >
            {role === 'player' ? (
              <div
                className={
                  movementLocked
                    ? 'scene-spotlight-tint is-visible'
                    : 'scene-spotlight-tint'
                }
                aria-hidden="true"
              />
            ) : null}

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
                  const lockedForPlayer =
                    movementLocked && token.ownerId === selfId;
                  const controllable =
                    role === 'gm' ||
                    (!lockedForPlayer && token.ownerId === selfId);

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
                        className={
                          controllable
                            ? 'board-token'
                            : 'board-token board-token-locked'
                        }
                        type="button"
                        title={
                          lockedForPlayer
                            ? `${token.label} — GM spotlight: movement paused`
                            : token.label
                        }
                        aria-label={
                          lockedForPlayer
                            ? `${token.label} token, movement paused`
                            : `${token.label} token`
                        }
                        aria-disabled={lockedForPlayer || undefined}
                        style={{ '--token-color': token.color } as CSSProperties}
                        onClick={(event) => handleTokenClick(event, token)}
                      >
                        {tokenFace(token)}
                      </button>

                      {selected &&
                      token.cell &&
                      !movementLocked &&
                      interactive ? (
                        <button
                          className="token-remove"
                          type="button"
                          aria-label={`Remove ${token.label} from the scene`}
                          title="Remove from scene (Delete)"
                          onClick={(event) => {
                            event.stopPropagation();
                            onUnplaceToken(token.id);
                          }}
                        >
                          ×
                        </button>
                      ) : null}
                    </div>
                  );
                })}

                {selectedToken && hoverCell && geometry && interactive ? (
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
                      {tokenFace(selectedToken)}
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}

            <div className="pointer-layer" aria-hidden="true">
              {Object.values(pointers)
                .filter((pointer) => isNormalizedVisible(pointer))
                .map((pointer) => (
                  <div
                    key={pointer.participantId}
                    className={
                      pointer.participantId === 'gm'
                        ? 'pointer pointer-gm'
                        : 'pointer'
                    }
                    style={
                      {
                        left: `${pointer.x * 100}%`,
                        top: `${pointer.y * 100}%`,
                        '--pointer-color': pointer.color,
                      } as CSSProperties
                    }
                  >
                    {pointer.participantId === 'gm' ? (
                      <span className="pointer-gm-shape">
                        <ShapeIcon
                          shape="triangle-down"
                          color={pointer.color}
                          strokeWidth={2.5}
                        />
                      </span>
                    ) : (
                      <span className="pointer-dot" />
                    )}
                    <span className="pointer-label">{pointer.name}</span>
                  </div>
                ))}

              {pings
                .filter((ping) => isNormalizedVisible(ping))
                .map((ping) =>
                  ping.participantId === 'gm' ? (
                    <span
                      key={ping.id}
                      className="ping ping-gm-triangle"
                      style={{
                        left: `${ping.x * 100}%`,
                        top: `${ping.y * 100}%`,
                      }}
                    >
                      <svg viewBox="0 0 100 100" aria-hidden="true">
                        <polygon
                          points="50,94 6,10 94,10"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={7}
                          strokeLinejoin="round"
                          vectorEffect="non-scaling-stroke"
                        />
                      </svg>
                    </span>
                  ) : (
                    <span
                      key={ping.id}
                      className="ping ping-shape"
                      style={
                        {
                          left: `${ping.x * 100}%`,
                          top: `${ping.y * 100}%`,
                          '--pointer-color': ping.color,
                        } as CSSProperties
                      }
                    >
                      <ShapeIcon
                        shape={ping.shape ?? 'circle'}
                        color={ping.color}
                        filled={false}
                        strokeWidth={3}
                        className="ping-shape-icon"
                      />
                    </span>
                  ),
                )}

              {localPing && geometry ? (
                <span
                  key={localPing.id}
                  className="ping ping-shape ping-local"
                  style={
                    {
                      left: `${cellCenter(geometry, localPing.cell).x * 100}%`,
                      top: `${cellCenter(geometry, localPing.cell).y * 100}%`,
                      '--pointer-color': localPing.color,
                    } as CSSProperties
                  }
                >
                  <ShapeIcon
                    shape={localPing.shape}
                    color={localPing.color}
                    filled={false}
                    strokeWidth={3}
                    className="ping-shape-icon"
                  />
                </span>
              ) : null}
            </div>
          </div>

          {!interactive ? (
            <div className="scene-preview-hint is-overview">
              Overview — zoom in to move tokens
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
              tokens={tokens}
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
            followingToken={followingToken}
            onCenterToken={selfToken ? handleCenterToken : undefined}
            centerTokenDisabled={!selfToken?.cell}
            maximized={sceneMaximized}
            onToggleMaximize={() => setSceneMaximized((current) => !current)}
          />
        </div>

        <p id="scene-zoom-help" className="sr-only">
          Click the scene to focus it, then use the mouse wheel or plus and minus
          to zoom. Drag to pan, press 0 to fit the scene, M to toggle the
          minimap, H to center and follow your token, and use the arrow keys to
          pan when zoomed.
        </p>

        {room.rest ? <RestWindow /> : null}

        <span className="sr-only" aria-live="polite">
          {zoomAnnouncement}
        </span>
      </div>
    </section>
  );
}
