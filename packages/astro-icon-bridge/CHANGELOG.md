# astro-icon-bridge Changelog

## 0.1.3

### Patch Changes

- [#23](https://github.com/chrismerkand/astro-icon-bridge/pull/23) [`8e24ff2961b8c707157bf692f9d0fbb25e8b7b255470d98859548dd727c5b41c`](https://github.com/chrismerkand/astro-icon-bridge/commit/8e24ff2961b8c707157bf692f9d0fbb25e8b7b255470d98859548dd727c5b41c) Thanks [@chrismerkand](https://github.com/chrismerkand)! - Fix static sprite collection for pages whose `<body>` has attributes, and stop shipping the sprite-relocation script in static builds. The helper is now injected only for dev and server output, where it is needed.

## 0.1.2

### Patch Changes

- [#21](https://github.com/chrismerkand/astro-icon-bridge/pull/21) [`addd105158137ca0d43db68a900561a5d353af892faa4534d4ba1be1e23abb5f`](https://github.com/chrismerkand/astro-icon-bridge/commit/addd105158137ca0d43db68a900561a5d353af892faa4534d4ba1be1e23abb5f) Thanks [@chrismerkand](https://github.com/chrismerkand)! - Fix the Solid component in Vite dev mode by excluding the public framework entry points from dependency optimization. Vite/Rolldown was pre-bundling `astro-icon-bridge/solid` with the default JSX runtime and failed to find the `jsx` export in `solid-js`.

## 0.1.1

### Patch Changes

- [#19](https://github.com/chrismerkand/astro-icon-bridge/pull/19) [`2a177872e34c0bdce8e1e78c47d5ee597febfb00c1a6c56044a5528e4f1ef33f`](https://github.com/chrismerkand/astro-icon-bridge/commit/2a177872e34c0bdce8e1e78c47d5ee597febfb00c1a6c56044a5528e4f1ef33f) Thanks [@chrismerkand](https://github.com/chrismerkand)! - Fix framework component builds by shipping the client sprite registry inside `components/`. `astro-icon-bridge@0.1.0` failed to resolve `../../src/sprite-registry` for React, Vue, Svelte, Preact, and Solid consumers because `src/` is not included in the npm package.

## 0.1.0

### Breaking

- Renamed the package and integration from `astro-iconset` to `astro-icon-bridge`.
- Renamed the `IntegrationOptions` type to `IconBridgeOptions` and exported it from the package root.
- Renamed the generated virtual module from `virtual:astro-iconset` to `virtual:astro-icon-bridge`.
- Renamed the `?icon` marker in `data-icon` from `astro-iconset:import` to `astro-icon-bridge:import`.

### Minor

- Astro and framework components now share one sprite system: symbol IDs are stable (`icon:<set>:<name>` and `icon:import:<hash>`), framework components register missing symbols in the client sprite, and SSR emits fallback symbols.
- Added an `isInline` prop to the React, Vue, Svelte, Preact, and Solid components to opt out of sprite rendering (the Astro component keeps `is:inline`).

## 0.0.6

### Patch

- Resilient icon loading: missing icon directories and un-optimizable SVGs (e.g. embedded raster images) now warn instead of aborting the build.
- Fix: `?icon` imports resolve through Vite, adding support for path aliases including tsconfig `paths` and `resolve.alias`.
- Fix: deduplicate the "Loaded icons from …" dev log across SSR/client module evaluations.
- New `dataAttr` integration option to rename (`dataAttr: "data-astro-icon"`) or disable (`dataAttr: false`) the `data-icon` attribute. Defaults to `data-icon` (backward compatible).

## 0.0.5

### Patch

- Refactor: icon-resolution logic extracted into a shared `core.ts` — eliminates duplication across all framework components.
- Fix: throws a clear error when neither `name` nor `icon` is provided.

## 0.0.4

### Patch

- Fix: `size` no longer overrides an explicit `width` or `height` — it only fills the axis left unset.
- Fix: failed icon-collection loads now abort the build instead of silently producing an empty icon map.
- Fix: optional chaining on `tryGetHash` prevents a crash on a missing or empty `.astro/icon.d.ts`.
- Framework `Icon` components (React, Preact, Vue, Svelte, Solid) now throw when both `name` and `icon` are provided, and warn in dev when `size` is mixed with `width`/`height`.
- `?icon` imports now set `data-icon="astro-icon-bridge:import"` for a consistent CSS hook.
- Solid: `computed()` is called once per render instead of twice.

## 0.0.3

### Patch

- Fix: exclude framework sub-packages (`react`, `preact`, `solid`, `svelte`, `vue`) from Vite's `optimizeDeps` in the integration hook, preventing the "Could not resolve virtual:astro-icon-bridge" error on dev server startup when framework `Icon` components are used.

## 0.0.2

### Initial release

- `<Icon />` Astro component with automatic SVG inlining and sprite deduplication
- Local SVG support via `src/icons/` (configurable with `iconDir` / `iconDirs`)
- [Iconify](https://iconify.design/) icon-set support via `@iconify-json/*` packages
- `include` option to tree-shake Iconify icons in server output builds
- Automatic SVGO optimisation with configurable `svgoOptions`
- Named local icon sets (`iconDirs`) for multi-prefix workflows
- Framework components for React, Vue, Svelte, Preact, and Solid (`astro-icon-bridge/react`, etc.)
- Full TypeScript support — `Icon` name union auto-generated on `astro dev` / `astro build`
- `title` and `desc` props for accessible labelled icons
- `size`, `width`, and `height` props for responsive scaling
- `is:inline` escape-hatch to bypass sprite deduplication per-instance

## 0.0.1

Placeholder release
