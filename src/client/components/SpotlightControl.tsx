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
  const gmHasSpotlight = spotlight === 'gm';

  return (
    <button
      className={
        gmHasSpotlight
          ? 'gm-status-toggle spotlight-toggle is-lit'
          : 'gm-status-toggle spotlight-toggle'
      }
      type="button"
      aria-pressed={gmHasSpotlight}
      aria-label={`Spotlight: ${gmHasSpotlight ? 'GM' : 'Players'}. Click to switch spotlight.`}
      title={
        gmHasSpotlight
          ? 'GM has the spotlight. Click to give it to the players.'
          : 'Players have the spotlight. Click to take the spotlight as GM.'
      }
      disabled={unavailable}
      onClick={() => onChange(gmHasSpotlight ? 'players' : 'gm')}
    >
      <Flashlight size={15} weight="fill" aria-hidden="true" />
      <span>Spotlight</span>
    </button>
  );
}

export function SpotlightBadge({ spotlight }: { spotlight: SpotlightMode }) {
  const gm = spotlight === 'gm';

  return (
    <span
      className={gm ? 'spotlight-badge' : 'spotlight-badge is-lit'}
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
