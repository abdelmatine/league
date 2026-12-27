# Abdelmatine Sfar · Portfolio

A one-page portfolio styled like a game client: a 3D core in the hero, gold frames, a PLAY button that reacts, a loader that accepts a match, a stack screen that drafts technologies, and a contact form that queues a message.

Live: https://abdelmatine.vercel.app (Vercel deploys `main`).

## Stack

Vite 8 · React 19 · TypeScript 7 · Tailwind CSS 4 · three.js with React Three Fiber and postprocessing · GSAP with Lenis · EmailJS · Vitest · Playwright · oxlint.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | dev server (add `?kit` to the URL for the component kit page) |
| `npm run build` | type check, production build, then `scripts/prerender.mjs` writes the whole page into `dist/index.html` |
| `npm run check` | oxlint, type check and unit tests (Vercel runs this before every build) |
| `npm run e2e` | Playwright against a local preview build (`PW_PORT` picks the port; `BASE_URL` tests a server that already runs) |
| `node scripts/shoot-projects.mjs` | takes the project screens again from the live sites |

The contact tests that send need a build with EmailJS keys (fake ones are fine; the service is stubbed):

```sh
VITE_EMAILJS_SERVICE_ID=e2e_service VITE_EMAILJS_TEMPLATE_ID=e2e_template VITE_EMAILJS_PUBLIC_KEY=e2e_public npx playwright test e2e/contact.spec.ts
```

## How the page loads

- The build prerenders the page, so text, links and search engines need no JavaScript. The browser then hydrates it. A component's first render must not read the window, storage, the hash, media queries, WebGL or the clock: use `src/lib/hydrated.ts`. `e2e/prerender.spec.ts` guards this.
- The first paint lays out the hero only; `src/lib/slices.ts` brings in the sections below in idle moments.
- The 3D stage is its own chunk. Touch devices load it after the first touch or scroll, or after six seconds; until then the CSS poster moves on its own. Without WebGL 2 or a hardware GPU, or with Save-Data, the CSS poster stays. `?tier=low|mid|high` pins a quality tier.
- Motion stops with the pause button in the hero and under `prefers-reduced-motion`.

## Content

Everything the page says lives in `src/content/`: `profile.ts`, `projects.ts` (set `draft: true` to hide one), `tech.ts` (lanes and logo rules) and `career.ts` (Career and Achievements appear once they have entries). Original artwork that the site does not ship is in `assets-src/`.

## Configuration

- Vercel env vars (Production and Preview): `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY`. Without them the form copies the message and opens the LinkedIn profile, and says so.
- EmailJS template fields: `{{from_name}}`, `{{from_email}}`, `{{message}}`; set Reply-To to `{{from_email}}` and add the site (and preview) domains to the allowlist.
- GitHub secret `VERCEL_AUTOMATION_BYPASS_SECRET` lets `.github/workflows/e2e-preview.yml` run Playwright on every Vercel preview.

## Docs

`docs/BACKLOG.md` (tracker), `docs/DECISIONS.md` (decision log and legal notes), `docs/superpowers/specs/2026-11-21-portfolio-design.md` (design spec), `docs/plans/` (lot plans), `docs/research/` (research reports).

## Credits and legal

Unofficial fan design inspired by the League of Legends client. Not affiliated with, endorsed or sponsored by Riot Games. League of Legends and Riot Games are trademarks or registered trademarks of Riot Games, Inc. Apart from the in-queue music, all artwork, fonts, sounds and code on this site are original or openly licensed.

Abdelmatine Sfar · Portfolio was created under Riot Games' "Legal Jibber Jabber" policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project.

Technology names and logos on this site identify tools the author has worked with. They are trademarks of their respective owners. No owner sponsors or endorses this site. The full credit lines are in the site's "Credits and legal" dialog.

Fonts: Literata (TypeTogether) and Source Sans 3 (Adobe), both under the SIL Open Font License, self-hosted.

Music: in-queue music © Riot Games, used under Riot Games' "Legal Jibber Jabber" policy (`public/sounds/inqueue.mp3`; it loads and plays only after the visitor turns it on).
