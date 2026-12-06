import { describe, it, expect } from "vitest";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import iconBridge from "../../src/index.js";

const logger = {
  info() {},
  warn() {},
  error() {},
  debug() {},
};

function invokeSetup({
  command = "build",
  output = "static",
  injectScript = () => {},
}: {
  command?: "dev" | "build" | "preview" | "sync";
  output?: "static" | "server" | "hybrid";
  injectScript?: () => void;
} = {}) {
  const integration = iconBridge();
  integration.hooks["astro:config:setup"]?.({
    command,
    config: {
      output,
      root: pathToFileURL(join(tmpdir(), "astro-icon-bridge-test")),
    },
    updateConfig() {},
    logger,
    injectScript,
  } as any);
  return integration;
}

describe("iconBridge", () => {
  it('returns an integration with name "astro-icon-bridge"', () => {
    const integration = iconBridge();
    expect(integration.name).toBe("astro-icon-bridge");
  });

  it("has an astro:config:setup hook", () => {
    const integration = iconBridge();
    expect(typeof integration.hooks["astro:config:setup"]).toBe("function");
  });

  it("excludes the public framework entries from dependency optimization", () => {
    const integration = iconBridge();
    let viteConfig: any;

    integration.hooks["astro:config:setup"]?.({
      config: {
        output: "static",
        root: pathToFileURL(join(tmpdir(), "astro-icon-bridge-test")),
      },
      updateConfig(config: any) {
        viteConfig = config.vite;
      },
      logger,
      injectScript() {},
    } as any);

    expect(viteConfig.optimizeDeps.exclude).toEqual(
      expect.arrayContaining([
        "astro-icon-bridge/react",
        "astro-icon-bridge/preact",
        "astro-icon-bridge/solid",
        "astro-icon-bridge/svelte",
        "astro-icon-bridge/vue",
      ]),
    );
  });

  it("accepts no options", () => {
    expect(() => iconBridge()).not.toThrow();
  });

  it("accepts an include option", () => {
    expect(() =>
      iconBridge({ include: { ri: ["home", "search"] } }),
    ).not.toThrow();
  });

  it("accepts a custom iconDir", () => {
    expect(() => iconBridge({ iconDir: "src/custom-icons" })).not.toThrow();
  });

  it("does not inject the sprite script into static builds", () => {
    let injected = 0;
    invokeSetup({
      command: "build",
      output: "static",
      injectScript: () => injected++,
    });
    expect(injected).toBe(0);
  });

  it("injects the sprite script in dev", () => {
    let injected = 0;
    invokeSetup({
      command: "dev",
      output: "static",
      injectScript: () => injected++,
    });
    expect(injected).toBe(1);
  });

  it("injects the sprite script for server output", () => {
    let injected = 0;
    invokeSetup({
      command: "build",
      output: "server",
      injectScript: () => injected++,
    });
    expect(injected).toBe(1);
  });

  it("collects symbols on pages whose body has attributes", async () => {
    const dir = await mkdtemp(join(tmpdir(), "astro-icon-bridge-build-"));
    try {
      const html = `<!doctype html><html><body class="astro-abc"><svg data-icon="logo"><symbol id="icon:local:logo" viewBox="0 0 24 24"><path d="M0 0" /></symbol><use href="#icon:local:logo" /></svg></body></html>`;
      await writeFile(join(dir, "index.html"), html);

      const integration = iconBridge();
      await integration.hooks["astro:build:done"]?.({
        dir: pathToFileURL(dir),
        routes: [],
        logger,
      } as any);

      const result = await readFile(join(dir, "index.html"), "utf8");
      expect(result).toContain(
        '<body class="astro-abc">\n<svg id="icon-sprite"',
      );
      expect(result.match(/<symbol id="icon:local:logo"/g)).toHaveLength(1);
      expect(result).not.toContain('<svg data-icon="logo"><symbol');
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
