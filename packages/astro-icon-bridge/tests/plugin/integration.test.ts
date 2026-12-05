import { describe, it, expect } from "vitest";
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
