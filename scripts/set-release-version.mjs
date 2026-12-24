import { readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const versionIndex = args.indexOf('--version');
const version = versionIndex >= 0 ? args[versionIndex + 1] : null;
const apply = args.includes('--apply');

if (!version || !/^\d+\.\d+\.\d+$/.test(version)) {
  throw new Error('Gebruik: node scripts/set-release-version.mjs --version X.Y.Z [--apply]');
}

const files = {
  package: 'package.json',
  lock: 'package-lock.json',
  tauri: 'src-tauri/tauri.conf.json',
  cargo: 'src-tauri/Cargo.toml',
  cargoLock: 'src-tauri/Cargo.lock'
};

const packageJson = JSON.parse(readFileSync(files.package, 'utf8'));
const packageLock = JSON.parse(readFileSync(files.lock, 'utf8'));
const tauriConfig = JSON.parse(readFileSync(files.tauri, 'utf8'));
let cargo = readFileSync(files.cargo, 'utf8');
let cargoLock = readFileSync(files.cargoLock, 'utf8');

const current = packageJson.version;

if (
  packageLock.version !== current ||
  packageLock.packages?.['']?.version !== current ||
  tauriConfig.version !== current
) {
  throw new Error('Bestaande versienummers zijn niet synchroon.');
}

const cargoMatch = cargo.match(/^\[package\]\s*\r?\n(?:(?!^\[).*\r?\n)*?^version\s*=\s*"([^"]+)"/m);
if (!cargoMatch || cargoMatch[1] !== current) {
  throw new Error('Cargo.toml-versie ontbreekt of wijkt af.');
}

const lockPattern = /(\[\[package\]\]\r?\nname = "sdjfam-chat"\r?\nversion = ")[^"]+(")/g;
const lockMatches = [...cargoLock.matchAll(lockPattern)];

if (lockMatches.length !== 1) {
  throw new Error(`Expected exactly one sdjfam-chat entry in Cargo.lock; found: ${lockMatches.length}.`);
}

if (lockMatches[0][0].split('"')[3] !== current) {
  throw new Error('Cargo.lock-versie wijkt af van package.json.');
}

const compare = (a, b) => {
  const x = a.split('.').map(Number);
  const y = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    if (x[i] !== y[i]) return x[i] - y[i];
  }
  return 0;
};

if (compare(version, current) <= 0) {
  throw new Error(`Nieuwe versie ${version} moet hoger zijn dan ${current}.`);
}

packageJson.version = version;
packageLock.version = version;
packageLock.packages[''].version = version;
tauriConfig.version = version;
cargo = cargo.replace(cargoMatch[0], cargoMatch[0].replace(cargoMatch[1], version));
cargoLock = cargoLock.replace(lockPattern, `$1${version}$2`);

console.log(`Huidige versie: ${current}`);
console.log(`Nieuwe versie:  ${version}`);
console.log('Te synchroniseren bestanden:');
for (const file of Object.values(files)) console.log(`- ${file}`);

if (!apply) {
  console.log('DRY-RUN: niets gewijzigd.');
  process.exit(0);
}

writeFileSync(files.package, JSON.stringify(packageJson, null, 2) + '\n');
writeFileSync(files.lock, JSON.stringify(packageLock, null, 2) + '\n');
writeFileSync(files.tauri, JSON.stringify(tauriConfig, null, 2) + '\n');
writeFileSync(files.cargo, cargo);
writeFileSync(files.cargoLock, cargoLock);

console.log('Alle vijf versiebestanden zijn bijgewerkt.');