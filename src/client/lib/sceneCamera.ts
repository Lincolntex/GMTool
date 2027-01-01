export interface SceneCamera {
  scale: number;
  x: number;
  y: number;
}

export interface SceneViewportRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface ScenePoint {
  x: number;
  y: number;
}

export const MIN_SCENE_SCALE = 1;
export const MAX_SCENE_SCALE = 8;
export const SCENE_KEY_ZOOM_FACTOR = 1.15;
export const SCENE_WHEEL_SENSITIVITY = 0.0015;

export function createDefaultCamera(): SceneCamera {
  return { scale: MIN_SCENE_SCALE, x: 0, y: 0 };
}

export function clampSceneScale(scale: number): number {
  if (!Number.isFinite(scale)) return MIN_SCENE_SCALE;
  return Math.min(MAX_SCENE_SCALE, Math.max(MIN_SCENE_SCALE, scale));
}

function clampPan(
  pan: number,
  frameSize: number,
  viewportSize: number,
  scale: number,
): number {
  if (!(frameSize > 0) || !(viewportSize > 0)) return 0;

  const scaledSize = frameSize * scale;
  if (scaledSize <= viewportSize) return 0;

  const limit = (scaledSize - viewportSize) / 2;
  return Math.min(limit, Math.max(-limit, pan));
}

export function clampSceneCamera(
  camera: SceneCamera,
  frameWidth: number,
  frameHeight: number,
  viewportWidth: number,
  viewportHeight: number,
): SceneCamera {
  const scale = clampSceneScale(camera.scale);
  const x = clampPan(camera.x, frameWidth, viewportWidth, scale);
  const y = clampPan(camera.y, frameHeight, viewportHeight, scale);

  if (scale === camera.scale && x === camera.x && y === camera.y) {
    return camera;
  }

  return { scale, x, y };
}

export function zoomSceneCamera(
  camera: SceneCamera,
  targetScale: number,
  anchor: ScenePoint,
  viewport: SceneViewportRect,
  frameWidth: number,
  frameHeight: number,
): SceneCamera {
  const scale = clampSceneScale(targetScale);

  if (
    frameWidth <= 0 ||
    frameHeight <= 0 ||
    viewport.width <= 0 ||
    viewport.height <= 0
  ) {
    return clampSceneCamera(
      { ...camera, scale },
      frameWidth,
      frameHeight,
      viewport.width,
      viewport.height,
    );
  }

  if (scale === camera.scale) return camera;

  const centerX = viewport.left + viewport.width / 2;
  const centerY = viewport.top + viewport.height / 2;
  const anchorX = (anchor.x - centerX - camera.x) / (frameWidth * camera.scale) + 0.5;
  const anchorY = (anchor.y - centerY - camera.y) / (frameHeight * camera.scale) + 0.5;

  return clampSceneCamera(
    {
      scale,
      x: anchor.x - centerX - (anchorX - 0.5) * frameWidth * scale,
      y: anchor.y - centerY - (anchorY - 0.5) * frameHeight * scale,
    },
    frameWidth,
    frameHeight,
    viewport.width,
    viewport.height,
  );
}

export function panSceneCamera(
  camera: SceneCamera,
  deltaX: number,
  deltaY: number,
  frameWidth: number,
  frameHeight: number,
  viewportWidth: number,
  viewportHeight: number,
): SceneCamera {
  return clampSceneCamera(
    {
      scale: camera.scale,
      x: camera.x + deltaX,
      y: camera.y + deltaY,
    },
    frameWidth,
    frameHeight,
    viewportWidth,
    viewportHeight,
  );
}

export const MIN_INTERACTIVE_CELL_PX = 24;
export const PLAYABLE_CELL_PX = 28;

export interface SceneFrameSize {
  width: number;
  height: number;
}

export interface SceneScreenRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface SceneScreenPoint {
  x: number;
  y: number;
}

/**
 * Largest frame that fits inside the viewport while preserving scene aspect.
 */
