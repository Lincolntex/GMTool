/**
 * Normalizes an untrusted player character body.
 *
 * Players may not set the character source or the Selectable flag. `imageUrl`
 * is accepted from the client, but only an upload path is allowed by the shared
 * character validator. When the field is absent (for example an edit that only
 * changes the name), the existing image is preserved.
 */
export function playerCharacterBody(
  input: unknown,
  existingImageUrl: string | null = null,
): Record<string, unknown> {
  const body: Record<string, unknown> =
    input && typeof input === 'object' && !Array.isArray(input)
      ? { ...(input as Record<string, unknown>) }
      : {};

  delete body.source;
  delete body.selectable;

  if (body.imageUrl === undefined) {
    body.imageUrl = existingImageUrl;
  }

  return body;
}
