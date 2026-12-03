import type { Icon as PhosphorIcon } from '@phosphor-icons/react';

interface SessionNavButtonProps {
  label: string;
  icon: PhosphorIcon;
  active: boolean;
  side: 'left' | 'right';
  controlsId: string;
  shortcut?: string;
  buttonRef?: (node: HTMLButtonElement | null) => void;
  onClick: () => void;
}

export function SessionNavButton({
  label,
  icon: Icon,
  active,
  side,
  controlsId,
  shortcut,
  buttonRef,
  onClick,
}: SessionNavButtonProps) {
  const hint = shortcut ? `${label} (${shortcut})` : label;

  return (
    <button
      ref={buttonRef}
      className={active ? 'session-nav-button active' : 'session-nav-button'}
      type="button"
      aria-label={label}
      aria-expanded={active}
      aria-controls={controlsId}
      aria-keyshortcuts={shortcut}
      data-side={side}
      data-tooltip={hint}
      title={hint}
      onClick={onClick}
    >
      <Icon weight="bold" size={22} aria-hidden="true" />
    </button>
  );
}
