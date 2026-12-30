import type { StarlightRouteData } from '@astrojs/starlight/route-data';

const EXTERNAL = /^([a-z][a-z\d+.-]*:|\/\/)/i;
const pageOf = (href: string) => href.replace(/[?#].*$/, '').replace(/\/$/, '');

/** Address of the first page in the menu, without the home page and links to other sites. */
export function firstDocsPage(sidebar: StarlightRouteData['sidebar'], home: string): string | undefined {
  for (const entry of sidebar) {
    if (entry.type === 'group') {
      const href = firstDocsPage(entry.entries, home);
      if (href) return href;
    } else if (!EXTERNAL.test(entry.href) && pageOf(entry.href) !== pageOf(home)) {
      return entry.href;
    }
  }
}
