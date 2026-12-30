import { pageIn, parseVersions, type Version, type VersionList } from './versions.ts';

let list: Promise<VersionList> | undefined;

/** Load `versions.json` once per page. Rejects when the file is missing or broken. */
export function loadVersions(url: string): Promise<VersionList> {
  // Old pages must see a new release at once, so always ask the server whether the file changed.
  list ??= fetch(url, { cache: 'no-cache' }).then(async (response) => {
    if (!response.ok) throw new Error(`${url} answered HTTP ${response.status}`);
    // A redirect to another site must not decide where the menu leads.
    if (new URL(response.url).origin !== location.origin) throw new Error(`${url} left this site`);
    return parseVersions(await response.json(), response.url);
  });
  return list;
}

/** Point `link` at this page in `version`, or at the version's first page when this page is not there. */
export function linkToVersion(link: HTMLAnchorElement, version: Version, base: string) {
  link.href = version.url;

  let samePage: Promise<string | undefined> | undefined;
  const findPage = async () => {
    const page = await (samePage ??= pageExists(pageIn(version, location.pathname, base)));
    if (page) link.href = page + location.hash;
  };

  link.addEventListener('pointerenter', findPage);
  link.addEventListener('focus', findPage);
  link.addEventListener('pointerdown', findPage);
  link.addEventListener('click', async (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    await findPage();
    location.href = link.href;
  });
}

async function pageExists(url: string): Promise<string | undefined> {
  try {
    return (await fetch(url, { method: 'HEAD' })).ok ? url : undefined;
  } catch {
    // Offline or blocked: the version's first page is the safe target.
    return undefined;
  }
}
