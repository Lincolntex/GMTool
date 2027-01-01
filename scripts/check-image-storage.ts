import 'dotenv/config';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import type { Readable } from 'node:stream';
import {
  deleteImage,
  getImage,
  getImageStorageDriver,
  headImage,
  headRemoteImage,
  putImage,
} from '../server/imageStorage';

async function readStream(stream: Readable): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

async function checkLocalDriver(): Promise<void> {
  const filename = `${crypto.randomUUID()}.png`;
  const body = Buffer.from(`local-image-storage-check-${Date.now()}`);
  const previousDriver = process.env.IMAGE_STORAGE_DRIVER;
  process.env.IMAGE_STORAGE_DRIVER = 'local';

  try {
    assert.equal(getImageStorageDriver(), 'local');
    assert.equal(
      await putImage(filename, body, 'image/png'),
      'uploaded',
    );
    const info = await headImage(filename);
    assert.ok(info);
    assert.equal(info.source, 'local');
    assert.equal(info.contentLength, body.length);

    const image = await getImage(filename);
    assert.ok(image);
    assert.equal(image.source, 'local');
    assert.equal(image.contentType, 'image/png');
    assert.deepEqual(await readStream(image.body), body);
    assert.equal(await getImage(`${crypto.randomUUID()}.png`), null);
    assert.equal(await getImage('../not-allowed'), null);
  } finally {
    await deleteImage(filename).catch(() => undefined);
    if (previousDriver === undefined) {
      delete process.env.IMAGE_STORAGE_DRIVER;
    } else {
      process.env.IMAGE_STORAGE_DRIVER = previousDriver;
    }
  }
}

async function checkS3Driver(): Promise<void> {
  if (getImageStorageDriver() !== 's3') {
    console.log('Local image storage check passed (S3 driver not enabled; skipping remote round trip).');
    return;
  }

  const filename = `${crypto.randomUUID()}.png`;
  const body = Buffer.from(`s3-image-storage-check-${Date.now()}`);
  try {
    assert.equal(
      await putImage(filename, body, 'image/png'),
      'uploaded',
    );
    const remote = await headRemoteImage(filename);
    assert.ok(remote);
    assert.equal(remote.contentLength, body.length);
    assert.equal(remote.contentType, 'image/png');

    const image = await getImage(filename);
    assert.ok(image);
    assert.equal(image.source, 's3');
    assert.equal(image.contentType, 'image/png');
    assert.deepEqual(await readStream(image.body), body);
    console.log('S3 image storage round-trip check passed.');
  } finally {
    await deleteImage(filename).catch(() => undefined);
  }
}

async function main(): Promise<void> {
  await checkLocalDriver();
  await checkS3Driver();
  console.log('Image storage check passed.');
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
