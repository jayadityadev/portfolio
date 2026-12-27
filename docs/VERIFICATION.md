# Release review · 26 December 2026

Reviewed the production Astro build on loopback. No deployment. All filenames under `renders/` refer to local review material excluded from the published site and version control.

## Visual review

- Six routes, light and dark themes, Chromium, Firefox and WebKit, each at 320, 360, 390, 768, 1024, 1440 and 1920 CSS pixels. The 252 full-page captures had no horizontal overflow, failed asset responses, image decoding failures, missing same-page targets, theme mismatches or page exceptions.
- Compared the homepage with the slice 03 baseline. The first screen and project order are preserved. The calendar follows the four projects. The light and dark portraits occupy the same space. After the first pass, adjusted case study sizing to keep Guardian AI on one line at both extremes and kept the contact hostname intact at 320px.
- Reviewed server assembly and reversal, the four illustrations at keyboard focus, both directions of the gallery transition, the compact phone list and intermediate disclosure frames. Captured disclosure heights were 63, 100, 181 and 222 CSS pixels at 1180px.
- Local evidence includes `renders/05/compare.jpg`, `themes.jpg`, `engines-*.jpg`, `motion.jpg`, `review.json`, and `renders/04/gallery-1280.jpg` and `gallery-390.jpg`.

## Interaction and fallbacks

- Axe reported zero violations across 24 extra Chromium scans at 390 and 1440px, covering all six routes in both themes. The browser suite also checks the compact menu and five page states per engine. Automated scans do not establish full accessibility conformance.
- With storage unavailable, verified tab order through all projects, profile, calendar, native disclosure and email in both layouts and all three engines at 390 and 1440px. Touch checks use emulation.
- A fast Enter key in Firefox could follow the image URL while the motion module was loading. Reproduced this with the bundle blocked, then attached the native dialog handler beside its markup. The direct image still opens when scripts are disabled. Escape restores focus.
- The build fetched 346 contributions across 93 active days through 26 December 2026. With GitHub blocked, the same account's snapshot through 25 December appeared. Eight parser and fallback checks covered the saved response, mismatched totals, duplicate, missing and invalid dates, account identity and invalid profile URLs.
- The public PDF and contact JSON match their saved live versions byte for byte. Both the original PDF and the Chromium Letter print of the HTML résumé have one page. The original PDF retains the MRI score. The HTML case study explains the evaluation split and omits the score.

## Loading

The local Chromium sample used a fresh context for each route at 390 and 1440px with motion enabled. All 12 loads stayed on the local origin. The homepage loaded 350,397 encoded body bytes over 17 requests at each width. Across the sample, largest contentful paint ranged from 36 to 104 ms and the sum of layout shifts without recent input stayed below 0.072. These are unthrottled local measurements. Production latency and physical devices remain unmeasured.

## Local evidence commands

With the production preview on port 4338, these local scripts exited 0. Keep the preview output stable while running browser checks.

```sh
source renders/env.sh
node renders/05/review.mjs
node renders/05/load.mjs
node renders/05/keyboard.mjs
node renders/05/frames.mjs
node renders/04/transitions.mjs
node renders/05/compare.mjs
node_modules/.bin/rolldown src/github.ts --file renders/05/calendar.mjs --platform node --format esm
node renders/05/dates.mjs
NODE_OPTIONS="--import=$PWD/renders/04/offline.mjs" npm run build -- --outDir renders/05/offline-release
cmp public/api/contact.json ../portfolio-review/contact.json && cmp public/resume.pdf ../portfolio-review/resume.pdf
```

See [the handoff](HANDOFF.md) for the standard build and browser suite commands.
