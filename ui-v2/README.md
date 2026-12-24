# Habib Home v2 UI (Liquid Glass)

TypeScript + Lit, built by Vite into one hashed ES module. Design: `../docs/ux-handoff/`.

## Commands (Mac or CI, Node 22 or 24)

```sh
cd ui-v2
npm ci
npm test          # unit and component tests
npm run typecheck
npm run dev       # mock harness at http://localhost:5173 (no Home Assistant needed)
npm run build     # writes ../www/ui-v2/habib-ui.<hash>.js
```

GitHub Actions (`.github/workflows/ui-v2.yml`) runs test and build on every push to a `ui/**` branch and keeps the bundle as the artifact `habib-ui`.

Do not run `npm install` inside this folder on the Pi: it writes thousands of files to the microSD.

## Rules

1. Components and views hold no entity IDs. They come from `config/habib-v2.json`.
2. The bundle holds no entity IDs either: `/local/` is served without login.
3. Components never call `hass.callService`. They go through `src/core/actions.ts`.
4. Colours, radii and blur come from `src/styles/tokens.css`.
