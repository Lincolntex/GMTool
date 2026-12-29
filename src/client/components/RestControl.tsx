import { Campfire } from '@phosphor-icons/react';

interface RestControlProps {
  rest: boolean;
  busy: boolean;
  disabled?: boolean;
  onChange: (active: boolean) => void;
}

export function RestControl({
  rest,
  busy,
  disabled = false,
  onChange,
}: RestControlProps) {
  const unavailable = busy || disabled;

  return (
    <button
      className={
        rest ? 'gm-status-toggle rest-toggle is-lit' : 'gm-status-toggle rest-toggle'
      }
      type="button"
      aria-pressed={rest}
      aria-label={`Rest: ${rest ? 'Active' : 'Inactive'}. Click to toggle rest mode.`}
      title={
        rest
          ? 'Rest is active. Click to end the rest and hide the rest rules.'
          : 'Rest is inactive. Click to show rest rules and mark the party as resting.'
      }
      disabled={unavailable}
      onClick={() => onChange(!rest)}
    >
      <Campfire size={15} weight="fill" aria-hidden="true" />
      <span>Rest</span>
    </button>
  );
}

export function RestBadge({ rest }: { rest: boolean }) {
  return (
    <span
      className={rest ? 'rest-badge is-active' : 'rest-badge'}
      aria-live="polite"
      title={
        rest
          ? 'Rest is active. The party is resting; domain-card swaps do not mark Stress while rest is active.'
          : 'Rest is inactive.'
      }
    >
      <Campfire size={14} weight="fill" aria-hidden="true" />
      <span>{rest ? 'Rest active' : 'Rest inactive'}</span>
    </span>
  );
}
