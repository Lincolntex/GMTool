import {
  CornersIn,
  CornersOut,
  Crosshair,
  MapTrifold,
  Minus,
  Plus,
} from '@phosphor-icons/react';

interface SceneNavigationControlsProps {
  zoomPercent: number;
  canZoomIn: boolean;
  canZoomOut: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFit: () => void;
  minimapOpen: boolean;
  onToggleMinimap: () => void;
  followingToken?: boolean;
  onCenterToken?: () => void;
  centerTokenDisabled?: boolean;
  maximized?: boolean;
  onToggleMaximize?: () => void;
}

export function SceneNavigationControls({
  zoomPercent,
  canZoomIn,
  canZoomOut,
  onZoomIn,
  onZoomOut,
  onFit,
  minimapOpen,
  onToggleMinimap,
  followingToken = false,
  onCenterToken,
  centerTokenDisabled = false,
  maximized = false,
  onToggleMaximize,
}: SceneNavigationControlsProps) {
  return (
    <div className="scene-zoom-controls" role="group" aria-label="Scene navigation">
      {onCenterToken ? (
        <button
          className={
            followingToken
              ? 'scene-zoom-button scene-control-icon is-active'
              : 'scene-zoom-button scene-control-icon'
          }
          type="button"
          aria-label={
            followingToken
              ? 'Stop following my token'
              : 'Center on and follow my token'
          }
          aria-pressed={followingToken}
          title="Center/follow my token (H)"
          disabled={centerTokenDisabled}
          onClick={onCenterToken}
        >
          <Crosshair
            size={15}
            weight={followingToken ? 'fill' : 'regular'}
            aria-hidden="true"
          />
        </button>
      ) : null}

      <button
        className={
          minimapOpen
            ? 'scene-zoom-button scene-control-icon is-active'
            : 'scene-zoom-button scene-control-icon'
        }
        type="button"
        aria-label={minimapOpen ? 'Hide minimap' : 'Show minimap'}
        aria-pressed={minimapOpen}
        title="Toggle minimap (M)"
        onClick={onToggleMinimap}
      >
        <MapTrifold size={15} aria-hidden="true" />
      </button>

      <button
        className="scene-zoom-button"
        type="button"
        aria-label="Zoom out"
        title="Zoom out (-)"
        disabled={!canZoomOut}
        onClick={onZoomOut}
      >
        <Minus size={14} weight="bold" aria-hidden="true" />
      </button>

      <button
        className="scene-zoom-level"
        type="button"
        aria-label={`Fit scene, currently ${zoomPercent}%`}
        title="Fit scene (0)"
        onClick={onFit}
      >
        {zoomPercent}%
      </button>

      <button
        className="scene-zoom-button"
        type="button"
        aria-label="Zoom in"
        title="Zoom in (+)"
        disabled={!canZoomIn}
        onClick={onZoomIn}
      >
        <Plus size={14} weight="bold" aria-hidden="true" />
      </button>

      <button
        className="scene-zoom-fit"
        type="button"
        aria-label="Fit scene to view"
        title="Fit scene (0)"
        onClick={onFit}
      >
        Fit
      </button>

      {onToggleMaximize ? (
        <button
          className="scene-zoom-button scene-control-icon"
          type="button"
          aria-label={maximized ? 'Exit fullscreen scene' : 'Fullscreen scene'}
          aria-pressed={maximized}
          title={maximized ? 'Exit fullscreen (Escape)' : 'Fullscreen scene'}
          onClick={onToggleMaximize}
        >
          {maximized ? (
            <CornersIn size={15} aria-hidden="true" />
          ) : (
            <CornersOut size={15} aria-hidden="true" />
          )}
        </button>
      ) : null}
    </div>
  );
}
