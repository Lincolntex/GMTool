import type {
  KeyboardEvent,
  PointerEvent as ReactPointerEvent,
} from 'react';

const KEYBOARD_STEP = 16;
const KEYBOARD_STEP_LARGE = 48;

interface DrawerResizeHandleProps {
  label: string;
  edge: 'left' | 'right';
  direction?: 1 | -1;
  inside?: boolean;
  width: number;
  minWidth: number;
  maxWidth: number;
  onBeginResize: (
    event: ReactPointerEvent<HTMLDivElement>,
    direction: 1 | -1,
  ) => void;
  onNudge: (delta: number) => void;
  onReset: () => void;
}

/**
 * The grab strip on a drawer's inner edge. Dragging toward the scene widens
 * the drawer; arrow keys resize from the keyboard and double-click resets the
 * stored width to the default.
 */
export function DrawerResizeHandle({
  label,
  edge,
  direction: explicitDirection,
  inside = false,
  width,
  minWidth,
  maxWidth,
  onBeginResize,
  onNudge,
  onReset,
}: DrawerResizeHandleProps) {
  const direction = explicitDirection ?? (edge === 'right' ? 1 : -1);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      const step = event.shiftKey ? KEYBOARD_STEP_LARGE : KEYBOARD_STEP;
      const raw = event.key === 'ArrowRight' ? step : -step;
      onNudge(raw * direction);
      return;
    }
    if (event.key === 'Home') {
      event.preventDefault();
      onReset();
    }
  }

  return (
    <div
      className={[
        'drawer-resize-handle',
        `drawer-resize-handle-${edge}`,
        inside ? 'is-inside' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      role="separator"
      tabIndex={0}
      aria-label={label}
      aria-orientation="vertical"
      aria-valuenow={width}
      aria-valuemin={minWidth}
      aria-valuemax={maxWidth}
      title="Drag to resize · Double-click to reset"
      onPointerDown={(event) => onBeginResize(event, direction)}
      onDoubleClick={onReset}
      onKeyDown={handleKeyDown}
    />
  );
}
