import crypto from 'node:crypto';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import multer from 'multer';

export const BACKGROUND_IMAGE_MAX_BYTES = 10 * 1024 * 1024;
export const CHARACTER_IMAGE_MAX_BYTES = 5 * 1024 * 1024;

export const MIME_EXTENSIONS: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
};

export const uploadDir = path.resolve('uploads');

export function ensureUploadDir(): void {
  mkdirSync(uploadDir, { recursive: true });
}

export function createImageFilename(mimetype: string): string {
  const extension = MIME_EXTENSIONS[mimetype];
  if (!extension) {
    throw new Error('Unsupported image type.');
  }
  return `${crypto.randomUUID()}${extension}`;
}

export function detectImageMime(buffer: Buffer): string | null {
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return 'image/jpeg';
  }
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

export function imageBufferMatchesMime(
  buffer: Buffer,
  mimetype: string,
): boolean {
  return detectImageMime(buffer) === mimetype;
}

const memoryStorage = multer.memoryStorage();

export const backgroundImageUpload = multer({
  storage: memoryStorage,
  limits: { fileSize: BACKGROUND_IMAGE_MAX_BYTES },
  fileFilter: (_req, file, callback) => {
    if (!MIME_EXTENSIONS[file.mimetype]) {
      callback(new Error('Background must be a PNG, JPEG, or WebP image.'));
      return;
    }
    callback(null, true);
  },
});

export const characterImageUpload = multer({
  storage: memoryStorage,
  limits: { fileSize: CHARACTER_IMAGE_MAX_BYTES },
  fileFilter: (_req, file, callback) => {
    if (!MIME_EXTENSIONS[file.mimetype]) {
      callback(new Error('Character image must be a PNG, JPEG, or WebP image.'));
      return;
    }
    callback(null, true);
  },
});
