import type { PointerEvent as ReactPointerEvent } from 'react';
import type { GridGeometry } from '../../shared/grid';
import type { SceneBackground, TokenInfo } from '../../shared/types';
import {
  centerCameraOnPoint,
  frameScreenRect,
  type SceneCamera,
} from '../lib/sceneCamera';

interface SceneMinimapProps {
  background: SceneBackground;
  aspect: number;
  camera: SceneCamera;
  frameWidth: number;
  frameHeight: number;
  viewportWidth: number;
  viewportHeight: number;
  geometry: GridGeometry | null;
  tokens: TokenInfo[];
  onCameraChange: (camera: SceneCamera) => void;
}

function clampPercent(value: number): number {
  return Math.min(100, Math.max(0, value));
}

export function SceneMinimap({
  background,
  aspect,
  camera,
  frameWidth,
  frameHeight,
  viewportWidth,
  viewportHeight,
  geometry,
  tokens,
  onCameraChange,
}: SceneMinimapProps) {
  const rect = frameScreenRect(
    camera,
    frameWidth,
    frameHeight,
    viewportWidth,
    viewportHeight,
  );
  const visibleLeft = Math.max(rect.left, 0);
  const visibleTop = Math.max(rect.top, 0);
  const visibleRight = Math.min(rect.left + rect.width, viewportWidth);
  const visibleBottom = Math.min(rect.top + rect.height, viewportHeight);
  const viewportStyle =
    rect.width > 0 && rect.height > 0
      ? {
          left: `${clampPercent(((visibleLeft - rect.left) / rect.width) * 100)}%`,
          top: `${clampPercent(((visibleTop - rect.top) / rect.height) * 100)}%`,
          width: `${clampPercent(((visibleRight - visibleLeft) / rect.width) * 100)}%`,
          height: `${clampPercent(((visibleBottom - visibleTop) / rect.height) * 100)}%`,
        }
      : { left: '0%', top: '0%', width: '100%', height: '100%' };

  function updateFromPointer(event: ReactPointerEvent<HTMLDivElement>): void {
    if (frameWidth <= 0 || frameHeight <= 0) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (bounds.width <= 0 || bounds.height <= 0) return;
    const x = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width));
    const y = Math.min(1, Math.max(0, (event.clientY - bounds.top) / bounds.height));
    onCameraChange(
      centerCameraOnPoint(
        { x, y },
        camera.scale,
        frameWidth,
        frameHeight,
        viewportWidth,
        viewportHeight,
      ),
    );
  }

  return (
    <div
      className="scene-minimap-shell"
      onPointerDown={(event) => event.stopPropagation()}
    >
      <div
        className="scene-minimap"
        style={{
          aspectRatio: String(aspect),
          width: aspect < 1 ? 'clamp(96px, 12vw, 128px)' : 'clamp(140px, 18vw, 184px)',
        }}
        role="group"
        aria-label="Scene minimap. Click or drag to move the scene view."
        onPointerDown={(event) => {
          event.preventDefault();
          event.stopPropagation();
          try {
            event.currentTarget.setPointerCapture(event.pointerId);
          } catch {
            // Synthetic events may not have an active pointer to capture.
          }
          updateFromPointer(event);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            updateFromPointer(event);
          }
        }}
        onPointerUp={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
          }
        }}
        onPointerCancel={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
          }
        }}
      >
        {background.type === 'upload' ? (
          <img src={background.url} alt="" draggable={false} />
        ) : (
          <div className={`scene-minimap-preset preset-${background.preset}`} />
        )}

        {geometry
          ? tokens.map((token) => {
              if (!token.cell || token.hidden) return null;
              const x =
                ((geometry.offsetX + token.cell.col + 0.5) * geometry.cellWidth) *
                100;
              const y =
                ((geometry.offsetY + token.cell.row + 0.5) * geometry.cellHeight) *
                100;
              return (
                <span
                  key={token.id}
                  className="scene-minimap-token"
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    background: token.color,
                  }}
                  title={token.label}
                />
              );
            })
          : null}

        <div className="scene-minimap-viewport" style={viewportStyle} />
      </div>
    </div>
  );
}
