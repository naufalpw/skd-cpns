import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

const srcDir = path.join(repoRoot, 'storage', 'assets', 'figural');
const destDir = path.join(repoRoot, 'apps', 'web', 'public', 'media', 'assets', 'figural');

if (!fs.existsSync(srcDir)) {
  console.log('[sync-figural-assets] Source directory not found, skipping:', srcDir);
  process.exit(0);
}

fs.rmSync(destDir, { recursive: true, force: true });
fs.mkdirSync(destDir, { recursive: true });
fs.cpSync(srcDir, destDir, { recursive: true });

function countFiles(dir) {
  let count = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) count += countFiles(full);
    else count += 1;
  }
  return count;
}

console.log(`[sync-figural-assets] Synced ${countFiles(destDir)} figural assets to ${path.relative(repoRoot, destDir)}`);
