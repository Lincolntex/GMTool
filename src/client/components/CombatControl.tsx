import { Sword, Warning } from '@phosphor-icons/react';

interface CombatControlProps {
  combat: boolean;
  busy: boolean;
  disabled?: boolean;
  onChange: (active: boolean) => void;
}

export function CombatControl({
  combat,
  busy,
  disabled = false,
  onChange,
}: CombatControlProps) {
  const unavailable = busy || disabled;

  return (
    <div className="spotlight-control combat-control">
      <span className="header-label spotlight-label">
        <Sword size={13} weight="fill" aria-hidden="true" />
        Combat
      </span>
      <div className="spotlight-segments" role="group" aria-label="Combat control">
        <button
          className={
            !combat
              ? 'spotlight-segment is-active'
              : 'spotlight-segment'
          }
          type="button"
          aria-pressed={!combat}
          disabled={unavailable}
          onClick={() => onChange(false)}
        >
          Inactive
        </button>
        <button
          className={
            combat
              ? 'spotlight-segment is-active is-combat-active'
              : 'spotlight-segment is-combat-active'
          }
          type="button"
          aria-pressed={combat}
          disabled={unavailable}
          onClick={() => onChange(true)}
        >
          Active
        </button>
      </div>
    </div>
  );
}

export function CombatBadge({ combat }: { combat: boolean }) {
  return (
    <span
      className={combat ? 'combat-badge is-active' : 'combat-badge'}
      aria-live="polite"
      title={
        combat
          ? 'Combat is active. Armor cannot be equipped and equipping weapons marks Stress.'
          : 'Combat is inactive.'
      }
    >
      {combat ? (
        <Warning size={14} weight="fill" aria-hidden="true" />
      ) : (
        <Sword size={14} weight="fill" aria-hidden="true" />
      )}
      <span>{combat ? 'Combat active' : 'Combat inactive'}</span>
    </span>
  );
}
