# Astro Icon Bridge

**One icon system. Every framework.**

[![npm version](https://img.shields.io/npm/v/astro-icon-bridge?color=blue)](https://www.npmjs.com/package/astro-icon-bridge)
[![npm downloads](https://img.shields.io/npm/dm/astro-icon-bridge)](https://www.npmjs.com/package/astro-icon-bridge)
[![license](https://img.shields.io/npm/l/astro-icon-bridge)](./LICENSE)

An [Astro integration](https://docs.astro.build/en/guides/integrations-guide/) that adds an `Icon` component which renders optimized SVGs ahead of rendering. Local files and [Iconify](https://iconify.design) sets are optimized with [SVGO](https://github.com/svg/svgo). Every non-inline icon uses a shared `<symbol>` / `<use>` sprite, and repeated icons share one symbol. No separate icon runtime ships to the browser.

**Features**

- Local icons from `src/icons/` (or your own paths), with optional named prefixes
- Iconify collections via `@iconify-json/*` packages
- Optional `*.svg?icon` imports for one-off files without a shared directory
- Wrapper components for React, Vue, Svelte, Preact, and Solid (install only what you use)

## Why astro-icon-bridge?

| Feature                               | astro-icon-bridge | astro-icon and others |
| ------------------------------------- | ----------------- | --------------------- |
| Local icons from `src/icons/`         | ✅                | ✅                    |
| Iconify collections                   | ✅                | ✅                    |
| SVG sprite deduplication              | ✅                | ❌                    |
| Per-directory named prefixes          | ✅                | ❌                    |
| `?icon` import for one-off SVGs       | ✅                | ❌                    |
| React / Vue / Svelte / Preact / Solid | ✅                | ❌                    |
| No separate icon runtime              | ✅                | ❌                    |
| SVGO optimization                     | ✅                | ✅                    |

- [Installation](#installation)
- [Usage](#usage)
  - [Local icons](#local-icons)
  - [Iconify icons](#iconify-icons)
  - [Imported SVGs (`?icon`)](#imported-svgs-icon)
  - [Props](#props)
  - [Styling](#styling)
  - [Framework islands](#framework-islands)
- [Configuration](#configuration)
- [Contributing](#contributing)
- [Changelog](#changelog)

## Installation

```sh
npm install astro-icon-bridge
```

```sh
pnpm add astro-icon-bridge
```

```sh
yarn add astro-icon-bridge
```

Register the integration in **`astro.config.mjs`**:

```js
import { defineConfig } from "astro/config";
import iconBridge from "astro-icon-bridge";

export default defineConfig({
  integrations: [iconBridge()],
});
```

**Peer dependency:** `astro` (see `package.json` for the supported range). Framework packages (`react`, `vue`, etc.) are optional and only needed if you use the matching `astro-icon-bridge/*` entry.

If something breaks, [open an issue](https://github.com/chrismerkand/astro-icon-bridge/issues).

## Usage

### Local icons

1. Add SVG files under `src/icons/` (or [configure](#icondir) another directory).
2. Reference a file by its basename (no extension) with the `name` prop.

```astro
---
import { Icon } from "astro-icon-bridge/components";
---

<Icon name="close" />
```

### Iconify icons

1. Pick a set on [Iconify Icon Sets](https://icon-sets.iconify.design/).
2. Install the JSON package, for example: `npm i -D @iconify-json/mdi`
3. Use `set:icon-name` in `name` (for example `mdi:account`).

```astro
---
import { Icon } from "astro-icon-bridge/components";
---

<Icon name="mdi:account" />
```

Use [`include`](#include) to filter which Iconify icons are loaded. It also limits the server bundle for server output.

### Imported SVGs (`?icon`)

You can import a single file as Iconify-compatible data and pass it to `icon` instead of `name`:

```astro
---
import { Icon } from "astro-icon-bridge/components";
import logo from "../assets/logo.svg?icon";
---

<Icon icon={logo} title="Logo" />
```

Use either `name` or `icon`, not both.

For TypeScript, reference the package’s SVG module types (for example add `"astro-icon-bridge/svg-icon"` to `compilerOptions.types`, or use a triple-slash reference in a `.d.ts` file).

### Props

The `Icon` component accepts standard SVG/HTML attributes (including ARIA). Commonly used options:

| Prop               | Description                                                 |
| ------------------ | ----------------------------------------------------------- |
| `name`             | Local basename or `set:icon` for Iconify                    |
| `icon`             | Data from `import x from "…svg?icon"`                       |
| `size`             | Sets both `width` and `height` when provided                |
| `width` / `height` | Explicit dimensions                                         |
| `title` / `desc`   | Accessible name and description                             |
| `is:inline`        | When `true`, inlines markup without the sprite path (Astro) |

See [`Icon.astro`](./components/Icon.astro) for the full implementation.

### Styling

Target icons with `[data-icon]`, or a specific file with `[data-icon="close"]` (local) or the full `name` string for Iconify.

```astro
---
import { Icon } from "astro-icon-bridge/components";
---

<style>
  [data-icon] {
    color: blue;
  }
  [data-icon="annotation"] {
    color: red;
  }
</style>

<Icon name="adjustment" />
<Icon name="annotation" />

<Icon name="annotation" class="text-red-500" />
```

The `class` / `className` props work with Tailwind, UnoCSS, or plain CSS. See the [CSS & styling guide](https://chrismerkand.github.io/astro-icon-bridge/guides/styling/) for UnoCSS setup and sprite styling notes.

### Framework islands

Use the matching subpath so icons work inside framework components:

- `astro-icon-bridge/react`
- `astro-icon-bridge/vue`
- `astro-icon-bridge/svelte`
- `astro-icon-bridge/preact`
- `astro-icon-bridge/solid`

Install the corresponding peer (`react`, `vue`, etc.) for the integration you use.

Framework components use the same shared sprite system as the Astro `Icon`. During SSR they emit a fallback `<symbol>` inside the rendered `<svg>`; on the client they register it in `#icon-sprite` and render a `<use>`. Pass **`isInline`** to render a full inline `<svg>` instead (the framework equivalent of `is:inline`).

You can still compose with Astro’s [slots and children](https://docs.astro.build/en/guides/framework-components/#passing-children-to-framework-components) where the framework supports it.

## Configuration

Options are passed to `iconBridge({ ... })` in `astro.config.mjs`.

### `include`

Filter which Iconify icons are loaded in every output mode. In `output: 'server'` this also controls the server bundle; in static builds it limits build-time data and the generated `Icon` name union. Unlisted icons are unavailable.

```js
import { defineConfig } from "astro/config";
import iconBridge from "astro-icon-bridge";

export default defineConfig({
  integrations: [
    iconBridge({
      include: {
        mdi: ["account", "home"],
        // mdi: ["*"], // entire Material Design set (large)
      },
    }),
  ],
});
```

### `iconDir`

Default is `src/icons`. Set a string or an array of directories merged into the **`local`** set (unprefixed names). Duplicate names across folders fail the build.

```js
iconBridge({
  iconDir: "src/assets/icons",
});
```

```js
iconBridge({
  iconDir: ["src/icons", "src/assets/icons"],
});
```

### `iconDirs`

Named directories become prefixes: `brand:logo`, `ui:menu`, etc.

```js
iconBridge({
  iconDirs: {
    brand: "src/brand-icons",
    ui: "src/ui-icons",
  },
});
```

To use only `iconDirs` for the default local set, set `iconDirs.local` instead of `iconDir`. Do not set both `iconDir` and `iconDirs.local`.

### `dataAttr`

The data attribute added to each rendered icon for CSS targeting. Defaults to `"data-icon"`. Pass a custom string to rename it, or `false` to remove it entirely.

```js
iconBridge({
  dataAttr: "data-astro-icon", // or false to disable
});
```

### `svgoOptions`

Override default SVGO behavior. See [SVGO configuration](https://github.com/svg/svgo#configuration).

```js
import { defineConfig } from "astro/config";
import iconBridge from "astro-icon-bridge";

export default defineConfig({
  integrations: [
    iconBridge({
      svgoOptions: {
        multipass: true,
        plugins: [
          {
            name: "preset-default",
            params: {
              overrides: {
                inlineStyles: {
                  onlyMatchedOnce: false,
                },
                removeDoctype: false,
              },
            },
          },
        ],
      },
    }),
  ],
});
```

## Contributing

Issues and pull requests are welcome at [github.com/chrismerkand/astro-icon-bridge](https://github.com/chrismerkand/astro-icon-bridge).

## Origin

Astro Icon Bridge originated from
[sudeep2003/astro-iconset](https://github.com/sudeep2003/astro-iconset).

The original project is distributed under the MIT License. Original copyright
and license notices are preserved. See the repository [`NOTICE`](../../NOTICE).

## Changelog

See [CHANGELOG.md](CHANGELOG.md).
