import type { TokenShape } from '../../shared/types';

export interface TokenInitialLayout {
  /** Horizontal anchor. Always 50 so the initial stays centered. */
  x: number;
  /** Vertical anchor, tuned per shape so the glyph sits in the widest band. */
  y: number;
  /** Font size in SVG user units; scales with the token. */
  fontSize: number;
}

interface ShapeTextSpec {
  y: number;
  /** Widest glyph run that stays inside the silhouette at this anchor. */
  maxWidth: number;
  /** Font size used when one or two initials fit without shrinking. */
  font: number;
}

/**
 * Placement is expressed in the shared 100x100 token viewBox.
 *
 * The triangles need a vertical offset because their point sits in the narrow
 * half of the shape: triangle-up initials move down toward the base and
 * triangle-down initials move up toward the flat edge. Every shape keeps x=50
 * so the initial stays horizontally centered.
 */
const SHAPE_TEXT: Record<TokenShape, ShapeTextSpec> = {
  circle: { y: 50, maxWidth: 58, font: 36 },
  square: { y: 50, maxWidth: 64, font: 36 },
  diamond: { y: 50, maxWidth: 46, font: 34 },
  hexagon: { y: 50, maxWidth: 62, font: 36 },
  star: { y: 50, maxWidth: 38, font: 32 },
  heart: { y: 52, maxWidth: 52, font: 34 },
  teardrop: { y: 56, maxWidth: 42, font: 32 },
  'triangle-up': { y: 64, maxWidth: 44, font: 32 },
  'triangle-down': { y: 36, maxWidth: 44, font: 32 },
};

/** Approximate advance width per uppercase letter, in em. */
function charWidth(char: string): number {
  if (char === 'I') return 0.32;
  if (char === 'J') return 0.55;
  if (char === 'L') return 0.62;
  if (char === 'M') return 0.94;
  if (char === 'W') return 0.98;
  return 0.72;
}

function textWidth(text: string): number {
  let total = 0;
  for (const char of text) total += charWidth(char);
  return total;
}

/**
 * Fits a token's initials inside its shape.
 *
 * The initial is measured in em and the font is reduced when the text would be
 * wider than the safe band for that shape. A single letter keeps the shape's
 * base size, so short initials stay large and readable.
 */
export function tokenInitialLayout(
  shape: TokenShape,
  text: string,
): TokenInitialLayout {
  const spec = SHAPE_TEXT[shape] ?? SHAPE_TEXT.circle;
  const trimmed = text.trim() || '?';
  const em = textWidth(trimmed);
  const scale = Math.min(1, spec.maxWidth / (em * spec.font));

  return {
    x: 50,
    y: spec.y,
    fontSize: spec.font * scale,
  };
}
