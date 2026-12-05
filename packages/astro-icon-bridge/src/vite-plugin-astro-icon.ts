import type { AstroConfig, AstroIntegrationLogger } from "astro";
import { createHash } from "node:crypto";
import {
  dirname,
  isAbsolute,
  join,
  normalize,
  parse,
  resolve,
  sep,
} from "node:path";
import { fileURLToPath } from "node:url";
import { Buffer } from "node:buffer";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import type { Plugin } from "vite";
import type {
  IconBridgeCollectionMap,
  IconCollection,
  IconBridgeOptions,
} from "../typings/integration";
import {
  loadLocalCollectionFromDir,
  loadMergedLocalIconDirs,
} from "./loaders/loadLocalCollection.js";
import loadIconifyCollections from "./loaders/loadIconifyCollections.js";
import processSvgFile from "./loaders/processSvgFile.js";

interface PluginContext extends Pick<AstroConfig, "root" | "output"> {
  logger: AstroIntegrationLogger;
}

const DEFAULT_ICON_DIR = "src/icons";

function validateIconifyPrefixKey(key: string): void {
  if (!/^[a-z][a-z0-9-]*$/.test(key)) {
    throw new Error(
      `[astro-icon-bridge] Invalid iconDirs key "${key}". Use a lowercase Iconify-style prefix (letters, digits, hyphens).`,
    );
  }
}

function dedupeResolvedPaths(paths: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const p of paths) {
    const n = normalize(p);
    if (seen.has(n)) {
      throw new Error(
        `[astro-icon-bridge] Duplicate iconDir path after resolve: "${p}"`,
      );
    }
    seen.add(n);
    out.push(p);
  }
  return out;
}

function resolveLocalIconConfig(opts: IconBridgeOptions, root: URL) {
  const rootPath = fileURLToPath(root);
  const { iconDirs } = opts;

  if (
    iconDirs?.local !== undefined &&
    "iconDir" in opts &&
    opts.iconDir !== undefined
  ) {
    throw new Error(
      "[astro-icon-bridge] Use either `iconDir` or `iconDirs.local`, not both.",
    );
  }

  const localIsDefault =
    iconDirs?.local === undefined && opts.iconDir === undefined;

  let localRelPaths: string[];
  if (iconDirs?.local !== undefined) {
    localRelPaths = [iconDirs.local];
  } else {
    const raw = opts.iconDir !== undefined ? opts.iconDir : DEFAULT_ICON_DIR;
    if (Array.isArray(raw)) {
      if (raw.length === 0) {
        throw new Error(
          "[astro-icon-bridge] iconDir cannot be an empty array.",
        );
      }
      localRelPaths = raw;
    } else {
      localRelPaths = [raw];
    }
  }

  const localRootsAbs = dedupeResolvedPaths(
    localRelPaths.map((p) => resolve(rootPath, p)),
  );

  const namedDirs: Record<string, string> = {};
  if (iconDirs) {
    for (const [prefix, relPath] of Object.entries(iconDirs)) {
      if (prefix === "local") {
        continue;
      }
      validateIconifyPrefixKey(prefix);
      namedDirs[prefix] = resolve(rootPath, relPath);
    }
  }

  const seenPaths = new Set(localRootsAbs.map((p) => normalize(p)));
  for (const [prefix, absPath] of Object.entries(namedDirs)) {
    const n = normalize(absPath);
    if (seenPaths.has(n)) {
      throw new Error(
        `[astro-icon-bridge] Directory "${absPath}" is used more than once (iconDirs.${prefix} overlaps another icon path).`,
      );
    }
    seenPaths.add(n);
  }

  const watchRoots = [...localRootsAbs, ...Object.values(namedDirs)];

  const localLabel =
    localRelPaths.length === 1 ? localRelPaths[0]! : localRelPaths.join(", ");

  return { localRootsAbs, namedDirs, watchRoots, localLabel, localIsDefault };
}

async function directoryExists(path: string): Promise<boolean> {
  try {
    return (await stat(path)).isDirectory();
  } catch {
    return false;
  }
}

function pathIsUnderAnyRoot(filePath: string, roots: string[]): boolean {
  const f = normalize(filePath);
  for (const r of roots) {
    const root = normalize(r);
    if (f === root || f.startsWith(root + sep)) {
      return true;
    }
  }
  return false;
}

