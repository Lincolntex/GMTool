import { participantApi } from './participantApi';

export const CHARACTER_IMAGE_MAX_BYTES = 5 * 1024 * 1024;

export const CHARACTER_IMAGE_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
] as const;

export const CHARACTER_IMAGE_ACCEPT = CHARACTER_IMAGE_TYPES.join(',');

/** Returns a user-facing error, or null when the file can be uploaded. */
export function validateCharacterImageFile(file: File): string | null {
  if (!CHARACTER_IMAGE_TYPES.includes(file.type as (typeof CHARACTER_IMAGE_TYPES)[number])) {
    return 'Character image must be a PNG, JPEG, or WebP image.';
  }
  if (file.size > CHARACTER_IMAGE_MAX_BYTES) {
    return 'Character image must be 5 MB or smaller.';
  }
  return null;
}

export async function uploadParticipantCharacterImage(
  roomId: string,
  token: string,
  file: File,
): Promise<string> {
  const validation = validateCharacterImageFile(file);
  if (validation) throw new Error(validation);

  const formData = new FormData();
  formData.append('image', file);

  const response = await participantApi<{ url: string }>(
    token,
    `/api/rooms/${roomId}/character-images`,
    {
      method: 'POST',
      body: formData,
    },
  );

  return response.url;
}
