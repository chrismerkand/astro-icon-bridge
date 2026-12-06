---
"astro-icon-bridge": patch
---

Fix framework component builds by shipping the client sprite registry inside `components/`. `astro-icon-bridge@0.1.0` failed to resolve `../../src/sprite-registry` for React, Vue, Svelte, Preact, and Solid consumers because `src/` is not included in the npm package.
