#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const marker = '_flutter.loader.load(';
const patchComment = '// Auto-load disabled for Flutter embedded multi-view.';

function usage() {
  console.log('Usage: flutter-preview-patch [path/to/flutter_bootstrap.js]');
}

function patchBootstrap(content) {
  if (content.includes(patchComment)) {
    return { content, changed: false };
  }

  const start = content.lastIndexOf(marker);
  if (start < 0) {
    throw new Error('Could not find Flutter auto-load call in flutter_bootstrap.js.');
  }

  const end = content.indexOf(');', start);
  if (end < 0) {
    throw new Error('Could not find end of Flutter auto-load call in flutter_bootstrap.js.');
  }

  return {
    content: `${content.slice(0, start)}${patchComment}\n${content.slice(end + 2)}`,
    changed: true,
  };
}

async function main() {
  const arg = process.argv[2];
  if (arg === '-h' || arg === '--help') {
    usage();
    return;
  }

  const target = resolve(process.cwd(), arg ?? 'public/previews/flutter_bootstrap.js');
  const content = await readFile(target, 'utf8');
  const result = patchBootstrap(content);

  if (result.changed) {
    await writeFile(target, result.content, 'utf8');
    console.log(`Patched ${target}`);
  } else {
    console.log(`Already patched ${target}`);
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
