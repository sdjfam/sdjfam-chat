
import { readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const versionIndex = args.indexOf('--version');
const version = versionIndex >= 0 ? args[versionIndex + 1] : null;
const apply = args.includes('--apply');

if (!version || !/^\d+\.\d+\.\d+$/.test(version)) {
  throw new Error(
    'Gebruik: node scripts/set-release-version.mjs --version 2.0.2 [--apply]'
  );
}

const files = {
  package: 'package.json',
  lock: 'package-lock.json',
  tauri: 'src-tauri/tauri.conf.json'
};

const packageJson = JSON.parse(readFileSync(files.package, 'utf8'));
const packageLock = JSON.parse(readFileSync(files.lock, 'utf8'));
const tauriConfig = JSON.parse(readFileSync(files.tauri, 'utf8'));

if (
  packageJson.version !== packageLock.version ||
  packageJson.version !== packageLock.packages?.['']?.version ||
  packageJson.version !== tauriConfig.version
) {
  throw new Error('Bestaande versienummers zijn niet synchroon.');
}

const current = packageJson.version;

function compare(a, b) {
  const left = a.split('.').map(Number);
  const right = b.split('.').map(Number);

  for (let i = 0; i < 3; i++) {
    if (left[i] !== right[i]) {
      return left[i] - right[i];
    }
  }

  return 0;
}

if (compare(version, current) <= 0) {
  throw new Error(
    `Nieuwe versie ${version} moet hoger zijn dan ${current}.`
  );
}

packageJson.version = version;
packageLock.version = version;
packageLock.packages[''].version = version;
tauriConfig.version = version;

const output = [
  [files.package, packageJson],
  [files.lock, packageLock],
  [files.tauri, tauriConfig]
];

console.log(`Huidige versie : ${current}`);
console.log(`Nieuwe versie  : ${version}`);
console.log('Bestanden:');

for (const [file] of output) {
  console.log(`- ${file}`);
}

if (!apply) {
  console.log('');
  console.log('DRY-RUN: er zijn geen bestanden gewijzigd.');
  console.log('Gebruik --apply om de wijzigingen uit te voeren.');
  process.exit(0);
}

for (const [file, data] of output) {
  writeFileSync(file, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

console.log('');
console.log('Versienummers succesvol gesynchroniseerd.');
