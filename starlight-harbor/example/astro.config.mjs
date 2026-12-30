import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import harborTheme from 'starlight-theme-harbor';

export default defineConfig({
  // build-versions.mjs sets these for each version.
  base: process.env.DOCS_BASE,
  outDir: process.env.DOCS_OUT,
  // The theme is linked from the parent folder, so Vite must serve its fonts from there.
  vite: { server: { fs: { allow: ['..'] } } },
  integrations: [
    starlight({
      title: 'rgit',
      description: 'A git client for people and coding agents.',
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/rslib/rgit' }],
      editLink: { baseUrl: 'https://github.com/rslib/misc/edit/trunk/starlight-harbor/example/' },
      plugins: [
        harborTheme({
          org: 'rslib',
          version: process.env.DOCS_VERSION,
          icons: { 'Get started': 'download', Guides: 'open-book', Reference: 'window' },
        }),
      ],
      sidebar: [
        { label: 'Get started', items: ['getting-started'] },
        { label: 'Guides', items: [{ autogenerate: { directory: 'guides' } }] },
        { label: 'Reference', items: [{ autogenerate: { directory: 'reference' } }] },
      ],
    }),
  ],
});
