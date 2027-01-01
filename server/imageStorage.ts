import { createReadStream, existsSync } from 'node:fs';
import { mkdir, stat, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Readable } from 'node:stream';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { ensureUploadDir, uploadDir } from './uploads';

export type ImageStorageDriver = 'local' | 's3';

export const IMAGE_FILENAME_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg|webp)$/i;

export const IMAGE_CACHE_CONTROL = 'public, max-age=31536000, immutable';

export class ImageStorageError extends Error {
  readonly status: number;

  constructor(message: string, status = 502, options?: ErrorOptions) {
    super(message, options);
    this.name = 'ImageStorageError';
    this.status = status;
  }
}

export interface ImageObject {
  body: Readable;
  contentType: string;
  contentLength?: number;
  source: 'local' | 's3';
}

export interface RemoteImageInfo {
  contentLength?: number;
  contentType?: string;
  etag?: string;
}

interface S3Config {
  bucket: string;
  endpoint: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
}

let cachedS3Client: { signature: string; client: S3Client } | null = null;

function envValue(...names: string[]): string {
  for (const name of names) {
    const value = process.env[name]?.trim();
    if (value) return value;
  }
  return '';
}

function hasS3Configuration(): boolean {
  const bucket = envValue('R2_BUCKET', 'S3_BUCKET');
  const accessKeyId = envValue('R2_ACCESS_KEY_ID', 'S3_ACCESS_KEY_ID');
  const secretAccessKey = envValue(
    'R2_ACCESS_SECRET_KEY',
    'R2_SECRET_ACCESS_KEY',
    'S3_SECRET_ACCESS_KEY',
  );
  const endpoint = envValue('R2_ENDPOINT', 'S3_ENDPOINT');
  const accountId = envValue('R2_ACCOUNT_ID');
  return Boolean(
    bucket && accessKeyId && secretAccessKey && (endpoint || accountId),
  );
}

export function getImageStorageDriver(): ImageStorageDriver {
  const configured = envValue('IMAGE_STORAGE_DRIVER').toLowerCase();
  if (configured === 'local' || configured === 'disk') return 'local';
  if (configured === 's3' || configured === 'r2') return 's3';
  return hasS3Configuration() ? 's3' : 'local';
}

function readS3Config(): S3Config {
  const bucket = envValue('R2_BUCKET', 'S3_BUCKET');
  const accessKeyId = envValue('R2_ACCESS_KEY_ID', 'S3_ACCESS_KEY_ID');
  const secretAccessKey = envValue(
    'R2_ACCESS_SECRET_KEY',
    'R2_SECRET_ACCESS_KEY',
    'S3_SECRET_ACCESS_KEY',
  );
  const explicitEndpoint = envValue('R2_ENDPOINT', 'S3_ENDPOINT');
  const accountId = envValue('R2_ACCOUNT_ID');
  const endpoint = (
    explicitEndpoint ||
    (accountId ? `https://${accountId}.r2.cloudflarestorage.com` : '')
  ).replace(/\/+$/, '');
  const region =
    envValue('R2_REGION', 'S3_REGION') ||
    (explicitEndpoint ? 'us-east-1' : 'auto');

  if (!bucket || !accessKeyId || !secretAccessKey || !endpoint) {
    throw new ImageStorageError(
      'Image storage is not configured. Set R2_BUCKET, R2_ACCESS_KEY_ID, R2_ACCESS_SECRET_KEY, and R2_ENDPOINT or R2_ACCOUNT_ID.',
      500,
    );
  }

  return {
    bucket,
    endpoint,
    region,
    accessKeyId,
    secretAccessKey,
  };
}

function getS3Client(): { client: S3Client; bucket: string } {
  const config = readS3Config();
  const signature = [
    config.endpoint,
    config.region,
    config.accessKeyId,
    config.secretAccessKey,
  ].join('\u0000');
  if (!cachedS3Client || cachedS3Client.signature !== signature) {
    cachedS3Client = {
      signature,
      client: new S3Client({
        region: config.region,
        endpoint: config.endpoint,
        forcePathStyle: true,
        credentials: {
          accessKeyId: config.accessKeyId,
          secretAccessKey: config.secretAccessKey,
        },
      }),
    };
  }
  return { client: cachedS3Client.client, bucket: config.bucket };
}

function contentTypeForFilename(filename: string): string {
  const extension = path.extname(filename).toLowerCase();
  if (extension === '.png') return 'image/png';
  if (extension === '.jpg' || extension === '.jpeg') return 'image/jpeg';
  if (extension === '.webp') return 'image/webp';
  return 'application/octet-stream';
}

function localPath(filename: string): string {
  return path.join(uploadDir, filename);
}

function isNotFoundError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const candidate = error as {
    name?: string;
    Code?: string;
    code?: string;
    $metadata?: { httpStatusCode?: number };
  };
  return (
    candidate.$metadata?.httpStatusCode === 404 ||
    candidate.name === 'NotFound' ||
    candidate.name === 'NoSuchKey' ||
    candidate.Code === 'NoSuchKey' ||
    candidate.code === 'ENOENT'
  );
}

function remoteKey(filename: string): string {
  return `uploads/${filename}`;
}

function validateFilename(filename: string): void {
  if (!IMAGE_FILENAME_PATTERN.test(filename)) {
    throw new ImageStorageError('Invalid image filename.', 400);
  }
}

function wrapStorageError(error: unknown): ImageStorageError {
  if (error instanceof ImageStorageError) return error;
  return new ImageStorageError('Image storage is unavailable.', 502, {
    cause: error,
  });
}

