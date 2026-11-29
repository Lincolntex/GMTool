import { tokenInitials } from '../lib/tokens';

interface CharacterAvatarProps {
  name: string;
  imageUrl: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function CharacterAvatar({
  name,
  imageUrl,
  size = 'md',
  className,
}: CharacterAvatarProps) {
  const classes = ['character-avatar', `character-avatar-${size}`];
  if (className) classes.push(className);

  return (
    <span className={classes.join(' ')} aria-hidden="true">
      {imageUrl ? (
        <img src={imageUrl} alt="" />
      ) : (
        <span>{tokenInitials(name || '?')}</span>
      )}
    </span>
  );
}
