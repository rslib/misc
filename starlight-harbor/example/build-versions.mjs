// Build a sample site with two releases and a nightly, in the order that a real project publishes them.
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';

const site = 'dist';
const temporary = 'node_modules/.version-build';
const folders = new Set();

function build(version, folder) {
  execFileSync('npx', ['astro', 'build'], {
    stdio: 'inherit',
    env: { ...process.env, DOCS_VERSION: version, DOCS_BASE: `/${folder}`, DOCS_OUT: temporary },
  });
  if (folder) {
    folders.add(folder);
    rmSync(`${site}/${folder}`, { recursive: true, force: true });
  } else {
    // Drop the pages of the release before, but keep each version folder.
    for (const name of readdirSync(site)) {
      if (!folders.has(name) && name !== 'versions.json') rmSync(`${site}/${name}`, { recursive: true });
    }
  }
  cpSync(temporary, `${site}/${folder}`, { recursive: true });
  rmSync(temporary, { recursive: true });
}

function publishList(stable, versions) {
  writeFileSync(`${site}/versions.json`, `${JSON.stringify({ stable, versions }, null, 2)}\n`);
}

// A build cannot move to another folder, because its links hold the folder name.
// So a release is built twice: its own folder stays for good, and the next release replaces the root.
function release(version) {
  build(version, version);
  build(version, '');
}

rmSync(site, { recursive: true, force: true });
mkdirSync(site);

release('0.1.0');
publishList('0.1.0', [{ name: '0.1.0', path: './' }]);

release('0.2.0');
build('nightly', 'nightly');
publishList('0.2.0', [
  { name: '0.2.0', path: './' },
  { name: 'nightly', path: './nightly/' },
  { name: '0.1.0', path: './0.1.0/' },
]);
