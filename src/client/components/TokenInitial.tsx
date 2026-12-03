import type { TokenShape } from '../../shared/types';
import { tokenInitialLayout } from '../lib/tokenFace';

/**
 * The initials drawn on a token face.
 *
 * Rendered as SVG text inside the token viewBox so the glyph scales with the
 * token instead of the viewport, and so each shape can move its anchor without
 * shifting the horizontal center.
 */
export function TokenInitial({
  shape,
  text,
}: {
  shape: TokenShape;
  text: string;
}) {
  const display = text.trim() || '?';
  const layout = tokenInitialLayout(shape, display);

  return (
    <text
      className="token-initial-text"
      x={layout.x}
      y={layout.y}
      textAnchor="middle"
      dominantBaseline="central"
      style={{ fontSize: `${layout.fontSize}px` }}
    >
      {display}
    </text>
  );
}
