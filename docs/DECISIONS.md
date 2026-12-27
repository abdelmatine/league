# Decisions

Written 2026-11-16 by task T01. This is the single decision log for the rebuild.

It has one row for each of the 18 contradictions and 10 gaps found by the critic (`docs/checkpoints/critic-result.json`). No new research was done. Each row points to the report section that supports it.

Status values:

- **decided**: settled by a report. Build to it.
- **owner**: a taste or content call. The question is in `docs/OWNER-QUESTIONS.md`.
- **spike in lot LNN**: needs a measurement in real code. Do it first in that lot.
- **T04**: waits for the legal check.

**2026-11-21:** every row marked **owner** now has a working default, taken from `docs/OWNER-QUESTIONS.md` ("Default (Claude, 2026-11-21)") and applied in the design spec `docs/superpowers/specs/2026-11-21-portfolio-design.md` §2. The owner can still change any of them. Two later rules override older rows: the easing table in C13 is replaced by our own curves (spec §4), because the legal section says not to ship the client's easing and timing values as a set; C12 is settled by the legal section (no measured client outlines in production).

Report names are short for `docs/research/2026-11-09-<name>.md`. "gap-results" is `docs/checkpoints/gap-results.json`.

## Fonts, copy and naming

T09 can apply this section without reading the tables.

**Fonts: owner pick pending** (row C06).

- Option A, the report pick: Literata 600–700 for display, Source Sans 3 Variable for body.
- Option B, the mockup: Marcellus SC for display, Barlow for body.
- T09 should show both in the kit so the owner can compare.

These font rules are decided whatever the pick (type-sound-legal §0.1–0.4):

- Display text is always uppercase.
- Never set numbers in Marcellus or Marcellus SC. Its figures hang and are not tabular. This covers counters, timers and the Match Found title.
- Timers and big counters use the display face with `font-variant-numeric: tabular-nums`.
- Small counters use the body face.
- Fonts are self-hosted. No Google Fonts request. No Beaufort, no Spiegel.
- The Literata subset is capitals only and upright. Italic and mixed-case roles cannot use it. Where they go is open until the font pick (row C06).

**Banned nouns in UI copy** (type-sound-legal §C.3–C.4, BACKLOG rule 6):

- Summoner, Honor, RP / Riot Points, LP, Clash, Hextech, Rift, Runeterra, Arcane, TFT, LoL, Blue / Orange Essence, and champion names from the game.
- Known offenders to remove:
  - the mockup form label "Summoner name"
  - "honor ceremony" cards and the "Honor" emblem
  - the "LP-style card"
  - the RP/LP counters in the current header

**Banned words in headings and metadata** (type-sound-legal §0.6):

- "League of Legends", "LoL", "Riot" and "Hextech".
- This covers the page title, meta tags, OG tags, headings, the repo description and repo topics.

**Other copy rules:**

- No Riot assets of any kind: art, icons, logos, client images, videos, sounds, fonts. One exception: the in-queue music (owner decision 2026-11-22, see Legal).
- No Riot-API features (type-sound-legal §0.6).
- The footer carries the non-affiliation line from type-sound-legal §C.6 and, since 2026-11-22, Riot's "Legal Jibber Jabber" notice for the in-queue music (see Legal).
- Client strings such as "MATCH FOUND" and "WAITING FOR OTHER PLAYERS" are not cleared yet. They wait for T04 (row G09). Mockups may use them for now.

## Contradictions

