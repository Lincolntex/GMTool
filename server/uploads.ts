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
mkdirSync(uploadDir, { recursive: true });

const imageStorage = multer.diskStorage({
  destination: uploadDir,
  filename: (_req, file, callback) => {
    const extension = MIME_EXTENSIONS[file.mimetype] || '';
    callback(null, `${crypto.randomUUID()}${extension}`);
  },
});

export const backgroundImageUpload = multer({
  storage: imageStorage,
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
  storage: imageStorage,
  limits: { fileSize: CHARACTER_IMAGE_MAX_BYTES },
  fileFilter: (_req, file, callback) => {
    if (!MIME_EXTENSIONS[file.mimetype]) {
      callback(new Error('Character image must be a PNG, JPEG, or WebP image.'));
      return;
    }
    callback(null, true);
  },
});
