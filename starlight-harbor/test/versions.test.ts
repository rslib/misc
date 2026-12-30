import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pageIn, parseVersions } from '../versions.ts';

const url = 'https://docs.example/rnote/versions.json';
const file = {
  stable: '0.2.0',
  versions: [
    { name: '0.2.0', path: './' },
    { name: 'nightly', path: './nightly/' },
    { name: '0.1.0', path: '0.1.0' },
  ],
};

test('resolves paths against the file and keeps the order', () => {
  const { versions, stable } = parseVersions(file, url);
  assert.deepEqual(
    versions.map(({ name, url, kind }) => [name, url, kind]),
    [
      ['0.2.0', 'https://docs.example/rnote/', 'stable'],
      ['nightly', 'https://docs.example/rnote/nightly/', 'nightly'],
      ['0.1.0', 'https://docs.example/rnote/0.1.0/', 'older'],
    ],
  );
  assert.equal(stable?.name, '0.2.0');
});

test('has no stable version before the first release', () => {
  const list = parseVersions({ stable: null, versions: [{ name: 'nightly', path: './' }] }, url);
  assert.equal(list.stable, undefined);
  assert.equal(list.versions[0].kind, 'nightly');
});

test('skips entries it cannot use', () => {
  const versions = [
    null,
    { name: 'no path' },
    { name: 'script', path: 'javascript:alert(1)' },
    { name: 'other site', path: 'https://evil.example/' },
    { name: 'broken', path: 'https://' },
    { name: 'empty', path: ' ' },
    { name: 'query', path: './1?x=1' },
    { name: 'fragment', path: './1#x' },
    { name: '0.3.0', path: './0.3.0/', extra: true },
  ];
  const list = parseVersions({ stable: '0.3.0', versions, extra: 1 }, url);
  assert.deepEqual(list.versions.map((version) => version.name), ['0.3.0']);
});

test('rejects a file with no list', () => {
  assert.throws(() => parseVersions({ stable: '1' }, url), /no "versions" array/);
  assert.throws(() => parseVersions(null, url), /no "versions" array/);
});

test('maps a page to the same page in another version', () => {
  const [stable, nightly] = parseVersions(file, url).versions;
  assert.equal(
    pageIn(nightly, '/rnote/guides/keys/', '/rnote/'),
    'https://docs.example/rnote/nightly/guides/keys/',
  );
  assert.equal(
    pageIn(stable, '/rnote/nightly/guides/keys/', '/rnote/nightly'),
    'https://docs.example/rnote/guides/keys/',
  );
  assert.equal(pageIn(stable, '/elsewhere/', '/rnote'), 'https://docs.example/rnote/');
  assert.equal(pageIn(stable, '/rnote//evil.example/', '/rnote'), 'https://docs.example/rnote//evil.example/');
});
