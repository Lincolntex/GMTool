import { useId, type CSSProperties } from 'react';
import type { TokenShape } from '../../shared/types';
import { tokenInitials } from '../lib/tokens';
import { ShapeSilhouette } from './ShapeIcon';

interface CharacterTokenFaceProps {
  shape: TokenShape;
  color: string;
  name: string;
  imageUrl: string | null;
  className?: string;
}

/**
 * The board face for a player token.
 *
 * Without an image the player color fills the player's login shape and the
 * character's initials sit on top. With an image the image is clipped to that
 * same shape and a neutral outline is drawn instead, leaving the player color
 * for pings and the Table bar.
 */
export function CharacterTokenFace({
  shape,
  color,
  name,
  imageUrl,
  className,
}: CharacterTokenFaceProps) {
  const clipId = `token-face-${useId().replace(/:/g, '')}`;
  const classes = ['character-token-face'];
  if (className) classes.push(className);

  return (
    <span
      className={classes.join(' ')}
      style={{ '--token-color': color } as CSSProperties}
      aria-hidden="true"
    >
      <svg
        className="character-token-face-svg"
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid meet"
      >
        {imageUrl ? (
          <>
            <defs>
              <clipPath id={clipId}>
                <ShapeSilhouette shape={shape} />
              </clipPath>
            </defs>
            <g clipPath={`url(#${clipId})`}>
              <image
                href={imageUrl}
                x="0"
                y="0"
                width="100"
                height="100"
                preserveAspectRatio="xMidYMid slice"
              />
            </g>
            <ShapeSilhouette
              shape={shape}
              fill="none"
              stroke="rgba(207, 214, 223, 0.95)"
              strokeWidth={2}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </>
        ) : (
          <>
            <ShapeSilhouette
              shape={shape}
              fill={color}
              stroke="rgba(255, 255, 255, 0.95)"
              strokeWidth={2}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
            <text
              className="character-token-face-text"
              x="50"
              y="51"
              textAnchor="middle"
              dominantBaseline="central"
            >
              {tokenInitials(name || '?')}
            </text>
          </>
        )}
      </svg>
    </span>
  );
}
