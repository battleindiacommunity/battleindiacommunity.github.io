# BRMI Asset Placement & Production Guide (Battle India Community)

This official portal is configured for immediate zero-dependency deployment on **GitHub Pages** (`https://battleindiacommunity.github.io/`) and **Cloudflare Pages**. All core visual artwork and vector emblems are stored locally inside `assets/` so the portal never breaks due to external image hotlink failures or tracker blocks.

## Included Local Assets

- `assets/bic-monogram.svg` — Official BIC 3D tactical hexagonal shield crest (Gold / Electric Blue / Crimson Red / Obsidian Black).
- `assets/brmi-logo.svg` — Official BRMI horizontal studio lockup emblem.
- `assets/hero-lobby.webp` — Cinematic Battle Royale hero lobby backdrop.
- `assets/battle-royale.webp` — Battle Royale 50-player squad combat showcase artwork.
- `assets/clash-squad.webp` — Clash Squad 4v4 tactical arena showcase artwork.
- `assets/resource-packs.webp` — Modular Cloud Download Center showcase artwork.

## Production & Optimization Standards

- Export hero artwork as WebP at `1600 px` or larger, optimized cleanly under `350 KB` for fast mobile loading across Indian 4G/5G networks.
- Export mode showcase screenshots at `1920 px` wide and keep under `500 KB`.
- Strict Brand Color Policy: Use only **Obsidian Black**, **Tactical Gaming Yellow/Gold**, **Electric Cobalt Blue**, **Combat Crimson Red**, and **Pure White**. Do not introduce green accents or robotic terminal motifs.
- Keep all SVG assets free of embedded fonts or external script tags to comply with the site's strict Content Security Policy (`default-src 'self'`).
- Preserve accessible `alt` descriptions and high-contrast foreground/background legibility whenever replacing screenshots.
