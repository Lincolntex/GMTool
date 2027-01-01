#!/usr/bin/env bun
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PROJECT_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);
const REGISTRY = process.env.REGISTRY ?? 'registry.ldlabs.diy';
const IMAGE = process.env.IMAGE ?? 'gmtool';
const DEFAULT_PLATFORM = process.env.PLATFORM ?? 'linux/amd64';

// Docker tag grammar: [A-Za-z0-9_][A-Za-z0-9_.-]{0,127}
const VALID_TAG = /^[A-Za-z0-9_][A-Za-z0-9_.-]{0,127}$/;
const VALID_PLATFORM = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)?(?:,[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)?)*$/;

interface Options {
  tag: string;
  platform: string;
  dryRun: boolean;
}

function usage(): string {
  return [
    'Build and push the GMTool container image with Docker buildx.',
    '',
    'Usage:',
    '  bun run publish --tag <version> [--platform <platform>] [--dry-run]',
    '  bun run publish <version> [--platform <platform>] [--dry-run]',
    '',
    'Options:',
    '  --tag, -t <version>  Image tag to publish (required), e.g. 0.0.3.',
    '  --platform <value>   Target platform(s) (default: linux/amd64).',
    '  --dry-run            Print the docker command without running it.',
    '  --help, -h           Show this message.',
    '',
    'Environment:',
    `  REGISTRY             Registry host (default: ${REGISTRY}).`,
    `  IMAGE                Repository name (default: ${IMAGE}).`,
    `  PLATFORM             Default target platform (default: ${DEFAULT_PLATFORM}).`,
  ].join('\n');
}

function fail(message: string): never {
  console.error(`error: ${message}`);
  console.error('');
  console.error(usage());
  process.exit(1);
}

function parseArgs(argv: string[]): Options {
  let tag: string | undefined;
  let platform = DEFAULT_PLATFORM;
  let dryRun = false;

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

    if (arg === '--platform') {
      const value = argv[index + 1];
      index += 1;
      if (value === undefined || value.startsWith('-')) {
        fail(`${arg} requires a value.`);
      }
      platform = value;
      continue;
    }

    if (arg.startsWith('--platform=')) {
      platform = arg.slice('--platform='.length);
      continue;
    }

    if (arg === '--tag' || arg === '-t') {
      tag = argv[index + 1];
      index += 1;
      if (tag === undefined || tag.startsWith('-')) {
        fail(`${arg} requires a value.`);
      }
      continue;
    }

    if (arg.startsWith('--tag=')) {
      tag = arg.slice('--tag='.length);
      continue;
    }

    if (!arg.startsWith('-') && tag === undefined) {
      tag = arg;
      continue;
    }

    fail(`unknown argument: ${arg}`);
  }

  if (tag === undefined || tag.length === 0) {
    fail('missing required --tag.');
  }

  if (!VALID_TAG.test(tag)) {
    fail(`invalid image tag "${tag}".`);
  }

  if (!VALID_PLATFORM.test(platform)) {
    fail(`invalid build platform "${platform}".`);
  }

  return { tag, platform, dryRun };
}

function dockerBuildx(args: string[], dryRun: boolean): void {
  const command = ['docker', 'buildx', 'build', ...args].join(' ');
  console.log(`$ ${command}`);

  if (dryRun) {
    return;
  }

  const result = spawnSync('docker', ['buildx', 'build', ...args], {
    cwd: PROJECT_ROOT,
    stdio: 'inherit',
  });

  if (result.error) {
    fail(`could not run docker buildx: ${result.error.message}`);
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

const { tag, platform, dryRun } = parseArgs(process.argv.slice(2));
const image = `${REGISTRY}/${IMAGE}:${tag}`;

dockerBuildx(
  ['--platform', platform, '--push', '-t', image, '.'],
  dryRun,
);

console.log(`\n${dryRun ? 'Would publish' : 'Published'} ${image} (${platform})`);
