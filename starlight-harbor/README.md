# starlight-theme-harbor

The Harbor Starlight theme for rslib project docs, with a version menu.

Status: early (0.0.x).
Token names and options can change between releases.

## Install

The theme needs `@astrojs/starlight` 0.42 or later.
It is not on npm yet, so install it from a local checkout of this repository.
Run this in the folder of your docs site, with the path from there to the theme:

```sh
npm install --prefix ../misc/starlight-harbor
npm install ../misc/starlight-harbor
```

The first command gets the fonts, because npm links a local folder and does not install what it needs.

Vite serves files only from the site by default, so `astro dev` must be allowed to serve the theme fonts from it.
Add both folders to your Astro config:

```js
vite: { server: { fs: { allow: ['.', '../misc/starlight-harbor'] } } },
```

## Use it

```js
// astro.config.mjs
import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import harborTheme from 'starlight-theme-harbor';

export default defineConfig({
  integrations: [
    starlight({
      title: 'rgit',
      plugins: [harborTheme({ org: 'rslib' })],
    }),
  ],
});
```

The site title shows as `rslib / rgit`.
The `Docs` link beside it opens the first page of your menu, but not the home page or a link to another site.
The header is navy in light and dark mode, so pick a `logo` that is clear on navy.
Your own `customCss` loads after the theme, so you can change any `--sl-*` or `--hb-*` token there.

## Add icons to the menu

Give a top menu group an icon by its label:

```js
harborTheme({
  icons: { 'Get started': 'download', Guides: 'open-book' },
}),
```

The names are from [Starlight's icon list](https://starlight.astro.build/reference/icons/).
On a site with many languages, add the label of each language.
When a group's icon is not in the list, the build stops.

## Put cards side by side

Starlight's `<CardGrid>` joins its cards into one box with thin lines between them.
Use it for a few short facts of the same kind:

```mdx
import { Card, CardGrid } from '@astrojs/starlight/components';

<CardGrid>
  <Card title="Skill" icon="open-book">Tells the agent how to use rgit.</Card>
  <Card title="Tools" icon="setting">Gives the agent its own tools.</Card>
</CardGrid>
```

When each card holds only a code block, the box is navy, so a reader can compare two outputs.
The home page of the example does this.

## Show commands

Add the word `commands` to a shell block to give each line its own copy button.
Two spaces and a `#` start a note, which shows on the right and is not copied.
A `#` inside simple quotes stays in the command, but the theme does not read nested quotes such as `"$(echo "  # a")"`:

````md
```sh commands
rgit agent install         # every agent app found on this machine
rgit agent install claude  # just this one
```
````

A `console` block shows commands with their output.
Each line that starts with `$ ` gets a copy button that copies only the command.

## Many versions

Each version of the docs is its own build in its own folder:

| Address    | What it holds      | When to build it              |
| ---------- | ------------------ | ----------------------------- |
| `/`        | the newest release | at each release               |
| `/0.2.0/`  | that release       | once, at that release         |
| `/nightly/`| trunk              | at each push to trunk         |

Tell the theme which version a build is:

```js
export default defineConfig({
  base: process.env.DOCS_BASE,
  integrations: [
    starlight({
      title: 'rnote',
      plugins: [harborTheme({ org: 'rslib', version: process.env.DOCS_VERSION })],
    }),
  ],
});
```

The version is a release name such as `0.2.0`, or `nightly`.
Without `version`, the theme shows no version menu.

Build a release twice, because the folder name is part of every link in a build:

```sh
DOCS_VERSION=0.2.0 DOCS_BASE=/0.2.0 npx astro build --outDir out/0.2.0
DOCS_VERSION=0.2.0 DOCS_BASE=/ npx astro build --outDir out/root
DOCS_VERSION=nightly DOCS_BASE=/nightly npx astro build --outDir out/nightly
```

Publish `out/root` at `/` and each other folder at its own address.
When you replace `/`, keep the version folders.

Then publish the list of versions as `/versions.json`:

```json
{
  "stable": "0.2.0",
  "versions": [
    { "name": "0.2.0", "path": "./" },
    { "name": "nightly", "path": "./nightly/" },
    { "name": "0.1.0", "path": "./0.1.0/" }
  ]
}
```

- `stable` is the `name` of the newest release, or `null` before the first release.
- `versions` is in menu order.
  List only the versions that you published.
- `path` is relative to `versions.json` and must stay on the same domain.

Publish the list last, so that the menu never links to a build that is not there yet.
Every build reads the list when a page opens, so an old build shows new versions with no rebuild.
The menu opens the same page in the other version, or its first page when that page does not exist.
Nightly and older releases show a notice with a link to the stable docs.

When the site is not at the root of its domain, set the address of the list, such as `versionsUrl: '/rnote/versions.json'`, and put `/rnote` before each base.

Write links between docs pages as relative links, such as `../guides/agents/`.
Astro does not add the version folder to a link that starts with `/`.

## Preview

The `example/` site uses rgit pages to show the theme:

```sh
npm install
cd example
npm install
npm run dev
```

The first `npm install` gets the fonts of the theme.
Open http://localhost:4321.

To see the version menu, build two releases and a nightly in the same folder and serve them:

```sh
npm run build:versions
python3 -m http.server --directory dist 8000
```

Open http://localhost:8000.

## Design

[`DESIGN.md`](DESIGN.md) holds the palette, the type, the layout rules and the reasons for them.

## License

MIT. See [`LICENSE`](LICENSE).