| ID | Question | Decision | Source | Status |
|---|---|---|---|---|
| C01 | Loader: which sequence, milestones, caps, minimum show time, skip threshold and exit? | Built in L11 to spec §6.1: an inline overlay in `index.html` (our own ring SVG; 1,777 bytes of inline CSS + JS as shipped), driven by `src/lib/loader.ts`. The ring fills on real milestones, weighted so their usual order reads HTML parsed 10 %, fonts ready 35 %, app mounted 60 %, 3D chunk mounted or skipped 90 %, first frame (3D, or the poster when there is no 3D) 100 %. Then "MATCH ACCEPTED" over "Waiting for other players" (generic copy, spec §6.1), a 400 ms hold, and a 600 ms exit (fade and a 1.08 scale, Web Animations) while the PLAY plate goes patching → play; the hero entrance plays during the exit. Any key, pointer, wheel or touch input skips at once (200 ms fade, no entrance). Failsafe at 10 s: a JS timer plus a CSS keyframe that holds `visibility: hidden` from its midpoint, because reduced motion's 1 ms durations otherwise left it visible. Same-session return: full ring and text at once, gone by 0.6 s (leaves at 300 ms, 300 ms fade), entrance kept. Reduced motion: the ring jumps, no spinner, 200 ms fade. No minimum show time and no skip threshold: it lasts as long as the milestones do (G01). No sound. `<noscript>` hides it. | ready-check §15–§18; G01 measurement | decided |
| C02 | React 18 with fiber 8, or React 19 with fiber 9? | React 19 set, exact pins: react and react-dom 19.3.1, three 0.187.0, fiber 9.8.2, drei 10.7.9, @react-three/postprocessing 3.2.2, postprocessing 6.39.6, gsap 3.15.1, @gsap/react 2.1.2, lenis 1.3.27. Remove champ-select's React 18 pins. Re-test LogoChampion on fiber 9 under StrictMode in L14. | webgl-magic §0.1; stack-modernization §0.3; threejs-skill §Decision | decided |
| C03 | Tone mapping: AgX or NEUTRAL on the shared canvas? | NEUTRAL everywhere. No per-section switch. The core constants are re-tuned (see G02). | gap-results gap:1; 3d-logos §0.5 | decided |
| C04 | Contact flow: what triggers it, where the queue timer lives, is ACCEPT a required click, which success screen, what the header PLAY button does? | Not settled. One storyboard, signed off by the owner at the mockup review (T12, T14). Known fact: the client ring shows no number (ready-check §0.1), so the mockup's "8" is our own idea. | critic-result contradiction 4; ready-check §0, §16; shell-lobby §3.3, §4.3 | owner |
| C05 | PLAY button and main tabs: client-accurate (arrow plate, pointer and glow) or the mockup (hexagon, fading underline)? | Not settled. Fact: the client uses both tab styles. Main tabs get the pointer and glow. Secondary tabs get the fading underline. The exact arrow outline also waits for T04 (C12). | shell-lobby §0; gap-results gap:5 §0 | owner |
| C06 | Fonts: Literata + Source Sans 3, or Marcellus SC + Barlow? Where do italic roles go? | Report pick is Literata + Source Sans 3. The owner approves after an A/B in the mockups. The number rules in the summary above hold either way. Italic and mixed-case roles are settled in T20 after the pick. | type-sound-legal §0.1–0.4; critic-result contradiction 6 | owner |
| C07 | Sections, nav labels (4 or 5 tabs), chat dock, and what each counter means? | Not settled. Facts: about, experience, education, CV and counter content does not exist yet. `projects.ts` has 11 entries, not 12. | codebase-audit §12; shell-lobby §0; critic-result contradiction 7 | owner |
| C08 | 3D logos: which build pipeline, material, lighting and shadow? | Pipeline, lighting and shadow follow 3d-logos. Simple Icons paths copied into `src/data/logos3d.ts`. Sanitize, extrude with an inward bevel, `toCreasedNormals`, `mergeGroups`, flip and scale on the mesh. Build at runtime and cache. `RoomEnvironment` through PMREM on logo materials only. Blob shadow, no `ContactShadows`, no drei presets. Look: 3d-logos picks enamel face with gold sides. The owner confirms that against all-gold with a brand halo. | 3d-logos §0.1, §0.3, §0.4, §0.6, §0.9 | owner |
| C09 | React, React Native, C and C++ logos: which shapes? | React and React Native use the extruded Simple Icons outline. Never a scaled torus. C and C++: hexagon mark or letter-only mark is the owner's call. | 3d-logos §0.1; critic-result contradiction 9 | owner |
| C10 | Frame loop and DPR: which model? | One clock: `gsap.ticker` → `lenis.raf()` → `advance()`, with `frameloop="never"`. Budget pixels, not DPR: 2.4, 1.2 and 0.6 MP. Delete the demand and `invalidate()` advice. Reduced motion renders one still frame, with no drag to rotate. Tier changes use the custom monitor from G04, not drei `PerformanceMonitor`. | webgl-magic §0.3, §0.7, §0.9; gap-results gap:3 | decided |
| C11 | Champions: how many, which are "mains", which 2D tile style? | Not settled. The owner fixes the list and the mains. Then L14 extends `LOGOS3D` to every listed technology and re-budgets the build. The 154 ms budget covers 11 logos only. | 3d-logos §0.1, §0.3; codebase-audit §12.7; critic-result contradiction 11 | owner |
| C12 | May measured client outlines ship as they are (PLAY arrow path, LOCK IN polygon)? Is the UI copy clean? | Copy part is decided: apply the banned-noun list in the summary above. Geometry part waits for the legal check. Until then, mockups may use the measured shapes. Production code may not. | type-sound-legal §0.6, §C.3–C.4; critic-result contradiction 12 | T04 |
| C13 | Easing names: "settle" and "slam" mean different curves in four reports. | One easing table feeds both Tailwind `@theme` and `CustomEase.create`. Base ids: `snap` 1,0,1,1; `settle` 0,0,0,1; `show` .2,.9,0,1; `glow` 0,0,.33,1. Champ-select's special curves get their own ids. The full table is written in T20 and built in L06. | critic-result contradiction 13 | decided |
| C14 | Toast: entrance, lifetime, size, position? | One `aria-live` `role=status` region. Entrance grows vertically (scaleY .5 → 1, 500 ms), bottom-right, 422×135. The contact result stays until the visitor closes it (WCAG 2.2.1). Other toasts dismiss after 5 s. Stacking is written in T20. | stack-modernization §0.5; shell-lobby §9.2; ready-check §17; critic-result contradiction 14 | decided |
| C15 | Sound: recorded clips or synthesis? Which cues? | Synthesize every cue with raw Web Audio. No audio files. Sound is off by default and unlocks on the first click or keydown. Remove `use-sound`, `howler` and `inqueue.mp3`. Loader cues are dropped, because no gesture has happened yet. Base cues: hover, click, matchFound, lockIn, hum. The phase stinger and slash are added to the synth in L17 only if the champion-select design keeps them. 2026-11-22: the owner brought `inqueue.mp3` back as optional looping music behind its own toggle (see Legal); the UI cues stay synthesized. | type-sound-legal §0.5, §B | decided |
| C16 | Cache headers: is `/assets/(.*)` safe to mark immutable? | No. Set `build.assetsDir` to `_app`. Only `/_app/(.*)` and versioned `/fonts/*-vN.woff2` are immutable. Never ship the `/assets/(.*)` rule. | stack-modernization §0.9, §9 | decided |
| C17 | Project banner: mockup 150×260 or client 196×592? How much content per banner? | Not settled. It depends on the project data the owner supplies. No project metrics exist today. Choose at the mockup review (T13, T14). | shell-lobby §5.1–5.2; codebase-audit §4.1 | owner |
| C18 | Linter: keep ESLint or move to oxlint? | oxlint 1.93.0. Drop ESLint, because typescript-eslint cannot run on TypeScript 7. In L03, confirm oxlint has `react/jsx-no-target-blank` and enable it. | stack-modernization §0.2 | decided |

