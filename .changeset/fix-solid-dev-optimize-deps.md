---
"astro-icon-bridge": patch
---

Fix the Solid component in Vite dev mode by excluding the public framework entry points from dependency optimization. Vite/Rolldown was pre-bundling `astro-icon-bridge/solid` with the default JSX runtime and failed to find the `jsx` export in `solid-js`.
