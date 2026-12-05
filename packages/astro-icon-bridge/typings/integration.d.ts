import type { IconifyJSON, SVGOOptions } from "./iconify";

export type IconBridgeOptions = {
  /**
   * Iconify packs and icon names to include in `virtual:astro-icon-bridge` (used with `<Icon name="…" />`).
   * For local SVGs without a shared directory, prefer importing with the `?icon` query and `<Icon icon={…} />`.
   */
  include?: Record<string, ["*"] | string[]>;
  /**
   * Root directory (or directories) for the default **`local`** icon set.
   * Multiple entries merge into one `local` set; duplicate icon keys across folders throw at build time.
   * Do not set together with `iconDirs.local`.
   * @default "src/icons"
   */
  iconDir?: string | string[];
  /**
   * Named filesystem directories for local icons. Each key becomes an Iconify prefix:
   * use `<Icon name="prefix:icon-name" />` (for example `brand:logo`).
   * Use `local` as the key to set the default local set instead of {@link IconBridgeOptions.iconDir}.
   * Do not set both `iconDirs.local` and `iconDir`.
   */
  iconDirs?: Record<string, string>;
  /**
   * @default { plugins: ['preset-default'] }
   */
  svgoOptions?: SVGOOptions;
  /**
   * Attribute used to expose icon metadata on rendered SVGs.
   * Set to false to disable.
   * @default "data-icon"
   */
  dataAttr?: string | false;
};

/** Serialized into `virtual:astro-icon-bridge` alongside `include`. */
export type IconBridgeVirtualConfig = Pick<IconBridgeOptions, "include"> & {
  /** Prefixes for filesystem-backed sets: `local` (when configured) plus each `iconDirs` key except `local`. */
  localIconSets?: string[];
  dataAttr: string | false;
};

export type IconCollection = IconifyJSON;
export type IconBridgeCollectionMap = Record<string, IconCollection>;
