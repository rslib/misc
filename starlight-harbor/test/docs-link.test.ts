import assert from 'node:assert/strict';
import { test } from 'node:test';
import { firstDocsPage } from '../docs-link.ts';

type Sidebar = Parameters<typeof firstDocsPage>[0];

const link = (href: string) => ({ type: 'link', label: href, href, isCurrent: false, badge: undefined, attrs: {} }) as const;
const group = (...entries: Sidebar): Sidebar[number] => ({
  type: 'group',
  label: 'Group',
  entries,
  collapsed: false,
  badge: undefined,
});

test('the docs link opens the first page in the menu, also inside a group', () => {
  assert.equal(firstDocsPage([group(group(), group(link('/nightly/install/'))), link('/nightly/mcp/')], '/nightly/'), '/nightly/install/');
});

test('the docs link skips the home page and other sites', () => {
  const sidebar = [link('/nightly'), link('/nightly/#intro'), link('https://example.com/'), link('//example.com/'), link('/nightly/install')];
  assert.equal(firstDocsPage(sidebar, '/nightly/'), '/nightly/install');
});

test('there is no docs link when the menu has no page for it', () => {
  assert.equal(firstDocsPage([], '/'), undefined);
  assert.equal(firstDocsPage([link('/')], '/'), undefined);
});
