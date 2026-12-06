# Astro Icon Bridge

**One icon system. Every framework.**

Astro Icon Bridge is a unified icon integration for Astro that connects
local SVG assets, Iconify collections, Astro components, and framework
islands through optimized shared SVG sprites.

[![npm version](https://img.shields.io/npm/v/astro-icon-bridge?color=blue)](https://www.npmjs.com/package/astro-icon-bridge)
[![npm downloads](https://img.shields.io/npm/dm/astro-icon-bridge)](https://www.npmjs.com/package/astro-icon-bridge)
[![license](https://img.shields.io/npm/l/astro-icon-bridge)](./LICENSE)

Icons are optimized at build time, repeated uses share a sprite, and the package ships no extra runtime to the browser.

**Install in an Astro project**

```sh
pnpm add astro-icon-bridge
```

Full setup, configuration, and API details are in the [**package README**](./packages/astro-icon-bridge/README.md).

---

## This repository

A **pnpm workspace** with the npm package, a manual test app, and documentation site sources.

| Path                                                          | Role                                                                                     |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| [`packages/astro-icon-bridge`](./packages/astro-icon-bridge/) | npm package `astro-icon-bridge`                                                          |
| [`playground/`](./playground/)                                | Astro app used to exercise the integration ([playground README](./playground/README.md)) |
| [`site/`](./site/)                                            | [Starlight](https://starlight.astro.build) docs site (private package in this repo)      |

**Repository:** [github.com/chrismerkand/astro-icon-bridge](https://github.com/chrismerkand/astro-icon-bridge) · **Issues:** [github.com/chrismerkand/astro-icon-bridge/issues](https://github.com/chrismerkand/astro-icon-bridge/issues) · **Docs:** [chrismerkand.github.io/astro-icon-bridge](https://chrismerkand.github.io/astro-icon-bridge/)

## Developing locally

Requires [pnpm](https://pnpm.io) (version pinned in root `package.json`).

```sh
pnpm install
```

```sh
pnpm dev
```

Runs `dev` in every workspace package that defines it (integration build watch, playground, site, etc.). To run only the playground or site:

```sh
pnpm --filter playground dev
```

```sh
pnpm --filter site dev
```

Build the package and site together (as in root `scripts.build`):

```sh
pnpm build
```

```sh
npm run build
```

The root script runs filtered builds for `astro-icon-bridge` and `site`; it invokes **pnpm** internally, so [pnpm](https://pnpm.io) must be available on your `PATH`.

Formatting:

```sh
pnpm format
```

```sh
pnpm lint
```

## Contributing

Read [`CONTRIBUTING.md`](./CONTRIBUTING.md) before opening a pull request. This project follows the [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md), and security issues should be reported privately as described in [`SECURITY.md`](./SECURITY.md).

Maintainers can find the release process in [`RELEASING.md`](./RELEASING.md).

## Origin

Astro Icon Bridge originated from
[sudeep2003/astro-iconset](https://github.com/sudeep2003/astro-iconset).

The original project is distributed under the MIT License.

Astro Icon Bridge is independently maintained and developed
under its own roadmap and release cycle.

Original copyright and license notices are preserved. See [`NOTICE`](./NOTICE).

## License

MIT — see [`LICENSE`](./LICENSE) and [`packages/astro-icon-bridge/package.json`](./packages/astro-icon-bridge/package.json).
