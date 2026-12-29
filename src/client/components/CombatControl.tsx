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
    <button
      className={
        combat
          ? 'gm-status-toggle combat-toggle is-lit'
          : 'gm-status-toggle combat-toggle'
      }
      type="button"
      aria-pressed={combat}
      aria-label={`Combat: ${combat ? 'Active' : 'Inactive'}. Click to toggle combat.`}
      title={
        combat
          ? 'Combat is active. Click to mark combat inactive.'
          : 'Combat is inactive. Click to mark combat active.'
      }
      disabled={unavailable}
      onClick={() => onChange(!combat)}
    >
      <Sword size={15} weight="fill" aria-hidden="true" />
      <span>Combat</span>
    </button>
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
