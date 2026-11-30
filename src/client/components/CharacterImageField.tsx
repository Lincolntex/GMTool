import { useRef, useState, type ChangeEvent } from 'react';
import {
  CHARACTER_IMAGE_ACCEPT,
  uploadParticipantCharacterImage,
  validateCharacterImageFile,
} from '../lib/characterImages';
import { CharacterAvatar } from './CharacterAvatar';

interface CharacterImageFieldProps {
  roomId: string;
  token: string;
  name: string;
  imageUrl: string | null;
  showAvatar?: boolean;
  disabled?: boolean;
  onUploaded: (url: string) => void | Promise<void>;
  onRemoved: () => void | Promise<void>;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong.';
}

export function CharacterImageField({
  roomId,
  token,
  name,
  imageUrl,
  showAvatar = true,
  disabled = false,
  onUploaded,
  onRemoved,
}: CharacterImageFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(event: ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const validation = validateCharacterImageFile(file);
    if (validation) {
      setError(validation);
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const url = await uploadParticipantCharacterImage(roomId, token, file);
      await onUploaded(url);
    } catch (uploadError) {
      setError(errorMessage(uploadError));
    } finally {
      setBusy(false);
    }
  }

  async function handleRemove(): Promise<void> {
    setBusy(true);
    setError(null);
    try {
      await onRemoved();
    } catch (removeError) {
      setError(errorMessage(removeError));
    } finally {
      setBusy(false);
    }
  }

  const unavailable = disabled || busy;

  return (
    <div className="character-image-field">
      {showAvatar ? (
        <CharacterAvatar name={name || '?'} imageUrl={imageUrl} />
      ) : null}
      <div className="character-image-field-actions">
        <input
          ref={inputRef}
          className="character-image-input"
          type="file"
          accept={CHARACTER_IMAGE_ACCEPT}
          onChange={(event) => void handleFile(event)}
          disabled={unavailable}
          tabIndex={-1}
          aria-hidden="true"
        />
        <button
          className="button small"
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={unavailable}
        >
          {busy ? 'Uploading...' : imageUrl ? 'Change image' : 'Add image'}
        </button>
        {imageUrl ? (
          <button
            className="button ghost small"
            type="button"
            onClick={() => void handleRemove()}
            disabled={unavailable}
          >
            Remove image
          </button>
        ) : null}
        {error ? (
          <p className="character-image-error" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
