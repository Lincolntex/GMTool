import 'dotenv/config';
import { pool } from '../server/db/client';
import {
  deleteImage,
  getImageStorageDriver,
  listRemoteImageFilenames,
} from '../server/imageStorage';

const IMAGE_URL_PATTERN =
  /^\/uploads\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:png|jpg|webp))$/i;

function usage(): string {
  return [
    'Find and delete S3 image objects that are no longer referenced by the database.',
    '',
    'Usage:',
    '  npm run images:cleanup -- [--delete]',
    '',
    'Options:',
    '  --delete     Delete unreferenced objects. Without this flag the script is a dry run.',
    '  --help, -h   Show this message.',
  ].join('\n');
}

function parseArgs(argv: string[]): { deleteObjects: boolean } {
  let deleteObjects = false;
  for (const arg of argv) {
    if (arg === '--help' || arg === '-h') {
      console.log(usage());
      process.exit(0);
    }
    if (arg === '--delete') {
      deleteObjects = true;
      continue;
    }
    throw new Error(`Unknown argument: ${arg}`);
  }
  return { deleteObjects };
}

function collectReferencedFilename(url: unknown, referenced: Set<string>): void {
  if (typeof url !== 'string') return;
  const match = IMAGE_URL_PATTERN.exec(url.trim());
  if (match?.[1]) referenced.add(match[1]);
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  if (getImageStorageDriver() !== 's3') {
    throw new Error('S3 image storage is not enabled. Configure the R2_* variables first.');
  }

  const referenced = new Set<string>();
  const characterRows = await pool.query<{ image_url: string | null }>(
    'select image_url from campaign_characters where image_url is not null',
  );
  for (const row of characterRows.rows) {
    collectReferencedFilename(row.image_url, referenced);
  }

  const sceneRows = await pool.query<{ background: unknown }>(
    'select background from campaign_scenes union all select background from room_scenes',
  );
  for (const row of sceneRows.rows) {
    const background =
      typeof row.background === 'string'
        ? (JSON.parse(row.background) as { type?: unknown; url?: unknown })
        : (row.background as { type?: unknown; url?: unknown } | null);
    if (background?.type === 'upload') {
      collectReferencedFilename(background.url, referenced);
    }
  }

  const remote = await listRemoteImageFilenames();
  const unreferenced = remote.filter((entry) => !referenced.has(entry.filename));

  console.log(
    `Referenced image URLs: ${referenced.size}; S3 image objects: ${remote.length}; unreferenced: ${unreferenced.length}.`,
  );

  for (const entry of unreferenced) {
    const sizeLabel =
      entry.size !== undefined ? ` (${entry.size} bytes)` : '';
    if (!options.deleteObjects) {
      console.log(`would delete uploads/${entry.filename}${sizeLabel}`);
      continue;
    }
    await deleteImage(entry.filename);
    console.log(`deleted uploads/${entry.filename}${sizeLabel}`);
  }

  if (!options.deleteObjects && unreferenced.length > 0) {
    console.log('Dry run only. Re-run with --delete to remove unreferenced objects.');
  }

  await pool.end();
}

main().catch(async (error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  await pool.end().catch(() => undefined);
  process.exitCode = 1;
});
