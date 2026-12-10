# Asset Library Portal

A web portal for browsing a 10,000-product 3D asset catalog, turning each product 360°, and requesting render packages whose progress is followed live.

![Catalog, product viewer and render packages](docs/demo.gif)

## Run it locally

The app needs two repos: the mock backend (my fork, unmodified) and this frontend. Docker and Docker Compose must be installed, with Docker Desktop running.

**1. Backend** (port 8000)

```bash
git clone https://github.com/btrongtin/phiro-mock-backend.git
cd phiro-mock-backend
# put the image assets into ./assets, as that repo's README describes
docker compose up -d
curl http://localhost:8000/health   # {"status":"ok","assets_loaded":10000}
```

**2. Frontend** (port 8080)

```bash
git clone https://github.com/btrongtin/asset-library-portal.git
cd asset-library-portal
docker compose up --build
```

Open http://localhost:8080. NGINX serves the build and proxies `/api` and `/img` to the backend on the host.

Without Docker (Node 24): `npm ci && npm run dev`, then open http://localhost:5173 (Vite proxies to :8000).

**Stop**

```bash
# in asset-library-portal
docker compose down
# in phiro-mock-backend
docker compose down
```

## Tests

```bash
npm ci
npm run lint
npm run typecheck
npm test                              # unit tests (Vitest)
npx playwright install chromium webkit   # first time only
npm run e2e                           # Playwright, needs the backend on :8000
```

E2E runs every main flow on desktop Chrome and on an iPhone-sized WebKit. CI (GitHub Actions) runs lint, typecheck and unit tests; e2e is run locally because it needs the backend and its assets.

## What I built, and why in this order

| # | Requirement | Status | Why this order |
|---|---|---|---|
| 1 | Walking skeleton: routes, typed API layer, Docker + NGINX | Done | Every page reachable and runnable before any feature |
| 2 | Catalog: infinite scroll, search by name, lazy images | Done | The entry point; 10,000 items is the main performance risk |
| 3 | Product page: 360° viewer with all frames, request a render package | Done | Second step of the main flow |
| 4 | Jobs page: live status and progress, cancel, finished jobs stay | Done | Closes the flow |
| 5 | E2E for the main flows, API-down message | Done | Protect the flow before adding extras |
| 6 | Filters (project, status), CI, API-layer unit tests | Done | Extras after the core worked |
| 7 | Fixes from review: back-scroll, navigation, finished-job status | Done | Bugs found while using the app |
| 8 | Visual redesign, sticky filter bar, live progress on the product page, Jobs filter | Done | Polish last |
| – | Touch pinch/pan zoom in the viewer | Done, not covered by e2e | Bonus |
| – | Frontend Dockerfile | Done | Bonus |

## Decisions and trade-offs

- **Two repos.** The backend fork stays unmodified; the frontend has its own repo and Dockerfile.
- **Same-origin proxy** (Vite in dev, NGINX in Docker), because the API returns image URLs as relative paths (`/img/...`). The frontend never builds asset URLs itself.
- **Virtualized grid with a cursor-based infinite query** (TanStack Query + TanStack Virtual): only visible rows are in the DOM, images are `loading="lazy"` with reserved space.
- **Search and filters live in the URL**, so a filtered view can be shared and survives reload. Changing a filter updates the grid in place instead of jumping to the top.
- **Jobs are kept in localStorage.** The API has no "list jobs" endpoint, so the browser remembers the ids it started and saves each job's final state; finished jobs therefore outlive the backend's 10-minute TTL. Live progress uses Server-Sent Events.
- **360° viewer** decodes frames at 800px for turning and loads the full 1920px frame only when zoomed. A first-time visitor sees one short swing and a "Drag to rotate 360°" label (skipped under reduced motion).

## Assumptions

- "At least 10 products on a PC screen": the catalog has a low hero; once the grid is scrolled under the sticky header, 12 products are fully visible at 1280×720 (checked by e2e).
- Status names follow the brief: Queued, In progress (`running`), Completed (`done`), Cancelled. The API also has `failed`, so the UI shows it too.
- User-facing wording is "render package" for a job; the header link stays "Jobs".
- There is no endpoint that lists projects: the 10 project names are copied from the mock backend's data. Unknown values in the URL are ignored.
- Secondary text colour darkened (#77766F → #6B6A63) to pass WCAG AA contrast.

## Known issues, and what I would do next

- On iPhone WebKit, "Back to catalog" restores the scroll a little short of where the user was (desktop keeps the clicked card in view). In `npm run dev` (React StrictMode) it goes to the top; the production build is fine.
- A direct link to a product shows its id as the title: the API has no single-product endpoint, so the name comes from the catalog cache.
- Each live job holds one SSE connection; browsers allow about 6 per origin over HTTP/1.1, so more than 5 running jobs at once would queue requests. Next: one shared stream, or HTTP/2.
- All images are 500×500 PNG from the API, so WebP/AVIF/`srcset` is not possible from the frontend.
- The jobs list lives in this browser only.
- On a 375px phone the sticky search/filter bar takes about 170px of the screen.
- Not covered by tests: rate-limit (429) path, next-page error and "Load more", cancel conflict (409), failed job, unknown product, frame load failure, touch pinch, blocked localStorage. One e2e run showed a flaky failure that re-runs did not reproduce.

## Git history

The first six slices were committed straight to `main`, then split into one branch and pull request each (#1–#6) so each could be reviewed. Their commit times are when the code was written; merge times are when I reviewed them. Later work went through one PR each (#7–#16).

## AI use and reused code

**AI:** The code was written with Claude Code (Claude Opus), in small slices with one pull request each. I chose the scope, the order and the decisions listed above, reviewed and merged every PR, and corrected it where it was wrong. The visual redesign was made from a mock image, palette, fonts and hero photo that I supplied.

**Reused code:** from [asset-portal-360](https://github.com/btrongtin/asset-portal-360), my earlier project, also built with Claude Code.

| File | Changes |
|---|---|
| Configs: `tsconfig.*`, `eslint.config.js`, `vite.config.ts`, `vitest.config.ts`, `playwright.config.ts`, `components.json`, `.gitattributes` | Dev proxy added, coverage removed, e2e uses the real backend |
| `src/styles/globals.css`, `tokens.css` | Dark mode removed, new palette |
| `src/shared/api/http.ts`, `src/domain/api-error.ts`, `src/app/query-client.ts`, `src/shared/lib/*`, `src/lib/utils.ts`, `src/shared/hooks/use-store.ts` | Small trims |
| `src/components/ui/button.tsx`, `badge.tsx`, `progress.tsx`, `public/favicon.svg` | Badge tones adjusted |
| `src/features/viewer/core/*` and viewer UI (with tests) | Square frames from the API, frames decoded at 800px, colour variants removed |
