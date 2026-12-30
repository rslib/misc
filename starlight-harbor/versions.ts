export const NIGHTLY = 'nightly';

/** The name to show for a version. */
export function versionLabel(name: string): string {
  return name === NIGHTLY ? 'Nightly' : name;
}

export type VersionKind = 'stable' | 'nightly' | 'older';

export interface Version {
  name: string;
  /** Absolute URL of the version's first page. */
  url: string;
  kind: VersionKind;
}

export interface VersionList {
  versions: Version[];
  /** `undefined` before the first release. */
  stable: Version | undefined;
}

/**
 * Read the content of a `versions.json` file that was loaded from `listUrl`.
 *
 * Published docs are never rebuilt, so an old page can meet a newer file.
 * Unknown fields and entries that cannot be used are skipped.
 * Throws only when the file has no `versions` array.
 */
export function parseVersions(data: unknown, listUrl: string): VersionList {
  const { stable, versions } = (data ?? {}) as { stable?: unknown; versions?: unknown };
  if (!Array.isArray(versions)) throw new Error(`${listUrl} has no "versions" array`);

  const list: Version[] = [];
  for (const entry of versions) {
    const { name, path } = (entry ?? {}) as { name?: unknown; path?: unknown };
    if (typeof name !== 'string' || !name || typeof path !== 'string') continue;
    if (!path.trim() || /[?#]/.test(path) || !URL.canParse(path, listUrl)) continue;
    const url = new URL(path, listUrl);
    if (!url.pathname.endsWith('/')) url.pathname += '/';
    if (url.origin !== new URL(listUrl).origin) continue;
    const kind = name === stable ? 'stable' : name === NIGHTLY ? 'nightly' : 'older';
    list.push({ name, url: url.href, kind });
  }
  return { versions: list, stable: list.find((version) => version.kind === 'stable') };
}

/** The URL in `version` of the page at `pathname`, for a site that is built with the base path `base`. */
export function pageIn(version: Version, pathname: string, base: string): string {
  const root = base.endsWith('/') ? base : `${base}/`;
  const page = pathname.startsWith(root) ? pathname.slice(root.length) : '';
  return new URL(`./${page}`, version.url).href;
}
