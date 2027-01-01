import 'dotenv/config';
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import {
  getContentTypeForImageFilename,
  getImageStorageDriver,
  headRemoteImage,
  IMAGE_FILENAME_PATTERN,
  putImage,
} from '../server/imageStorage';
import { uploadDir } from '../server/uploads';

interface Options {
  dryRun: boolean;
  force: boolean;
  dir: string;
}

function usage(): string {
  return [
    'Migrate local uploaded images to the configured S3-compatible bucket.',
    '',
    'Usage:',
    '  npm run images:migrate -- [--dry-run] [--force] [--dir <path>]',
    '',
    'Options:',
    '  --dry-run       Show what would be uploaded without writing to S3.',
    '  --force         Overwrite objects that already exist in the bucket.',
    '  --dir <path>    Local upload directory (default: uploads).',
    '  --help, -h      Show this help.',
  ].join('\n');
}

function parseArgs(argv: string[]): Options {
  let dryRun = false;
  let force = false;
  let dir = uploadDir;

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--help' || arg === '-h') {
      console.log(usage());
      process.exit(0);
    }
    if (arg === '--dry-run') {
      dryRun = true;
      continue;
    }
    if (arg === '--force') {
      force = true;
      continue;
    }
    if (arg === '--dir') {
      const value = argv[index + 1];
      if (!value) throw new Error('--dir requires a path.');
      dir = path.resolve(value);
      index += 1;
      continue;
    }
    if (arg.startsWith('--dir=')) {
      dir = path.resolve(arg.slice('--dir='.length));
      continue;
    }
    throw new Error(`Unknown argument: ${arg}`);
  }

  return { dryRun, force, dir };
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  if (getImageStorageDriver() !== 's3') {
    throw new Error(
      'S3 image storage is not enabled. Set IMAGE_STORAGE_DRIVER=s3 and configure R2_BUCKET, R2_ACCESS_KEY_ID, R2_ACCESS_SECRET_KEY, and R2_ENDPOINT or R2_ACCOUNT_ID.',
    );
  }

  const entries = await readdir(options.dir);
  const filenames = entries
    .filter((entry) => IMAGE_FILENAME_PATTERN.test(entry))
    .sort();

  console.log(
    `${options.dryRun ? 'Inspecting' : 'Migrating'} ${filenames.length} image${filenames.length === 1 ? '' : 's'} from ${options.dir}${options.dryRun ? ' (dry run)' : ''}.`,
  );

  let uploaded = 0;
  let skipped = 0;
  const failures: Array<{ filename: string; error: string }> = [];

  for (const filename of filenames) {
    const filePath = path.join(options.dir, filename);
    try {
      const info = await stat(filePath);
      if (!info.isFile()) continue;
      const existing = await headRemoteImage(filename);

      if (existing && !options.force) {
        if (
          existing.contentLength !== undefined &&
          existing.contentLength !== info.size
        ) {
          throw new Error(
            `Remote object size (${existing.contentLength}) differs from local size (${info.size}). Re-run with --force to replace it.`,
          );
        }
        skipped += 1;
        console.log(`skip   ${filename}`);
        continue;
      }

      if (options.dryRun) {
        uploaded += 1;
        console.log(
          `${existing ? 'replace' : 'upload '} ${filename} (${info.size} bytes)`,
        );
        continue;
      }

      const body = await readFile(filePath);
      const result = await putImage(
        filename,
        body,
        getContentTypeForImageFilename(filename),
        { skipIfExists: !options.force },
      );
      const remote = await headRemoteImage(filename);
      if (!remote) {
        throw new Error('Object was not found after upload.');
      }
      if (
        remote.contentLength !== undefined &&
        remote.contentLength !== info.size
      ) {
        throw new Error(
          `Remote object size (${remote.contentLength}) does not match local size (${info.size}).`,
        );
      }
      if (result === 'skipped') {
        skipped += 1;
        console.log(`skip   ${filename}`);
      } else {
        uploaded += 1;
        console.log(`upload ${filename} (${info.size} bytes)`);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      failures.push({ filename, error: message });
      console.error(`FAILED ${filename}: ${message}`);
    }
  }

  console.log(
    `Done. Uploaded: ${uploaded}, skipped: ${skipped}, failed: ${failures.length}.`,
  );
  if (failures.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
