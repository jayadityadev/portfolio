# Portfolio handoff

## 2026-12-28 06:03 UTC · Umami live

`main` at `940230b79045e22bc233002c1c77fce92933595d` is live on the apex and `www` hosts. [PR #2](https://github.com/jayadityadev/portfolio/pull/2) added the tracker. Both public configuration values are set on the Vercel Production environment. The PR's CI rerun passed the five analytics build checks and all 123 browser tests.

`GITHUB_SHA=940230b79045e22bc233002c1c77fce92933595d node scripts/verify-production.mjs` exited 0. `source renders/env.sh && node /tmp/portfolio-verify-umami.mjs` exited 0. It checked one tracker per page on all six apex routes and the `www` homepage, then confirmed Umami returned HTTP 200 and a receipt for a browser page view tagged `utm_source=setup-check`. The private dashboard itself requires the owner's Umami login. There is no remaining deployment step.

## 2026-12-27 19:49 UTC · Umami integration

Local `main` is based on `0e8b363cfb821446c07da24a9a748d0239dabfa8`. The working tree adds a production-only Umami tag to the shared Astro layout, five build checks in CI, and activation instructions in the README. The existing delivery edits are still present.

All commands below exited 0. Astro checked 55 files without diagnostics. The analytics build tests passed 5/5 and Playwright passed 123/123 across Chromium, Firefox, and WebKit.

```sh
git diff --check
npm run check
node --test tests/analytics.node.mjs
source renders/env.sh && npm run test:all -- --forbid-only
```

Live activation is pending. `vercel env ls --environment production --no-color` exited 0 and reported no production variables. Obtain the public tracking snippet for `jayadityadev.tech` from Umami Cloud Hobby, set its URL and website ID as production Vercel variables, deploy, and verify a tagged visit in Realtime and the UTM report.

## 2026-12-27 19:15 UTC · Ticket 06 complete

`main` at `0e8b363cfb821446c07da24a9a748d0239dabfa8` is live on both aliases. [PR #1](https://github.com/jayadityadev/portfolio/pull/1) and [main CI](https://github.com/jayadityadev/portfolio/actions/runs/52157654652) each passed 123 tests. Both apex addresses returned HTTP 200 with valid TLS. Auto-renewal is on. The temporary preview access entry was revoked and the project has zero automation bypass entries.

Cold 390px, 3× Chromium medians at 1.6 Mbps, 150 ms latency and 4× CPU slowdown over three visits per release (www before, apex after) showed 665,743 → 322,854 encoded bytes, 3.784 → 1.983 s for the last hero layer, and 0.069 → 0.00013 layout shift. First contentful paint went from 728 to 868 ms. The largest element changed from heading to illustration and LCP went from 728 to 1,708 ms. Warm image revalidations dropped from eight to zero.

All commands below exited 0. The local browser commands used the WSL environment.

```sh
npm run check
npm run build
source renders/env.sh
npm run test:all -- --forbid-only
TEST_URL=https://jayadityadev.tech npm test -- tests/migration.spec.ts tests/image-delivery.spec.ts tests/font-loading.spec.ts tests/motion.spec.ts
GITHUB_SHA=0e8b363cfb821446c07da24a9a748d0239dabfa8 node scripts/verify-production.mjs
```

The build emitted six routes. Local tests passed 123/123 and the public Chromium run passed 11/11. Speed Insights loaded on the public site. Automated browsers are excluded. The next observation is field data when visitors arrive. No further implementation slice is pending.

## 2026-12-27 19:06 UTC · Production delivery

Branch `perf/production-delivery` from `main` at `65f7d82`. Vercel issued the apex certificate and lists renewal for both hosts. HTTPS returned 200 on both domains. Git integration targets `main`.

The release adds responsive, versioned artwork, a font preload and fallback fonts, production Speed Insights and a GitHub workflow. `npm run check` exited 0 with 54 files and zero diagnostics. The isolated image and viewer run passed 39/39. The production-mode build generated all six routes.

At `4872d28`, local Playwright passed 123/123, and GitHub caught a WebKit gallery reversal failure. The fix reads the current motion preference and samples artwork transforms on the layout frame. The WebKit reproduction passed 30/30 reversals and all 12 motion tests passed across the three engines.

For ticket 06, [PR #1](https://github.com/jayadityadev/portfolio/pull/1) tracks the browser checks. The [main workflow](https://github.com/jayadityadev/portfolio/actions/workflows/ci.yml) verifies both hostnames against the pushed SHA and compares cache policy on versioned and direct images. Run `node scripts/verify-production.mjs` to check the current release.

2026-12-26 02:06:29 UTC · All five slices complete.
Workspace has no Git metadata, so branch and SHA are unavailable. No deployment.

## Slice 04

- Preserved the server and four Blender Cycles illustrations from slices 02 and 03. No new 3D models were required. See README for the render commands. The local Blender environment is in `renders/03/art-env.sh`.
- Added reversible project layout and experience transitions, including a reduced motion path. The phone list uses a short fade.
- Restored the two theme-specific portraits and a terminal link for the public contact JSON. Email and curl share clipboard handling, with manual selection on failure.
- Added the dated GitHub calendar. Its public data refreshes at build time, and the matching local snapshot covers outages or unexpected markup. The graph supports pointer, touch and keyboard input.

## Slice 05

- Reviewed six routes across seven widths, both themes and three engines. See [verification notes](VERIFICATION.md) for captures, motion frames, loading, accessibility and print checks.
- Fixed the narrow and wide case study title, phone URL wrapping and the timing of the keyboard artwork viewer. Added 15 Playwright tests across the two slices. The original tests are unchanged.
- Kept the QuizGenAI team attribution, the HTML MRI evaluation caveat, the existing contact JSON and the original PDF. The PDF still includes its original MRI percentage.

## Checks

Node 26.13.1, npm lockfile, local WSL launchers. No separate lint script is configured. Run the production preview on port 4338 after building and before using TEST_URL. Avoid rebuilding the preview output during a browser run.

```sh
source renders/env.sh
npm run check
npm run build
npm test
# In a separate terminal
npm run preview -- --host 127.0.0.1 --port 4338 --ignore-lock
# In the shell with the WSL browser environment
TEST_URL=http://127.0.0.1:4338 npm run test:all -- --workers=3
```

Each check exited 0. Astro checked 50 files with zero diagnostics and built six pages. Chromium passed 38/38. The full run passed 114/114 in 52 seconds, 38 per engine. A prior sequential run was terminated after 104 passes. The final run covered the entire suite against the same verified output.

No implementation tickets remained after the five implementation slices.

## Deployment preparation · 2026-12-26 20:02 UTC

- Added `vercel.json` for the new Astro site. The workspace has no usable Git metadata, so its branch and SHA are unavailable.
- `npm run check` exited 0 with 50 files and zero diagnostics. `npm run build` exited 0 and generated six pages. The local build used the dated GitHub snapshot. Checked all six HTML outputs, the PDF and contact JSON against the configured output directory.
- `source renders/env.sh && npm run test:all -- --workers=3` exited 1 before running tests. The sandbox denied the local preview listener.
- The new site's static upload ZIP is `/tmp/portfolio-release.az1Yqc/portfolio-vercel.zip`. `UV_CACHE_DIR=/tmp/portfolio-uv-cache uv run --no-project --offline -m zipfile -t /tmp/portfolio-release.az1Yqc/portfolio-vercel.zip` exited 0.
- Staged the existing Next.js export from `/mnt/d/Codebase/portfolio/out` at `/tmp/portfolio-legacy.QrKiEi.tar.gz`. The old checkout is on `main` at `9a76bb4bc6947d2117d3db85bd608706f77aacd1`. The staged copy has `CNAME` set to `legacy.jayadityadev.tech` and includes `.nojekyll`. The export retains its original canonical and absolute links.
- No remote deployment or DNS changes were made. The next step requires a networked session with Vercel and GitHub access to publish the two staged sites. Verify each over HTTPS and confirm the authoritative DNS provider before switching the root domain.
