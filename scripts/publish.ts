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

// Docker tag grammar: [A-Za-z0-9_][A-Za-z0-9_.-]{0,127}
const VALID_TAG = /^[A-Za-z0-9_][A-Za-z0-9_.-]{0,127}$/;

interface Options {
  tag: string;
  dryRun: boolean;
}

function usage(): string {
  return [
    'Build and push the GMTool container image.',
    '',
    'Usage:',
    '  bun run pub --tag <version> [--dry-run]',
    '',
    'Options:',
    '  --tag, -t <version>  Image tag to publish (required), e.g. 0.0.2.',
    '  --dry-run            Print the docker commands without running them.',
    '  --help, -h           Show this message.',
    '',
    'Environment:',
    `  REGISTRY             Registry host (default: ${REGISTRY}).`,
    `  IMAGE                Repository name (default: ${IMAGE}).`,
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

    fail(`unknown argument: ${arg}`);
  }

  if (tag === undefined || tag.length === 0) {
    fail('missing required --tag.');
  }

  if (!VALID_TAG.test(tag)) {
    fail(`invalid image tag "${tag}".`);
  }

  return { tag, dryRun };
}

function docker(args: string[], dryRun: boolean): void {
  const command = ['docker', ...args].join(' ');
  console.log(`$ ${command}`);

  if (dryRun) {
    return;
  }

  const result = spawnSync('docker', args, {
    cwd: PROJECT_ROOT,
    stdio: 'inherit',
  });

  if (result.error) {
    fail(`could not run docker: ${result.error.message}`);
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

const { tag, dryRun } = parseArgs(process.argv.slice(2));
const image = `${REGISTRY}/${IMAGE}:${tag}`;

docker(['build', '-t', image, '.'], dryRun);
docker(['push', image], dryRun);

console.log(`\n${dryRun ? 'Would publish' : 'Published'} ${image}`);
