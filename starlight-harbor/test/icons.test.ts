import assert from 'node:assert/strict';
import { test } from 'node:test';
import { standaloneSvg } from '../icons.ts';

test('an icon has a namespace and no attribute without a value', () => {
  assert.equal(
    standaloneSvg('<svg width="16" data-astro-cid-hkc32dio><path d="M1 2" data-astro-cid-hkc32dio/></svg>'),
    '<svg xmlns="http://www.w3.org/2000/svg" width="16"><path d="M1 2"/></svg>',
  );
});
