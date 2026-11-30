import { Flashlight } from '@phosphor-icons/react';
import type { SpotlightMode } from '../../shared/types';

interface SpotlightControlProps {
  spotlight: SpotlightMode;
  busy: boolean;
  disabled?: boolean;
  onChange: (spotlight: SpotlightMode) => void;
}

export function SpotlightControl({
  spotlight,
  busy,
  disabled = false,
  onChange,
}: SpotlightControlProps) {
  const unavailable = busy || disabled;

  return (
    <div className="spotlight-control">
      <span className="header-label spotlight-label">
        <Flashlight size={13} weight="fill" aria-hidden="true" />
        Spotlight
      </span>
      <div className="spotlight-segments" role="group" aria-label="Spotlight control">
        <button
          className={
            spotlight === 'players'
              ? 'spotlight-segment is-active'
              : 'spotlight-segment'
          }
          type="button"
          aria-pressed={spotlight === 'players'}
          disabled={unavailable}
          onClick={() => onChange('players')}
        >
          Players
        </button>
        <button
          className={spotlight === 'gm' ? 'spotlight-segment is-active' : 'spotlight-segment'}
          type="button"
          aria-pressed={spotlight === 'gm'}
          disabled={unavailable}
          onClick={() => onChange('gm')}
        >
          GM
        </button>
      </div>
    </div>
  );
}

export function SpotlightBadge({ spotlight }: { spotlight: SpotlightMode }) {
  const gm = spotlight === 'gm';

  return (
    <span
      className={gm ? 'spotlight-badge is-gm' : 'spotlight-badge'}
      aria-live="polite"
      title={
        gm
          ? 'The GM has the spotlight. Token movement is paused.'
          : 'Players have the spotlight.'
      }
    >
      <Flashlight size={14} weight="fill" aria-hidden="true" />
      <span>{gm ? 'GM spotlight · movement paused' : "Players' spotlight"}</span>
    </span>
  );
}
