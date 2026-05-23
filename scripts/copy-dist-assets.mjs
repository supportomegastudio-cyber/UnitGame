/**
 * Vite only emits processed index.html — copy static game assets into dist/.
 */
import { cpSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const publicDir = join(root, 'public');

if (!existsSync(dist)) {
  console.error('dist/ missing — run vite build first');
  process.exit(1);
}

for (const dir of ['js', 'data', 'images']) {
  const src = join(publicDir, dir);
  const dest = join(dist, dir);
  if (!existsSync(src)) {
    console.warn(`skip missing ${dir}/`);
    continue;
  }
  mkdirSync(dest, { recursive: true });
  cpSync(src, dest, { recursive: true });
  console.log(`copied public/${dir} → dist/${dir}`);
}

console.log('dist bundle ready');
