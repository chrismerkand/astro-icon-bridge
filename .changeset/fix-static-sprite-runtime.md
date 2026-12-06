---
"astro-icon-bridge": patch
---

Fix static sprite collection for pages whose `<body>` has attributes, and stop shipping the sprite-relocation script in static builds. The helper is now injected only for dev and server output, where it is needed.
