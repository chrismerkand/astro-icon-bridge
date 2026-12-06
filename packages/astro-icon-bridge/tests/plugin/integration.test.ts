import { describe, it, expect } from "vitest";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import iconBridge from "../../src/index.js";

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
      logger: {
        info() {},
        warn() {},
        error() {},
        debug() {},
      },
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
});
