
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

// Lees de huidige applicatieversie.
const current = JSON.parse(
  readFileSync('package.json', 'utf8')
).version;

// Parse uitsluitend versies in formaat X.Y.Z of vX.Y.Z.
function parseVersion(version) {
  const match = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(version);

  return match
    ? match.slice(1).map(Number)
    : null;
}

// Vergelijk versienummers numeriek.
function compareVersions(a, b) {
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) {
      return a[i] - b[i];
    }
  }

  return 0;
}

// Lees lokale Git-tags.
const localTags = execFileSync(
  'git',
  ['tag', '--list'],
  { encoding: 'utf8' }
)
  .split(/\r?\n/)
  .filter(tag => /^v\d+\.\d+\.\d+$/.test(tag));

// Lees remote Git-tags rechtstreeks vanaf origin.
const remoteOutput = execFileSync(
  'git',
  ['ls-remote', '--tags', 'origin'],
  { encoding: 'utf8' }
);

const remoteTags = remoteOutput
  .split(/\r?\n/)
  .map(line => line.split('\t')[1])
  .filter(ref =>
    ref && /^refs\/tags\/v\d+\.\d+\.\d+$/.test(ref)
  )
  .map(ref => ref.replace('refs/tags/', ''));

// Combineer lokale en remote tags zonder duplicaten.
const allTags = [...new Set([
  ...localTags,
  ...remoteTags
])];

// Zet alle geldige tags om naar versienummers.
const versions = allTags
  .map(tag => ({
    tag,
    parts: parseVersion(tag)
  }))
  .filter(item => item.parts !== null)
  .sort((a, b) =>
    compareVersions(b.parts, a.parts)
  );

// Stop als er geen geldige tags zijn.
if (versions.length === 0) {
  throw new Error('Geen geldige release-tags gevonden.');
}

// Bepaal de hoogste bestaande versie.
const latest = versions[0];
const latestVersion = latest.parts.join('.');

// Controleer of package.json overeenkomt.
if (current !== latestVersion) {
  throw new Error(
    `Versieverschil: package.json=${current}, hoogste Git-tag=${latest.tag}.`
  );
}

// Verhoog uitsluitend het patchnummer.
const next = [...latest.parts];
next[2]++;

const nextVersion = next.join('.');
const nextTag = `v${nextVersion}`;

// Extra bescherming tegen bestaande tags.
if (allTags.includes(nextTag)) {
  throw new Error(
    `Release afgebroken: ${nextTag} bestaat al.`
  );
}

// Toon het resultaat.
console.log('');
console.log('SDJFAM CHAT - RELEASEVERSIECONTROLE');
console.log('-----------------------------------');
console.log(`Hoogste Git-tag : ${latest.tag}`);
console.log(`Lokale tags     : ${localTags.length}`);
console.log(`Remote tags     : ${remoteTags.length}`);
console.log(`Huidige versie  : ${current}`);
console.log(`Volgende versie : ${nextVersion}`);
console.log(`Nieuwe tag      : ${nextTag}`);
console.log('Dubbele tag     : nee');
console.log('');
console.log('Controle geslaagd. Er zijn geen bestanden gewijzigd.');
