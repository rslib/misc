import { fileURLToPath } from 'node:url';
import type { StarlightIcon, StarlightPlugin, StarlightUserConfig } from '@astrojs/starlight/types';
import { COMMANDS_PLUGIN, commandsPlugin } from './commands.ts';

export interface HarborOptions {
  /** Name to show before the site title, such as `rslib` in `rslib / rgit`. */
  org?: string;
  /** The version that this build documents, such as `0.2.0` or `nightly`. Shows the version menu. */
  version?: string;
  /** Where the site serves the list of versions. Defaults to `/versions.json`. */
  versionsUrl?: string;
  /** Starlight icon for each top menu group, by the group label, such as `{ Guides: 'open-book' }`. */
  icons?: Record<string, StarlightIcon>;
}

const styles = ['fonts', 'tokens', 'chrome', 'content', 'code', 'home'].map(
  (name) => `starlight-theme-harbor/styles/${name}.css`,
);

const components = {
  SiteTitle: 'starlight-theme-harbor/components/SiteTitle.astro',
  Banner: 'starlight-theme-harbor/components/Banner.astro',
  PageTitle: 'starlight-theme-harbor/components/PageTitle.astro',
  Sidebar: 'starlight-theme-harbor/components/Sidebar.astro',
  PageSidebar: 'starlight-theme-harbor/components/PageSidebar.astro',
};

const OPTIONS_MODULE = 'virtual:starlight-theme-harbor/options';
const CODE_CONFIG_MODULE = '\0virtual:astro-expressive-code/config';

export default function harborTheme(options: HarborOptions = {}): StarlightPlugin {
  return {
    name: 'starlight-theme-harbor',
    hooks: {
      'config:setup'({ config, updateConfig, addIntegration, logger }) {
        const userCode = typeof config.expressiveCode === 'object' ? config.expressiveCode : {};

        for (const name of Object.keys(components)) {
          if (config.components && name in config.components) {
            logger.warn(`Keeping your ${name} override, so the Harbor ${name} is not shown.`);
          }
        }

        const labels = menuLabels(config.sidebar);
        for (const label of Object.keys(options.icons ?? {})) {
          if (labels && !labels.has(label)) logger.warn(`No top menu group is named "${label}", so its icon is not shown.`);
        }

        updateConfig({
          // User CSS comes last so a site can still adjust any token.
          customCss: [...styles, ...(config.customCss ?? [])],
          components: { ...components, ...config.components },
          expressiveCode:
            config.expressiveCode === false
              ? false
              : {
                  // Code sits on navy in both modes, so one dark theme is enough.
                  themes: ['night-owl'],
                  useStarlightUiThemeColors: false,
                  ...userCode,
                  plugins: [...(userCode.plugins ?? []), commandsPlugin()],
                  styleOverrides: {
                    borderRadius: '0.5rem',
                    borderWidth: '0px',
                    codeFontFamily: 'var(--sl-font-mono)',
                    codeFontSize: 'var(--sl-text-code)',
                    codeLineHeight: '1.6',
                    codePaddingBlock: '0.875rem',
                    codePaddingInline: '1.25rem',
                    codeBackground: 'var(--hb-console)',
                    uiFontFamily: 'var(--sl-font)',
                    ...userCode.styleOverrides,
                    frames: {
                      shadowColor: 'transparent',
                      editorBackground: 'var(--hb-console)',
                      editorTabBarBackground: 'var(--hb-console-bar)',
                      editorTabBarBorderBottomColor: 'transparent',
                      editorActiveTabBackground: 'var(--hb-console)',
                      editorActiveTabForeground: 'var(--hb-on-navy)',
                      editorActiveTabIndicatorTopColor: 'var(--hb-mark)',
                      editorActiveTabIndicatorBottomColor: 'transparent',
                      terminalBackground: 'var(--hb-console)',
                      terminalTitlebarBackground: 'var(--hb-console-bar)',
                      terminalTitlebarForeground: 'var(--hb-on-navy)',
                      terminalTitlebarBorderBottomColor: 'transparent',
                      terminalTitlebarDotsOpacity: '0',
                      inlineButtonForeground: 'var(--hb-note)',
                      inlineButtonBorder: 'transparent',
                      ...userCode.styleOverrides?.frames,
                    },
                  },
                },
        });

        addIntegration({
          name: 'starlight-theme-harbor',
          hooks: {
            'astro:config:setup'({ updateConfig }) {
              updateConfig({
                vite: {
                  // A theme linked from a local folder must use the site's own Starlight.
                  resolve: { dedupe: ['@astrojs/starlight'] },
                  plugins: [
                    {
                      name: 'starlight-theme-harbor-options',
                      resolveId: (id) => (id === OPTIONS_MODULE ? `\0${id}` : undefined),
                      load: (id) => (id === `\0${OPTIONS_MODULE}` ? optionsModule(options) : undefined),
                      transform: (code, id) =>
                        id === CODE_CONFIG_MODULE ? restoreCommandsPlugin(code) : undefined,
                    },
                  ],
                },
              });
            },
          },
        });
      },
    },
  };
}

/** Labels of the top menu groups, or `undefined` when Starlight makes some of them from folder names. */
export function menuLabels(sidebar: StarlightUserConfig['sidebar']): Set<string> | undefined {
  if (!sidebar || sidebar.some((item) => typeof item === 'object' && 'autogenerate' in item)) return undefined;
  return new Set(
    sidebar.flatMap((item) =>
      typeof item === 'object' && 'items' in item ? [item.label, ...Object.values(item.translations ?? {})] : [],
    ),
  );
}

function optionsModule({ org, version, versionsUrl = '/versions.json', icons = {} }: HarborOptions): string {
  return Object.entries({ org, version, versionsUrl, icons })
    .map(([name, value]) => `export const ${name} = ${JSON.stringify(value)};`)
    .join('\n');
}

/**
 * Starlight's `<Code>` component reads its options as JSON, where a plugin function is lost.
 * Put the real plugin back, so `<Code>` builds and gets the same copy buttons.
 */
function restoreCommandsPlugin(code: string): string | undefined {
  // The options are missing when a site turns Expressive Code off.
  if (!code.includes('export const ecIntegrationOptions =')) return;
  const path = fileURLToPath(new URL('./commands.ts', import.meta.url));
  return `import { commandsPlugin } from ${JSON.stringify(path)};
${code.replace('export const ecIntegrationOptions =', 'const jsonOptions =')}
export const ecIntegrationOptions = {
  ...jsonOptions,
  plugins: jsonOptions.plugins?.map((plugin) =>
    plugin.name === ${JSON.stringify(COMMANDS_PLUGIN)} ? commandsPlugin() : plugin,
  ),
};`;
}
