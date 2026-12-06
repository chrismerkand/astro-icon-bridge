import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import vue from "@astrojs/vue";
import svelte from "@astrojs/svelte";
import preact from "@astrojs/preact";
import solid from "@astrojs/solid-js";
import iconBridge from "astro-icon-bridge";
import tailwindcss from "@tailwindcss/vite";
import UnoCSS from "unocss/astro";

// Local icon directory demos: `/local-icons/` (`local-icons.astro`).
// Iconify `include` subset (MDI home + download): `/iconify-subset/` (`iconify-subset.astro`).
// UnoCSS demo: `/unocss/` (`unocss.astro`). Injected per-page so it does not
// interfere with the Tailwind pages.
// https://astro.build/config
export default defineConfig({
  integrations: [
    // JSX frameworks need include paths to avoid transformer conflicts with each other
    react({ include: ["**/react/**", "**/*.react.tsx"] }),
    preact({ include: ["**/preact/**", "**/*.preact.tsx"] }),
    solid({ include: ["**/solid/**", "**/*.solid.tsx"] }),
    // Vue and Svelte use their own file extensions — no include needed
    vue(),
    svelte(),
    UnoCSS({ injectEntry: false }),
    iconBridge({
      iconDir: ["src/icons", "src/extra-icons"],
      iconDirs: {
        brand: "src/brand-icons",
        ui: "src/ui-icons",
      },
      // Subset a large pack: only these MDI glyphs are registered (see `/iconify-subset/`).
      include: {
        mdi: ["home", "download"],
      },
    }),
  ],

  vite: {
    plugins: [tailwindcss()],
  },
});