export function fitSceneFrame(
  viewportWidth: number,
  viewportHeight: number,
  aspect: number,
): SceneFrameSize {
  const safeAspect = Number.isFinite(aspect) && aspect > 0 ? aspect : 16 / 9;
  if (viewportWidth <= 0 || viewportHeight <= 0) {
    return { width: 0, height: 0 };
  }
  let width = viewportWidth;
  let height = width / safeAspect;
  if (height > viewportHeight) {
    height = viewportHeight;
    width = height * safeAspect;
  }
  return {
    width: Math.max(0, Math.floor(width)),
    height: Math.max(0, Math.floor(height)),
  };
}

/**
 * Screen-space bounds of the scene frame inside its viewport.
 */
export function frameScreenRect(
  camera: SceneCamera,
  frameWidth: number,
  frameHeight: number,
  viewportWidth: number,
  viewportHeight: number,
): SceneScreenRect {
  const width = frameWidth * camera.scale;
  const height = frameHeight * camera.scale;
  return {
    left: (viewportWidth - width) / 2 + camera.x,
    top: (viewportHeight - height) / 2 + camera.y,
    width,
    height,
  };
}

/**
 * Converts a normalized scene point (0..1 on each axis) to viewport CSS pixels.
 */
export function normalizedToScreen(
  point: { x: number; y: number },
  camera: SceneCamera,
  frameWidth: number,
  frameHeight: number,
  viewportWidth: number,
  viewportHeight: number,
): SceneScreenPoint {
  const rect = frameScreenRect(
    camera,
    frameWidth,
    frameHeight,
    viewportWidth,
    viewportHeight,
  );
  return {
    x: rect.left + point.x * rect.width,
    y: rect.top + point.y * rect.height,
  };
}

/**
 * Converts a client point into normalized scene coordinates using the actual
 * rendered frame bounds. Returns null when the frame has no measurable size.
 */
export function clientPointToNormalized(
  clientX: number,
  clientY: number,
  viewportRect: { left: number; top: number; width: number; height: number },
  camera: SceneCamera,
  frameWidth: number,
  frameHeight: number,
): { x: number; y: number } | null {
  const rect = frameScreenRect(
    camera,
    frameWidth,
    frameHeight,
    viewportRect.width,
    viewportRect.height,
  );
  if (
    viewportRect.width <= 0 ||
    viewportRect.height <= 0 ||
    rect.width <= 0 ||
    rect.height <= 0
  ) {
    return null;
  }
  return {
    x: (clientX - viewportRect.left - rect.left) / rect.width,
    y: (clientY - viewportRect.top - rect.top) / rect.height,
  };
}

export function cellScreenWidth(
  cellWidthFraction: number,
  frameWidth: number,
  scale: number,
): number {
  return cellWidthFraction * frameWidth * scale;
}

export function tokenScreenDiameter(
  geometry: { cellWidth: number },
  frameWidth: number,
  scale: number,
  diameterRatio: number,
): number {
  return geometry.cellWidth * diameterRatio * frameWidth * scale;
}

export function isScreenPointVisible(
  point: SceneScreenPoint,
  radius: number,
  viewportWidth: number,
  viewportHeight: number,
  margin = 0,
): boolean {
  return (
    point.x + radius >= -margin &&
    point.x - radius <= viewportWidth + margin &&
    point.y + radius >= -margin &&
    point.y - radius <= viewportHeight + margin
  );
}

export function centerCameraOnPoint(
  point: { x: number; y: number },
  scale: number,
  frameWidth: number,
  frameHeight: number,
  viewportWidth: number,
  viewportHeight: number,
): SceneCamera {
  const clampedScale = clampSceneScale(scale);
  return clampSceneCamera(
    {
      scale: clampedScale,
      x: -(point.x - 0.5) * frameWidth * clampedScale,
      y: -(point.y - 0.5) * frameHeight * clampedScale,
    },
    frameWidth,
    frameHeight,
    viewportWidth,
    viewportHeight,
  );
}

export function playableScaleForGrid(
  cellWidthFraction: number,
  frameWidth: number,
  targetCellPx = PLAYABLE_CELL_PX,
): number {
  if (cellWidthFraction <= 0 || frameWidth <= 0) return MIN_SCENE_SCALE;
  return clampSceneScale(targetCellPx / (cellWidthFraction * frameWidth));
}
