import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const branchName = 'maintenance/full-modernization';

function git(args) {
  return execFileSync('git', args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit']
  }).trim();
}

function runNode(script, args = []) {
  execFileSync(process.execPath, [script, ...args], { stdio: 'inherit' });
}

const branch = git(['branch', '--show-current']);
if (branch !== branchName) {
  throw new Error(`Release afgebroken: verwacht branch ${branchName}, gevonden "${branch}".`);
}

const status = git(['status', '--porcelain']);
if (status.split(/\r?\n/).some(line => line && !line.startsWith('??'))) {
  throw new Error('Release afgebroken: commit of stash eerst alle gewijzigde tracked bestanden.');
}

console.log('GitHub-branch synchroniseren en controleren...');
execFileSync('git', ['fetch', 'origin', `+refs/heads/${branchName}:refs/remotes/origin/${branchName}`, '--tags'], { stdio: 'inherit' });

const divergence = git([
  'rev-list',
  '--left-right',
  '--count',
  `HEAD...origin/${branchName}`
]);

const [ahead, behind] = divergence.split(/\s+/).map(Number);
if (ahead !== 0 || behind !== 0) {
  throw new Error(
    `Release afgebroken: lokale branch en GitHub verschillen (lokaal vooruit: ${ahead}, lokaal achter: ${behind}).`
  );
}

const packageJson = JSON.parse(readFileSync('package.json', 'utf8'));
const current = packageJson.version;
const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(current);
if (!match) throw new Error(`Ongeldige package.json-versie: ${current}`);

runNode('scripts/release-version.mjs');

const next = `${Number(match[1])}.${Number(match[2])}.${Number(match[3]) + 1}`;
const tag = `v${next}`;

console.log('');
console.log(`Nieuwe SDJFAM Chat release: ${tag}`);
runNode('scripts/set-release-version.mjs', ['--version', next, '--apply']);

execFileSync('git', [
  'add',
  'package.json',
  'package-lock.json',
  'src-tauri/tauri.conf.json',
  'src-tauri/Cargo.toml',
  'src-tauri/Cargo.lock'
], { stdio: 'inherit' });

execFileSync('git', ['commit', '-m', `release: SDJFAM Chat ${tag}`], { stdio: 'inherit' });
execFileSync('git', ['tag', '-a', tag, '-m', `SDJFAM Chat ${tag}`], { stdio: 'inherit' });

console.log('');
console.log('Push release-commit naar GitHub...');
execFileSync('git', [
  'push',
  'origin',
  `HEAD:refs/heads/${branchName}`
], { stdio: 'inherit' });

console.log('Push release-tag naar GitHub; dit start GitHub Actions...');
execFileSync('git', ['push', 'origin', tag], { stdio: 'inherit' });

console.log('');
console.log(`Release ${tag} is naar GitHub gepusht. GitHub Actions bouwt en publiceert de installers na alle controles.`);