export function createPlugin(
  opts: IconBridgeOptions,
  ctx: PluginContext,
): Plugin {
  let collections: IconBridgeCollectionMap | undefined;
  let lastCollectionsHash: string | undefined;
  const { root } = ctx;
  const virtualModuleId = "virtual:astro-icon-bridge";
  const resolvedVirtualModuleId = "\0" + virtualModuleId;
  const { include = {}, svgoOptions, dataAttr = "data-icon" } = opts;
  const { localRootsAbs, namedDirs, watchRoots, localLabel, localIsDefault } =
    resolveLocalIconConfig(opts, root);
  const onWarn = (msg: string) => ctx.logger.warn(msg);

  async function loadFilesystemCollections(): Promise<void> {
    collections = await loadIconifyCollections({ root, include });

    for (const prefix of Object.keys(namedDirs)) {
      if (collections[prefix]) {
        throw new Error(
          `[astro-icon-bridge] Icon set prefix "${prefix}" conflicts with an installed @iconify-json collection. Rename the iconDirs key or adjust dependencies/include.`,
        );
      }
    }

    // Skip icon directories that don't exist instead of crashing the build.
    // A missing *default* src/icons is silent (common pure-Iconify setup);
    // a missing *explicitly configured* path is warned about.
    const existingLocalRoots: string[] = [];
    for (const dir of localRootsAbs) {
      if (await directoryExists(dir)) {
        existingLocalRoots.push(dir);
      } else if (!localIsDefault) {
        ctx.logger.warn(
          `[astro-icon-bridge] Local icon directory not found: "${dir}" — skipping.`,
        );
      }
    }

    if (existingLocalRoots.length > 0) {
      const local = await loadMergedLocalIconDirs(
        existingLocalRoots,
        svgoOptions,
        onWarn,
      );
      collections["local"] = local;
    }

    for (const [prefix, absPath] of Object.entries(namedDirs)) {
      if (!(await directoryExists(absPath))) {
        ctx.logger.warn(
          `[astro-icon-bridge] Icon directory for "${prefix}" not found: "${absPath}" — skipping.`,
        );
        continue;
      }
      collections[prefix] = await loadLocalCollectionFromDir(
        absPath,
        prefix,
        svgoOptions,
        onWarn,
      );
    }

    const currentHash = collectionsHash(Object.values(collections));

    if (currentHash !== lastCollectionsHash) {
      logCollections(collections, ctx, { localLabel });
      lastCollectionsHash = currentHash;
    }

    await generateIconTypeDefinitions(Object.values(collections), root);
  }

  const localIconSets = [
    ...(localRootsAbs.length > 0 ? (["local"] as const) : []),
    ...Object.keys(namedDirs),
  ];

  return {
    name: "astro-icon-bridge",
    enforce: "pre",
    async resolveId(id, importer) {
      if (id === virtualModuleId) {
        return resolvedVirtualModuleId;
      }
      if (id.startsWith("\0icon-import:")) {
        return id;
      }
      if (!hasIconQuery(id)) return;
      const clean = stripQuery(id);
      if (!clean.endsWith(".svg")) return;

      // Let Vite resolve aliases, tsconfig paths, etc.
      const resolved = await this.resolve(clean, importer, {
        skipSelf: true,
      });
      if (!resolved) {
        return;
      }
      const abs = normalize(resolved.id);

      const token = Buffer.from(abs, "utf-8").toString("base64url");
      return `\0icon-import:${token}`;
    },

    async load(id) {
      if (id.startsWith("\0icon-import:")) {
        const token = id.slice("\0icon-import:".length);
        const filePath = Buffer.from(token, "base64url").toString("utf-8");
        this.addWatchFile(filePath);
        try {
          const icon = await processSvgFile(filePath, svgoOptions, onWarn);
          return `export default ${JSON.stringify(icon)}`;
        } catch (ex) {
          ctx.logger.error(
            `[astro-icon-bridge] Failed to load ${filePath}: ${ex instanceof Error ? ex.message : String(ex)}`,
          );
          throw ex;
        }
      }
      if (id === resolvedVirtualModuleId) {
        try {
          await loadFilesystemCollections();
        } catch (ex) {
          const message = ex instanceof Error ? ex.message : String(ex);
          ctx.logger.error(
            `[astro-icon-bridge] Failed to load icon collections: ${message}`,
          );
          throw new Error(
            `[astro-icon-bridge] Build aborted: could not load icon collections. ${message}`,
          );
        }
        return `export default ${JSON.stringify(collections ?? {})};\nexport const config = ${JSON.stringify({ include, localIconSets, dataAttr })}`;
      }
    },
    configureServer(server) {
      const { watcher, moduleGraph } = server;
      for (const r of watchRoots) {
        watcher.add(join(r, "**", "*.svg"));
      }
      watcher.on("all", async (_, filepath: string) => {
        const parsedPath = parse(filepath);
        const isSvgFileInIconDir =
          pathIsUnderAnyRoot(filepath, watchRoots) && parsedPath.ext === ".svg";
        const isAstroConfig = parsedPath.name === "astro.config";
        if (!isSvgFileInIconDir && !isAstroConfig) return;
        ctx.logger.info(`Local icons changed, reloading`);
        try {
          collections = undefined;
          await loadFilesystemCollections();
          moduleGraph.invalidateAll();
          server.ws.send({ type: "full-reload" });
        } catch (ex) {
          ctx.logger.error(
            `[astro-icon-bridge] Failed to reload icon collections: ${ex instanceof Error ? ex.message : String(ex)}`,
          );
        }
      });
    },
  };
}

