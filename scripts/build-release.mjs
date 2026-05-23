/**
 * Full production pipeline: regenerate content → build → copy assets → release zip folder.
 */
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const releaseDir = join(root, 'release', 'NexusSiege');

function run(cmd) {
  execSync(cmd, { cwd: root, stdio: 'inherit', shell: true });
}

console.log('→ Generating 125-card data…');
run('npm run generate:cards');
run('npm run generate:unlocks');

console.log('→ Building game…');
run('npm run build');
run('node scripts/copy-dist-assets.mjs');

if (existsSync(releaseDir)) rmSync(releaseDir, { recursive: true, force: true });
mkdirSync(releaseDir, { recursive: true });
cpSync(join(root, 'dist'), releaseDir, { recursive: true });

const launcherBat = `@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title Nexus Siege
echo.
echo  NEXUS SIEGE — http://localhost:8080
echo  Press Ctrl+C to stop.
echo.
where node >nul 2>&1
if errorlevel 1 (
  echo Install Node.js from https://nodejs.org
  pause
  exit /b 1
)
timeout /t 2 /nobreak >nul
start "" "http://localhost:8080"
npx --yes serve . -l 8080
pause
`;
writeFileSync(join(releaseDir, 'START_GAME.bat'), launcherBat);

writeFileSync(
  join(releaseDir, 'PLAY.txt'),
  [
    'NEXUS SIEGE — How to play',
    '',
    '1. Install Node.js (https://nodejs.org) if you want a local server.',
    '2. Open a terminal in this folder and run:',
    '     npx --yes serve . -l 8080',
    '3. Open http://localhost:8080 in Chrome or Edge.',
    '',
    'Or from the full project folder run: npm install && npm run play',
    '',
    'Save data is stored in your browser (localStorage).',
    '125 cards · 10 worlds · curated infinite PvE campaign.',
  ].join('\n'),
);

console.log(`\n✓ Release bundle: ${releaseDir}`);
console.log('  Zip the NexusSiege folder to sell or share online.');
