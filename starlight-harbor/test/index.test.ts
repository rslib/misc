import assert from 'node:assert/strict';
import { test } from 'node:test';
import { menuLabels } from '../index.ts';

test('the menu labels are the top groups in each language', () => {
  const labels = menuLabels([
    'intro',
    { label: 'Home', link: '/' },
    { label: 'Guides', translations: { fr: 'Aides' }, items: [{ label: 'Inner', items: [] }] },
  ]);
  assert.deepEqual([...labels!], ['Guides', 'Aides']);
});

test('the menu labels are not known when Starlight makes the groups from folders', () => {
  assert.equal(menuLabels(undefined), undefined);
  assert.equal(menuLabels([{ autogenerate: { directory: 'guides' } }]), undefined);
});