function logCollections(
  collections: IconBridgeCollectionMap,
  { logger }: PluginContext,
  { localLabel }: { localLabel: string },
) {
  if (Object.keys(collections).length === 0) {
    logger.warn("No icons detected!");
    return;
  }
  const parts: string[] = [];
  for (const k of Object.keys(collections)) {
    if (k === "local") {
      parts.push(`local (${localLabel})`);
    } else {
      parts.push(k);
    }
  }
  logger.info(`Loaded icons from ${parts.join(", ")}`);
}

async function generateIconTypeDefinitions(
  collections: IconCollection[],
  rootDir: URL,
  defaultPack = "local",
): Promise<void> {
  const typeFile = new URL("./.astro/icon.d.ts", rootDir);
  await ensureDir(new URL("./", typeFile));
  const oldHash = await tryGetHash(typeFile);
  const currentHash = collectionsHash(collections);
  if (currentHash === oldHash) {
    return;
  }
  await writeFile(
    typeFile,
    `// Automatically generated by astro-icon-bridge
// ${currentHash}

declare module 'virtual:astro-icon-bridge' {
\texport type Icon = ${
      collections.length > 0
        ? collections
            .map((collection) =>
              Object.keys(collection.icons)
                .concat(Object.keys(collection.aliases ?? {}))
                .map(
                  (icon) =>
                    `\n\t\t| "${
                      collection.prefix === defaultPack
                        ? ""
                        : `${collection.prefix}:`
                    }${icon}"`,
                ),
            )
            .flat(1)
            .join("")
        : "never"
    };
}`,
  );
}

function collectionsHash(collections: IconCollection[]): string {
  const hash = createHash("sha256");
  for (const collection of collections) {
    hash.update(collection.prefix);
    hash.update(
      Object.keys(collection.icons)
        .concat(Object.keys(collection.aliases ?? {}))
        .sort()
        .join(","),
    );
  }
  return hash.digest("hex");
}

async function tryGetHash(path: URL): Promise<string | void> {
  try {
    const text = await readFile(path, { encoding: "utf-8" });
    return text.split("\n", 3)[1]?.replace("// ", "");
  } catch {}
}

async function ensureDir(path: URL): Promise<void> {
  try {
    await mkdir(path, { recursive: true });
  } catch {}
}

function hasIconQuery(id: string): boolean {
  const q = id.indexOf("?");
  if (q === -1) return false;
  const query = id.slice(q + 1);
  for (const part of query.split("&")) {
    const key = part.split("=", 1)[0];
    if (key === "icon") return true;
  }
  return false;
}

function stripQuery(id: string): string {
  const q = id.indexOf("?");
  return q === -1 ? id : id.slice(0, q);
}