## Gaps

The critic lists gaps in order. G01 is the first. The labels in gap-results count from zero, so `gap:1` there is G02 here.

| ID | Question | Decision | Source | Status |
|---|---|---|---|---|
| G01 | Loader: real first-visit timeline, valid milestones, Core Web Vitals? | Measured in L11 on the `vite preview` build (Playwright Chromium, buffered PerformanceObserver, fresh context, median of 3). With the loader, LCP: 0.21 s desktop 1440×900 (poster path), 0.32 s desktop with the 3D core (Intel iGPU), 0.36 s Pixel 7 emulation, 2.0–3.1 s Pixel 7 with 4× CPU and 4G throttling (two series; the machine was shared, so expect noise). Without it (the L10 build, whose entrance starts at mount): 1.58 s, 1.52 s, 1.52 s and 2.5–3.0 s. The LCP element is the hero copy, painted under the overlay at React render (Chrome's LCP ignores occlusion); FCP is the ring (0.6 s on the throttled phone). CLS ≤ 0.0026 everywhere (the name's split reverting, about 0.0013); the overlay is fixed, so its exit shifts nothing. Overlay life: 1.2 s, 1.9 s, 1.4 s and 3.1–3.6 s. Target (LCP ≤ 2.5 s at desktop size, CLS ≤ 0.1) met. Not measured: real phones, Safari, Firefox (L18). | L11 measurement | decided |
| G02 | One tone-mapping operator for the HDR core and the brand-colour logos? | NEUTRAL. Composer: `ToneMapping` mode NEUTRAL, last. LOW tier: `gl.toneMapping = NeutralToneMapping` on the Canvas. Core constants at MID: energy 0.63, veins ×5.5, halo 2.7, fake glass opacity 0.50. LOW has its own constants and a CSS vignette. Pre-warm the LOW programs during the loader. Not checked: one GPU only, HIGH tier not re-tuned. Verify both in L09. L09 builds the core with our own shaders (custom facet glass and gold, no environment map), so these constants were re-tuned by eye against the home mockup: `LOOK` in `src/components/stage/core.ts`. Instead of pre-warming LOW during the loader, a tier change compiles its programs with `compileAsync` while the last frame stays on screen, then draws. | gap-results gap:1 | decided |
| G03 | Gold-frame section reveal: timeline, technique and cost? | Technique: `frameBuildIn` (L07): the corners light, gold lines draw from each corner to the edge centres (SVG dash), the real border takes over, then the content fades up; 750 ms, once, when the frame's top is 20 % into view; reduced motion = 200 ms opacity fade; content visible without JS (`html.js` gate + 3 s failsafe). Every `Section` frame builds in (L10). Cost over the live MID canvas, measured in L10 (Intel UHD iGPU, Chrome trace, main-thread task time per frame, median of 5): as built in L07 it added 3.1 ms per frame, and its two hot spots were the `--hx-orn` tween (an inherited custom property restyles the frame's whole subtree each tick: +5.7 ms while it runs) and the double drop-shadow on the drawn lines (frames dropped to 52 fps). With the canvas up, `stage.css` registers `--hx-orn` as non-inherited (the frame's two pseudo-elements inherit it explicitly) and keeps one glow: the build-in then adds 1.8 ms per frame at 60 fps, under the 2 ms target. Not measured on phones. | L10 measurement | decided |
| G04 | Adaptive quality: tier sampling under gated rendering, mobile and Safari limits? | Delete drei `PerformanceMonitor`. Use the custom monitor that scores only continuous frames. Never climb back after a decline. Starting tiers come from `tierPlan`: phones cap at MID, desktops reach HIGH only on the GPU allowlist. Use HalfFloat targets only. With no float buffers, skip post-processing. That fallback uses NEUTRAL too (G02 overrides the AgX note in the answer). Not checked on real hardware: the answer used a simulated loop, and only the Intel iGPU was ever measured. Test on real phones and a Mac in L18. | gap-results gap:3 | decided |
| G05 | Champion Select inside a Lenis page: intro start and skip, pinning, heights, layout shift, deep links? | Start the intro when the zone is active and Lenis has stopped scrolling. Skip only on pointerdown or focus inside the section, a `#stack/<id>` hash at load, or reduced motion. No pinning. Height: `max(640px, calc(100svh - var(--hdr)))`. The grid and build sheet share one reserved box, so there is no layout shift. Read the splash rect every frame. Deep links use a small router. The scroll-spy never writes the hash. Not checked: Safari, Firefox, real phones. | gap-results gap:4 | decided |
| G06 | Project detail view and full project grid: which client screen, what sizes? | Follow the client's champion details panel. One native `<dialog>`, full width under the header, full-screen sheet below 768 px. Tabs: OVERVIEW, FEATURES, GALLERY. The "ALL" grid follows the Collection grid. Deep link: `#projects/<slug>`, handled by our own click handler, because Lenis cannot resolve it. Sizes and data fields are in the answer, §2 and §4. | gap-results gap:5 | decided |
| G07 | Cost of DOM effects over the live canvas (header blur, PLAY swirl, conic border, text-shadow pulse)? | Measured in L09 on the Intel UHD iGPU (0x9B41), Chromium headed and GPU-enabled headless, tier pinned with `?tier=`, 5 s of rAF intervals per case. MID: the 12 px header blur and the PLAY effects (patching spin, found glow) cost nothing measurable, 59.2–60 fps in every combination at 1440×900 and 1920×1080. LOW: 60 fps the same way. HIGH: 43–50 fps on this iGPU with or without the blur (GPU-bound at 8–16 ms per frame), which is why only allowlisted GPUs start there. Table, applied by the stage through `--hdr-blur` (`TIERS[tier].hdrBlur` in `src/lib/tiers.ts`): HIGH 12 px, MID 12 px, LOW 0 px (phones and demoted devices; the bar keeps its 88 % ink fill); no canvas (poster only): the CSS default, 12 px. PLAY effects stay on at every tier; reduced motion already stops them. Not measured: Safari, Firefox, real phones (L18). | L09 measurement | decided |
| G08 | Original ornament and glyph kit: inventory and construction rules? | Not written. All ornaments are our own SVGs. L06 writes the construction rules before drawing any. How close they may sit to the client's shapes waits for T04. | critic-result gap 8; shell-lobby §12 | spike in lot L06 |
| G09 | Legal limits on copying the client GUI and on 3D framework marks? | Not answered. T04 runs one research pass and fills the Legal section below. The owner's country is needed first. | critic-result gap 9; type-sound-legal §C | T04 |
| G10 | Project evidence: do links resolve, which stack does each site run, screenshots, image pipeline? | Checked in L12 (2026-11-21). **Links:** all 8 shown projects answer `HEAD` 200 from Node `fetch` (redirects followed); page titles: electrocuute.vercel.app "Electrocute", planify.vercel.app "React App", mondas-ol.vercel.app "Mondas Öl", zininegym.netlify.app "ZININE GYM - Premium Fitness Experience", glimmergrace.vercel.app "Glimmer & Grace \| Elegant Fashion Accessories", vehicool.vercel.app "Vehicool", sammedicale.com.tn "SAM Medicale — CPAP, BiPAP et oxygène à domicile en Tunisie", monoo.lovable.app "MONO - Minimalist Fashion Essentials". Stacks were not inferred from the sites; Planify's "React App" title still conflicts with its Next.js listing (form 2.6). **Image tool:** sharp 0.35.5 in a one-off script, `scripts/optimise-images.mjs`, installed only for the run (no dependency, no Vite plugin). It frames each emblem for the round crest (plate colour, trim or padding, a light gold disc behind the dark Vehicool mark) and writes AVIF + WebP at 256 and 640 px (1–12 KB each), plus the profile photo as one 480 px WebP. **Screenshots:** not taken. Showing client sites needs the owner's permission (form 2.6), so GALLERY shows the images we have. | critic-result gap 10; codebase-audit §4.1, §12.6 | decided |

## Legal

Not legal advice.

Research pass of 2026-11-16. "Unconfirmed" means the claim was not read on a primary source in this pass. "[inf]" means our own inference, not a quoted rule.

Second pass, same day: a checker re-fetched the primary pages for Riot, Angular, Simple Icons (licence and disclaimer), Python, Flutter, TypeScript, Spring, Meta, Docker, Qt, isocpp and logo.js. The quotes in this file match those pages, except where a row now says otherwise. Oracle and the OpenJDK Duke pages returned 403 again. They stay unconfirmed.

**Owner decisions, 2026-11-22:** the footer keeps naming the game and the publisher in the non-affiliation notice; the strict logo rules stay (no logo for React, React Native, Spring Boot, Java, Docker, PostgreSQL, Qt, C, C++); git history is kept (L19 dropped).

**Owner decision, 2026-11-22 (in-queue music):** after being told that `public/sounds/inqueue.mp3` is very probably the publisher's own in-queue music, the owner chose to ship it, as the one exception to the "no Riot assets" rule. It ships under the fan policy, with the §6 notice in the footer, the credits dialog and the README, and a credit line in the credits. The track is off on every visit and loads only when the visitor turns it on. The rest of the Do and Don't lists stands.

- **Origin unverified.** The evidence is metadata only: ID3 title "InQueue", encoder Lavf59.27.100 (ffmpeg) with DASH brand tags (a stream download), creation time 2024-10-09, MPEG-1 Layer III at 128 kbps and 48 kHz, about 72.5 s, no artist; first committed in e0c29fc (2024-11-30). See codebase-audit §13 ("no proof") and champ-select §8 ("Origin is UNVERIFIED"). The notice ("using assets owned by Riot Games") and the credit ("© Riot Games") are true only if the file is the publisher's unmodified track. A fan edit, remix or extended upload is not covered by the policy, and the credit would name the wrong owner. Open, for the owner: where did the 2024 download come from, or does it match the client's loop (`music-inqueue-loop-summonersrift.ogg`, ready-check §3) by ear? If it is not the unmodified client track, replace it (for example with the client's own loop) or drop it before the music merges.
- **§2, non-commercial.** The policy bars, without a written licence, "commercial Projects, including any Project that crowdsources any portion of its funding, any Project that involves a business or legal entity, or any Project where you gate the content with a paywall". So: no donation, sponsor or crowdfunding links; no business or legal entity behind the site; no paywall. Exception 1 allows ads by individual players; "no ads" is our own stricter choice.
- **§7, the licence Riot gets.** "you agree that we may use, copy, modify, distribute, and make derivative works of your Project in any form, on a royalty-free, non-exclusive, irrevocable, transferable, sub-licensable, worldwide basis, for any purpose and without having to credit you, pay you anything, or obtain your approval." (re-read on 2026-11-22 through a summarising fetch tool, in pieces; close, not byte-checked). The "Project" is the whole site, including the owner's photo and the client project emblems, which the owner may not have the right to license onward [inf].

### Where we stand

- The publisher's fan policy ("Legal Jibber Jabber", last updated August 2018) licenses the use of Riot IP for non-commercial community projects. It says nothing about copying the look, layout or style of the client UI.
- The policy forbids Riot logos and trademarks anywhere in a project (§5), forbids commercial projects (§2), and requires a notice that says the project uses "assets owned by Riot Games" (§6).
- §5 reads: "Unless you have a written license agreement with us, you may not use any of our logos or trademarks anywhere in your Project". §5 also bars domain names and social accounts that use Riot's names.
- §3 asks people not to take "any part of our IP (e.g., character appearance, character abilities, maps, icons, items, etc.)" for games or apps. Icons and items are named. UI layout and style are not.
- Silence is not permission. The policy does not say that copying the UI look is allowed. It only does not address it [inf].
- We ship one Riot asset, the in-queue music (owner decision, 2026-11-22), so we rely on that licence for it and print its §6 notice in the footer, the credits dialog and the README. Everything else stays original or openly licensed. Whether a job-seeking portfolio counts as "commercial" under §2 is a legal judgement that type-sound-legal §C.3 and §D leave open.
- Our footer names "League of Legends" and "Riot Games" in plain text. The policy does not cover that (§5). It rests on plain descriptive use of a name to say what the site is not, which is our reading, not a rule we read [inf] (unconfirmed). The owner must accept this or drop the names from the footer. Since 2026-11-22 the §6 notice also names Riot Games, as the policy requires. Because the music relies on the licence, a §5 objection to the game's name in the footer would also put the music licence at risk [inf].
- Copyright risk comes from copying specific expression: artwork, sprites, ornament paths, icons, sounds, fonts, exact strings in bulk. Style, colour palettes, generic frames and layout ideas are generally not protected on their own (unconfirmed; case law not opened, see "Not confirmed").
- Trade dress and passing-off risk comes from confusion: a visitor thinking the site is official or endorsed. The answer is clear own branding plus the non-affiliation notice [inf] (unconfirmed).

### Do

- Draw every shape ourselves. Evoke the mood: dark navy, gold rules, angular frames, serif caps.
- Change proportions and geometry on purpose. Do not reuse the client's measured values (arrow arc radius, clip-path polygons, the 215/840/225 grid, easing and timing tables) as a set [inf].
- Use generic game verbs: PLAY, ACCEPT, DECLINE, LOCK IN, MATCH FOUND.
- Put the owner's name and "portfolio" first in the header, title and meta tags.
- Show the non-affiliation notice in every page footer, in plain text, not behind a toggle.
- Use each tech logo unaltered, from the owner's official files, in its official colours, with clear space, smaller than our own branding. Link each logo to the project's home page.
- Build gold or 3D extruded versions only for marks whose terms allow changes: Angular (CC BY 4.0), the community JS logo (MIT). Do not build Duke until its licence is confirmed (see the Duke row). For every other tech, extrude our own neutral token (a plain gold plinth or a text monogram in our own font) and show the unaltered official logo flat on it, or the name as text [inf].
- Keep a "Credits and legal" page, linked from the footer, with the full credits list below.
- Keep the repo description and topics free of the game's and publisher's names.

### Don't

- No Riot art, icons, logos, client images, videos, sounds (except the in-queue music, owner decision 2026-11-22), or Beaufort/Spiegel fonts. No traced ornament paths.
- No "League of Legends", "LoL", "Riot" or "Hextech" in titles, meta tags, headings, domain, repo name or handles. Plain-text mentions only in the footer notices (non-affiliation and fan-policy), the credits dialog and the README (`src/components/footer/` is exempt in `banned-words.test.ts`).
- No Riot nouns in UI copy: Summoner, Honor, RP/LP, Clash, champion names. No gem that reads as the Arcane Hextech crystal [inf].
- No pixel-faithful rebuild of a full client screen. No copying of Riot's CSS or JS values wholesale [inf].
- No live rank or match widgets from the Riot API.
- No recoloured, gold-plated, bevelled, distorted or animated-into-new-shapes versions of: React, React Native, Spring, Flutter, Qt, TypeScript, Python, C++, Node.js, Docker, Kubernetes, PostgreSQL, MongoDB, Java.
  - Two of these are stricter than the page text. TypeScript's page only forbids changing the shape; it does not mention colour. Python's page says colour-only changes need PSF permission and "are likely to be approved" when the shape is unaltered. A bevel or 3D extrusion changes the shape in our reading [inf], so both stay on this list. A flat gold recolour of Python is possible only after asking the PSF.
- No Java coffee-cup logo at all. No Spring leaf logo and no Docker whale without written permission.
- No tech logo in the masthead, favicon or OG image. No tech logo combined with our own logo.
- Do not use Simple Icons' single-colour redraws as a way around a brand's "do not alter" rule. The CC0 licence covers the collection, not the brands' trademark rights.
- Do not state or imply that any brand endorses the site.

### Per-mark table

Marks in `src/data/stacks.ts` first, then the extra marks planned for the stack screen.

| Mark | Owner | Licence or guideline | May we show the logo? | May we alter / extrude? | Credit line needed |
|---|---|---|---|---|---|
| Angular | Google LLC | https://angular.dev/press-kit (logo files CC BY 4.0) | Yes | Yes. Page: "When adapting the logo, you are free to change and adapt the colors and shape to make it your own." Avoid the former logo and the AngularJS logo (page advises against both). CC BY 4.0 is a copyright licence; it does not license the trademark, so do not imply endorsement [inf] | Yes. The page gives no credit wording. The duty comes from CC BY 4.0 itself: credit, licence link, note of changes |
| React | Meta Platforms, Inc. | https://opensource.fb.com/legal/trademark/ | Name: yes. Logo: policy allows the name "but not the stylized wording or the logo" without written permission. Common practice differs; risk is ours | No | None required by the page. Add notice anyway |
| React Native | Meta Platforms, Inc. | Same as React | Same as React (uses the same atom logo) | No | Same as React |
| Spring Boot | Broadcom Inc. and/or its subsidiaries | https://spring.io/trademarks | Name: yes. Logo: no. "Use of any Spring Marks logo is reserved solely for use by Broadcom" | No | "Spring is a trademark of Broadcom Inc. and/or its subsidiaries." Use ® on first use |
| Flutter | Google LLC | https://docs.flutter.dev/brand | Yes, on a personal site, not as the primary element | No. "Don't alter, distort, or modify"; no colour variations | Yes, exact sentence (see credits). Use ™, never ® |
| Qt | The Qt Company Ltd | https://www.qt.io/trademark/ | Only the unmodified logo for a product built with Qt (§1.3, §1.4). A skills list is not clearly covered: use the name, or ask | No (§2.10) | "Qt is a registered trademark of The Qt Company Ltd. and its subsidiaries." ® on first use |
| JavaScript (JS shield) | Logo: JSConf community logo. Word "JavaScript": Oracle (unconfirmed) | https://github.com/voodootikigod/logo.js (MIT) | Yes | Yes (MIT) | MIT notice on the credits page. Word-mark credit to Oracle (unconfirmed wording) |
| TypeScript | Microsoft | https://www.typescriptlang.org/branding/ | Yes. Page allows "general marketing for yourself" | No shape change: don't "Modify the shape of the logos when used". Colour change is not addressed by the page; we keep white TS on blue as a cautious reading [inf] | None stated. Add notice anyway |
| Java (cup logo) | Oracle | https://www.oracle.com/legal/logos/ and https://www.oracle.com/legal/trademarks/ (both returned 403; unconfirmed) | No. Oracle logos need a licence (unconfirmed, search snippet only). Use the word "Java" | No | "Oracle, Java, MySQL, and NetSuite are registered trademarks of Oracle and/or its affiliates. Other names may be trademarks of their respective owners." (unconfirmed, search snippet) |
| Duke (Java stand-in) | Oracle / OpenJDK | https://wiki.openjdk.org/display/duke/Main (403 twice; BSD licence unconfirmed). The GitHub mirror https://github.com/openjdk/duke shows no LICENSE file in its top-level listing | Not until confirmed | Not until confirmed. Treat as "avoid" for now | BSD copyright notice on the credits page (unconfirmed whether required for web images) |
| C | No owner; no official logo (unconfirmed) | None found | The common blue hexagon "C" is of unknown origin. Use our own "C" monogram | Own monogram: yes | None |
| C++ | Standard C++ Foundation | https://isocpp.org/home/terms-of-use | Yes, unaltered. Grant is "to use the unaltered logo in conjunction with any product" related to standard C++, with no implied endorsement. Whether a skills list is a "product" is our reading [inf] | No. "We do not normally approve modified versions" | None stated. Courtesy link to isocpp.org |
| Python | Python Software Foundation | https://www.python.org/psf/trademarks/ | Yes, unaltered, non-commercial, to promote Python | No. Colour or font changes need PSF permission; shape changes "will not be approved" | ™ with the logo. "Python and the Python logos are trademarks or registered trademarks of the Python Software Foundation." on the legal page |
| Node.js | OpenJS Foundation | https://trademark-policy.openjsf.org/ (PDF, adopted 2021-01-12) | Yes as a link to nodejs.org, official file. Logo use on websites "to promote your ... products or services" needs written permission | No. No colour variations, nothing superimposed | Trademark notice on first use. Wording not fixed by the policy |
| Docker | Docker, Inc. | https://www.docker.com/legal/trademark-guidelines/ | Name: yes. Logo: no without written permission. Informational use covers word marks "but not logo marks" | No. May not be "modified, recombined or displayed in modified scenes" | "Docker and the Docker logo are trademarks or registered trademarks of Docker, Inc. in the United States and/or other countries. Docker, Inc. and other parties may also have trademark rights in other terms used herein." |
| Kubernetes | The Linux Foundation (CNCF) | https://www.linuxfoundation.org/legal/trademark-usage and https://github.com/cncf/artwork | Yes as a link to kubernetes.io, official file. Marketing use on websites needs written permission | No. No colour variations, no overlays, no scale distortion | Trademark notice. Wording not fixed by the policy |
| PostgreSQL (Slonik) | PostgreSQL Community Association of Canada | https://www.postgresql.org/about/policies/trademarks/ | Name: yes. Logo: only in the published forms, and "should not be presented with other trademarks or logos". A logo grid conflicts with that: use the name, or ask | No without prior approval | "Postgres, PostgreSQL and the Slonik Logo are trademarks or registered trademarks of the PostgreSQL Community Association of Canada, and used with their permission." Only if permission is obtained; otherwise drop the last five words |
| MongoDB | MongoDB, Inc. | https://www.mongodb.com/legal/trademark-usage-guidelines | Yes within the standards, less prominent than our own name | No. May not "edit, change, distort, recolor, or reconfigure" | ® or ™ with the mark. No fixed sentence |
| Simple Icons (source, not a brand) | Simple Icons contributors | https://github.com/simple-icons/simple-icons/blob/develop/LICENSE.md (CC0 1.0) and DISCLAIMER.md | The set is CC0. Each icon may carry its own licence; trademark rights are not waived; the user must get any permission needed | The CC0 file may be changed. The brand's own rules still apply to the mark | None for CC0 |

Result for the 3D stack screen: gold extrusion is clear for Angular and the JS shield only. Duke is out until its licence is read on a primary page. All others get our own token plus the flat, unaltered official logo, or the name only (Spring, Docker, Java, and PostgreSQL and Qt unless we ask).

### Footer text

Non-affiliation notice, short (every page footer):

> Unofficial fan design inspired by League of Legends. Not affiliated with or endorsed by Riot Games. All product names and logos belong to their owners and are shown for identification only.

Non-affiliation notice, full (credits page and README):

> Unofficial fan design inspired by the League of Legends client. Not affiliated with, endorsed or sponsored by Riot Games. League of Legends and Riot Games are trademarks or registered trademarks of Riot Games, Inc. Apart from the in-queue music, all artwork, fonts, sounds and code on this site are original or openly licensed.
>
> Technology names and logos on this site identify tools the author has worked with. They are trademarks of their respective owners. No owner sponsors or endorses this site.

Fan-policy notice (footer, credits page and README, since the owner decision of 2026-11-22). The wording is the policy's §6 text with our project title; checked on https://www.riotgames.com/en/legal on 2026-11-22 (still "Last Updated: August 2018"):

> Abdelmatine Sfar · Portfolio was created under Riot Games' "Legal Jibber Jabber" policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project.

Credits list (credits page; keep only the lines for marks actually shown):

- In-queue music © Riot Games, used under Riot Games' "Legal Jibber Jabber" policy.
- Angular logo by Google, licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Modified: recoloured and extruded in 3D.
- JS logo from the logo.js project, MIT licence. Modified: recoloured and extruded in 3D.
- Duke, the Java mascot, from the OpenJDK Duke project, BSD licence. (unconfirmed; do not show Duke or print this line until the licence is read)
- Flutter and the related logo are trademarks of Google LLC. We are not endorsed by or affiliated with Google LLC.
- Python and the Python logos are trademarks or registered trademarks of the Python Software Foundation.
- Spring is a trademark of Broadcom Inc. and/or its subsidiaries.
- Qt is a registered trademark of The Qt Company Ltd. and its subsidiaries.
- Oracle, Java, MySQL, and NetSuite are registered trademarks of Oracle and/or its affiliates. Other names may be trademarks of their respective owners. (unconfirmed wording)
- Docker and the Docker logo are trademarks or registered trademarks of Docker, Inc. in the United States and/or other countries. Docker, Inc. and other parties may also have trademark rights in other terms used herein.
- Postgres, PostgreSQL and the Slonik Logo are trademarks or registered trademarks of the PostgreSQL Community Association of Canada.
- React and React Native are trademarks of Meta Platforms, Inc. [inf wording]
- TypeScript is a trademark of Microsoft Corporation. [inf wording]
- Node.js is a trademark of the OpenJS Foundation. [inf wording]
- Kubernetes is a registered trademark of The Linux Foundation. [inf wording]
- MongoDB is a registered trademark of MongoDB, Inc. [inf wording]
- The C++ logo is a trademark of the Standard C++ Foundation. [inf wording]

### Not confirmed in this pass

- Case law. None of these was opened on a primary source (EUR-Lex returned an empty page; Justia and CourtListener returned 403): CJEU C-393/09 (BSA: a GUI is not a form of expression of a program, but may be a protected work if it is the author's own intellectual creation; parts dictated by technical function are not), CJEU C-406/10 (SAS Institute), Lotus v. Borland (1st Cir. 1995), Apple v. Microsoft (9th Cir. 1994). All unconfirmed.
- French and Tunisian law were not researched. The owner's country is unknown.
- US trade dress rules (Lanham Act §43(a)) were not read on a primary source. Unconfirmed.
- Oracle logo and trademark pages returned 403. The Java rows rest on a search snippet. Unconfirmed.
- The OpenJDK Duke wiki and openjdk.org/projects/duke returned 403 in both passes. The BSD licence rests on a search snippet. The GitHub mirror shows no LICENSE file at top level. Unconfirmed; do not use Duke yet.
- The logo.js README says MIT but does not include the licence text or a copyright holder. The credit line is our wording [inf].
- Whether "JavaScript" is an Oracle trademark was not read on Oracle's page. Unconfirmed.
- Whether a flat, unaltered logo placed on a 3D token counts as "altering" is our reading, not a quoted rule. Brands that forbid logos in "new scenes" or "with other logos" (Docker, PostgreSQL) may object.
- Whether a job-hunting portfolio is "marketing your services" under the OpenJS and Linux Foundation policies is a judgement call. If in doubt, ask the foundation or use the name only.
- The Angular press kit's do/don't guide is an image and was not read.
- React: the policy text bars logo use without written permission, though the logo is shown on countless portfolios. No React-specific brand page was found.

### Sources (all accessed 2026-11-16)

- Riot Games, "Legal Jibber Jabber": https://www.riotgames.com/en/legal
- Angular press kit: https://angular.dev/press-kit
- Meta Open Source trademark policy: https://opensource.fb.com/legal/trademark/
- React licence (MIT): https://github.com/facebook/react/blob/main/LICENSE
- Spring trademarks (Broadcom): https://spring.io/trademarks
- Flutter brand guidelines: https://docs.flutter.dev/brand and https://flutter.dev/brand
- Qt trademark policy: https://www.qt.io/trademark/
- logo.js (JS community logo): https://github.com/voodootikigod/logo.js
- TypeScript branding: https://www.typescriptlang.org/branding/
- Oracle trademark and logo guidelines (403, not read): https://www.oracle.com/legal/trademarks/ and https://www.oracle.com/legal/logos/
- OpenJDK Duke (403, not read): https://wiki.openjdk.org/display/duke/Main
- Standard C++ Foundation terms of use: https://isocpp.org/home/terms-of-use
- PSF trademark usage policy: https://www.python.org/psf/trademarks/
- OpenJS Foundation trademark policy: https://trademark-policy.openjsf.org/
- Docker trademark guidelines: https://www.docker.com/legal/trademark-guidelines/
- Linux Foundation trademark usage: https://www.linuxfoundation.org/legal/trademark-usage
- CNCF artwork: https://github.com/cncf/artwork/blob/main/README.md and https://github.com/cncf/artwork/blob/main/LICENSE.md
- PostgreSQL trademark policy: https://www.postgresql.org/about/policies/trademarks/
- MongoDB trademark standards: https://www.mongodb.com/legal/trademark-usage-guidelines
- Simple Icons licence and disclaimer: https://github.com/simple-icons/simple-icons/blob/develop/LICENSE.md and https://github.com/simple-icons/simple-icons/blob/develop/DISCLAIMER.md
- CC BY 4.0: https://creativecommons.org/licenses/by/4.0/

## Project facts

Rule (2026-12-26): a project says only what its live site or its code proves. Every line in `src/content/projects.ts` was checked against the live sites and the repositories' manifests on that day.

- Years come from the first and last commits. A project without a known period shows none.
- A technology is listed for a project only when a manifest or the live site shows it. Spring Boot was listed for Vehicool and Zinine Gym before; nothing in their code shows it, so it now counts no project. The owner may correct this.
- "My mains" in the stack are one technology per lane that the projects prove: Next.js, NestJS, PostgreSQL, Ionic and TypeScript.
- Placeholder entries stay hidden with `draft: true` (MONO).
- Screens are taken from the live sites by `scripts/shoot-projects.mjs`, never mocked up. A project without a live site shows its banner instead.
- The owner approved showing the screens of Sam Médicale and Mondas Öl on 2026-12-27.
- Lines about private projects stay general (owner, 2026-12-27). Details of private repositories do not belong in this public repository.

## Season 2 (2026-12-26)

| Topic | Decision | Why |
|---|---|---|
| Rendering | The build prerenders the page and the browser hydrates it. | Text is readable without JavaScript and for crawlers, and it paints before the scripts run. |
| First paint | `html.cut` skips layout of everything below the hero; `src/lib/slices.ts` lays the sections out one by one when idle, or all at once before a jump. A reload or a link with a hash skips this. | Laying out the whole page in one task blocked a throttled phone for more than a second. |
| 3D on touch devices | The WebGL probe and the 3D chunk wait for the first touch or scroll, or for 6 s after the loader left. The CSS poster breathes and its rings rock until then. | They took most of the main thread while a phone was still loading. |
| Lost graphics context | The poster covers, then a new canvas replaces the old one, at most twice. | Restoring the old context left a blank stage. |
| three.js | Stays below 0.188. | Peer range of postprocessing 6.39. |
| Contact without keys | The form copies the message and opens LinkedIn. It never claims that something was sent. | The live site has no EmailJS keys, so SEND was a dead button. |
| Projects | One page per project with screens, facts, stack and links; no tabs. Plain list for print and without JavaScript. | Recruiters see everything without clicking through tabs. |

## Mockup feedback

### Claude's self-review, 2026-11-21 (T10–T14)

The owner has not reviewed the mockups yet. These notes come from Claude's own pass; the owner's reactions still go here.

- **All four screens are complete.** The builders of 2026-11-10 had finished more than the checkpoint said; the pages only looked stuck because the browser pane pauses animations while it is hidden. Fresh captures at 1440×900 and 390×844 (`.superpowers/hifi/shots/t14/`) show 0 console errors, 0 page errors and 0 failed requests. The gallery is `.superpowers/hifi/index.html`.
- **Home (T10):** loader, header, 3D core and About band read well on both sizes. "Open to work", "5 years" and the mastery numbers are placeholders; the build uses real data only.
- **Stack (T11):** strongest screen. Lane labels mix game terms (Top, Jungle, Mid, Bot, Support) with roles; the build uses roles only. Several marks are extruded in 3D (Next.js, React, Spring Boot); the build follows the legal table (3D for Angular and JS only).
- **Contact (T12):** the full storyboard works: blur validation, IN QUEUE card, MATCH FOUND dialog with a 12 s ring, ACCEPT → persistent toast, DECLINE → back to the form. It answers C04 as the spec's default.
- **Projects (T13):** lobby banners, career cards and the post-game screen look finished. Ratings and ranks ("DIAMOND · 4.5") come from made-up data and are dropped in the build; the career cards are sample content and stay hidden until real entries exist.
- **Fonts:** the mockups use Marcellus SC + Barlow from Google Fonts. The build self-hosts the report pick, Literata + Source Sans 3 (C06 default).