function localImageInfo(filename: string): Promise<RemoteImageInfo | null> {
  return stat(localPath(filename))
    .then((info) => ({
      contentLength: info.size,
      contentType: contentTypeForFilename(filename),
    }))
    .catch((error: unknown) => {
      if (isNotFoundError(error)) return null;
      throw error;
    });
}

export function getContentTypeForImageFilename(filename: string): string {
  return contentTypeForFilename(filename);
}

export async function putImage(
  filename: string,
  body: Buffer,
  contentType: string,
  options: { skipIfExists?: boolean } = {},
): Promise<'uploaded' | 'skipped'> {
  validateFilename(filename);
  const driver = getImageStorageDriver();

  if (driver === 'local') {
    ensureUploadDir();
    if (options.skipIfExists && existsSync(localPath(filename))) return 'skipped';
    await mkdir(uploadDir, { recursive: true });
    await writeFile(localPath(filename), body);
    return 'uploaded';
  }

  try {
    const { client, bucket } = getS3Client();
    if (options.skipIfExists) {
      const existing = await headRemoteImage(filename);
      if (existing) return 'skipped';
    }
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: remoteKey(filename),
        Body: body,
        ContentType: contentType,
        CacheControl: IMAGE_CACHE_CONTROL,
      }),
    );
    return 'uploaded';
  } catch (error) {
    throw wrapStorageError(error);
  }
}

export async function headRemoteImage(
  filename: string,
): Promise<RemoteImageInfo | null> {
  validateFilename(filename);
  if (getImageStorageDriver() !== 's3') {
    throw new ImageStorageError('Remote image storage is not enabled.', 500);
  }
  try {
    const { client, bucket } = getS3Client();
    const response = await client.send(
      new HeadObjectCommand({
        Bucket: bucket,
        Key: remoteKey(filename),
      }),
    );
    return {
      contentLength: response.ContentLength,
      contentType: response.ContentType,
      etag: response.ETag,
    };
  } catch (error) {
    if (isNotFoundError(error)) return null;
    throw wrapStorageError(error);
  }
}

export async function headImage(
  filename: string,
): Promise<(RemoteImageInfo & { source: 'local' | 's3' }) | null> {
  validateFilename(filename);
  if (getImageStorageDriver() === 's3') {
    const remote = await headRemoteImage(filename);
    if (remote) return { ...remote, source: 's3' };
    const local = await localImageInfo(filename);
    return local ? { ...local, source: 'local' } : null;
  }
  const local = await localImageInfo(filename);
  return local ? { ...local, source: 'local' } : null;
}

export async function getImage(filename: string): Promise<ImageObject | null> {
  if (!IMAGE_FILENAME_PATTERN.test(filename)) return null;

  if (getImageStorageDriver() === 's3') {
    try {
      const { client, bucket } = getS3Client();
      const response = await client.send(
        new GetObjectCommand({
          Bucket: bucket,
          Key: remoteKey(filename),
        }),
      );
      if (!response.Body) return null;
      return {
        body: response.Body as Readable,
        contentType:
          response.ContentType || contentTypeForFilename(filename),
        contentLength: response.ContentLength,
        source: 's3',
      };
    } catch (error) {
      if (!isNotFoundError(error)) {
        throw wrapStorageError(error);
      }
      // Fall back to the local directory while existing uploads are migrated.
    }
  }

  const info = await localImageInfo(filename);
  if (!info) return null;
  return {
    body: createReadStream(localPath(filename)),
    contentType: info.contentType ?? contentTypeForFilename(filename),
    contentLength: info.contentLength,
    source: 'local',
  };
}

export async function deleteImage(filename: string): Promise<void> {
  validateFilename(filename);
  if (getImageStorageDriver() === 'local') {
    await unlink(localPath(filename)).catch((error: unknown) => {
      if (!isNotFoundError(error)) throw error;
    });
    return;
  }

  try {
    const { client, bucket } = getS3Client();
    await client.send(
      new DeleteObjectCommand({
        Bucket: bucket,
        Key: remoteKey(filename),
      }),
    );
  } catch (error) {
    if (!isNotFoundError(error)) throw wrapStorageError(error);
  }
}

export interface RemoteImageEntry {
  filename: string;
  size?: number;
  lastModified?: Date;
}

export async function listRemoteImageFilenames(): Promise<RemoteImageEntry[]> {
  if (getImageStorageDriver() !== 's3') {
    throw new ImageStorageError('Remote image storage is not enabled.', 500);
  }

  try {
    const { client, bucket } = getS3Client();
    const entries: RemoteImageEntry[] = [];
    let continuationToken: string | undefined;

    do {
      const response = await client.send(
        new ListObjectsV2Command({
          Bucket: bucket,
          Prefix: 'uploads/',
          ContinuationToken: continuationToken,
        }),
      );
      for (const object of response.Contents ?? []) {
        const key = object.Key ?? '';
        if (!key.startsWith('uploads/')) continue;
        const filename = key.slice('uploads/'.length);
        if (!IMAGE_FILENAME_PATTERN.test(filename)) continue;
        entries.push({
          filename,
          size: object.Size,
          lastModified: object.LastModified,
        });
      }
      continuationToken = response.IsTruncated
        ? response.NextContinuationToken
        : undefined;
    } while (continuationToken);

    return entries;
  } catch (error) {
    throw wrapStorageError(error);
  }
}
