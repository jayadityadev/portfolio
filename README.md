# Jayaditya Dev — Backend & AI Engineer

A static Astro portfolio for [jayadityadev.tech](https://jayadityadev.tech/) with an interactive server, four engineering case studies and a printable résumé.

## Updating the portfolio

Edit [portfolio.config.ts](portfolio.config.ts). The home page, page titles, descriptions, contact links, project routes and résumé use that file. The [TypeScript definitions](src/content.ts) provide editor hints. Local files go in `public/` and are referenced from the root, for example `/images/my-project.webp`.

| To change | Edit |
| --- | --- |
| Name and headline | `name`, `role`, `introduction` |
| Work status | Change `availability.text` and `availability.open`, or remove the object |
| Contact | Set `email`, `location` and an IANA `timeZone`. The footer clock uses this zone. |
| Social or personal links | Update `links` and the legacy contact response in `public/api/contact.json`. |
| Résumé | The print page uses the profile and `education`. Replace `public/resume.pdf` when the downloadable CV changes. |
| Projects | Reorder, add or remove objects in `projects`. Each unique lowercase slug becomes a URL under `/projects/`. |
| Project artwork | Set `cover` to an object with `src` and descriptive `alt` text. For responsive images, supply a 1440px-wide `src` and an 800px-wide `small` file. |
| Case studies | Add as many heading and text pairs as you like to `story`. Per-project `links` can point to demos, repositories or documentation. |
| Work history | Edit `experience`. Each disclosure and the résumé show the same job description. |
| Biography and skills | Put each paragraph in `about`. Use `skills` for any number of labeled groups. |
| Portraits | Replace `src/assets/avatar-sketch-light.jpg` and `src/assets/avatar-colored-dark.jpg`. Astro generates local WebP versions. |
| Interface text | Edit `labels` and `contact`. |

An empty project or experience array removes the corresponding section and navigation link. If both biography and skills are empty, About disappears. Without projects, the primary button goes to Contact. The form of contact is a mail link with a copy button. No messages are sent by the site.

The footer's copyable curl command uses the production origin in `astro.config.mjs`. Its link opens the local JSON. Both the email and the command remain links with JavaScript disabled.

The link labeled `GitHub` also supplies the profile for the activity chart. [The loader](src/github.ts) reads public contributions at build time, checks the dates and total, and falls back to [a dated snapshot](src/assets/github.json) for the matching account. If no data is available, the profile link remains. Rebuild to refresh the chart. Visitors make no requests to GitHub to load it. Hover or tap to explore a date, or use the arrow keys, Page Up, Page Down, Home and End.

Use an 8∶5 landscape image and keep the subject near the center for the wider desktop crop. Select the illustration on a case study to view the full composition. Without JavaScript the link opens the image directly. The covers, header mark and server are local assets. No profile credentials or API keys are needed. Treat the entire config as public.

## Run and build

Use Node 24 LTS and npm. From this directory run

```sh
npm ci
npm run dev
```

Open the address Astro prints. Saving the config updates the development site. To check and generate the deployable version, run

```sh
npm run check
npm run build
npm run preview
```

Serve the contents of `dist/` at the root of a static host. Rebuild after changing content. Direct URLs for all case studies and the résumé have their own HTML. Printing the résumé uses the browser print dialog, where visitors can save a PDF. Check the page count after editing your career history.

## Private traffic analytics

In Umami Cloud Hobby, add `jayadityadev.tech` under **Websites** and open its **Tracking code**. In Vercel, set `UMAMI_SCRIPT_URL` to the HTTPS `src` and `UMAMI_WEBSITE_ID` to `data-website-id`. Select **Production** for both variables. Leave the Umami Share URL disabled to keep the dashboard private.

After a production deployment, open `https://jayadityadev.tech/?utm_source=setup-check` with content blockers disabled. Confirm the visit in Umami Realtime and `setup-check` in the UTM report.

## Verification

```sh
npx playwright install chromium
npm test
```

For the full suite on macOS or Linux with browser dependencies installed, run

```sh
npx playwright install chromium firefox webkit
npm run test:all
```

The suite builds and serves the production output on loopback port 4339. To test a running instance instead, set `TEST_URL`. The Chromium project uses `CHROME_PATH` or a system Chromium at `/usr/bin/chromium` when available. Tests cover responsive widths, reduced motion, live scroll position, button and keyboard operation, dark mode, view persistence, project navigation, print styles, clipboard access in Chromium, no-script fallbacks and axe accessibility checks.

## Visual system

[Research notes](RESEARCH.md) explain the design references. [Global CSS](src/styles/global.css) contains the type, palette and spacing. The site serves Instrument Sans, IBM Plex Mono and Lucide icons locally. License notices ship under `public/licenses/`. Motion handles scroll progress and animation. The content remains navigable without scripts.

The art is ready to serve. To change its geometry, edit the Python sources in `artwork/`. Regeneration is optional and requires Blender 4.3, ImageMagick with WebP support and DejaVu Sans Mono Bold for the small hardware markings.

```sh
mkdir -p renders
blender -b -P artwork/server.py -- renders 1400 42 layers
blender -b -P artwork/covers.py -- renders 1440 36
sh artwork/export.sh renders
```

For covers alone, preview with `blender -b -P artwork/covers.py -- renders 720 12`. Inspect the PNGs, run the 1440px command above, then use `sh artwork/export.sh renders covers` to leave the server layers untouched. The candlesticks, waveform and MRI contours are illustrative.

Keep the layer image dimensions and orthographic framing aligned if you change the hardware. The four transparent planes move independently. Their vertical offsets live in [Server.astro](src/components/Server.astro).
