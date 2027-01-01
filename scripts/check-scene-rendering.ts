import assert from 'node:assert/strict';
import {
  MAX_SCENE_SCALE,
  MIN_INTERACTIVE_CELL_PX,
  MIN_SCENE_SCALE,
  cellScreenWidth,
  centerCameraOnPoint,
  clientPointToNormalized,
  fitSceneFrame,
  frameScreenRect,
  isScreenPointVisible,
  normalizedToScreen,
  playableScaleForGrid,
  zoomSceneCamera,
} from '../src/client/lib/sceneCamera';
import { cellCenter, gridGeometry } from '../src/shared/grid';

const aspect = 42 / 60;
const frame = fitSceneFrame(840, 900, aspect);
assert.equal(frame.width, 630);
assert.equal(frame.height, 900);

const geometry = gridGeometry(
  { cellsAcross: 42, offsetX: 0, offsetY: 0, aspect },
  aspect,
);
assert.ok(geometry);
assert.equal(Math.round(geometry.rows), 60);
assert.ok(Math.abs(geometry.cellWidth - 1 / 42) < 1e-9);

const fitCellPx = cellScreenWidth(geometry.cellWidth, frame.width, 1);
assert.ok(fitCellPx < MIN_INTERACTIVE_CELL_PX, '42-column map should start in overview');

const playable = playableScaleForGrid(geometry.cellWidth, frame.width);
assert.ok(playable > MIN_SCENE_SCALE && playable <= MAX_SCENE_SCALE);
assert.ok(
  cellScreenWidth(geometry.cellWidth, frame.width, playable) >= 28 - 1e-9,
);
assert.ok(cellScreenWidth(geometry.cellWidth, frame.width, MAX_SCENE_SCALE) >= MIN_INTERACTIVE_CELL_PX);

const rect = frameScreenRect({ scale: 1, x: 0, y: 0 }, frame.width, frame.height, 840, 900);
assert.equal(rect.left, 105);
assert.equal(rect.top, 0);
assert.equal(rect.width, 630);
assert.equal(rect.height, 900);

const cell = { col: 20, row: 29 };
const center = cellCenter(geometry, cell);
const screen = normalizedToScreen(center, { scale: 2, x: 10, y: -20 }, frame.width, frame.height, 840, 900);
const back = clientPointToNormalized(
  screen.x,
  screen.y,
  { left: 0, top: 0, width: 840, height: 900 },
  { scale: 2, x: 10, y: -20 },
  frame.width,
  frame.height,
);
assert.ok(back);
assert.ok(Math.abs(back.x - center.x) < 1e-9);
assert.ok(Math.abs(back.y - center.y) < 1e-9);

const centered = centerCameraOnPoint(
  center,
  playable,
  frame.width,
  frame.height,
  840,
  900,
);
const centeredScreen = normalizedToScreen(
  center,
  centered,
  frame.width,
  frame.height,
  840,
  900,
);
assert.ok(Math.abs(centeredScreen.x - 420) < 1e-6);
assert.ok(Math.abs(centeredScreen.y - 450) < 1e-6);

const zoomed = zoomSceneCamera(
  { scale: 1, x: 0, y: 0 },
  2,
  { x: 420, y: 450 },
  { left: 0, top: 0, width: 840, height: 900 },
  frame.width,
  frame.height,
);
assert.equal(zoomed.scale, 2);
assert.equal(zoomed.x, 0);
assert.equal(zoomed.y, 0);

assert.equal(isScreenPointVisible({ x: -40, y: 100 }, 10, 840, 900, 20), false);
assert.equal(isScreenPointVisible({ x: -40, y: 100 }, 10, 840, 900, 48), true);
assert.equal(isScreenPointVisible({ x: 420, y: 450 }, 10, 840, 900), true);

console.log('Scene rendering camera/culling check passed.');
console.log('Verified fit-to-view frame, 42x60 grid geometry, interactive scale threshold, screen/normalized conversion, centered focus, anchored zoom, and culling margins.');
