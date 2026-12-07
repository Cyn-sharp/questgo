# UI/UX redesign: progress log

Handoff notes so a fresh session can pick up the work. Last updated 2026-12-07.

Related docs: [UIUX_PROPOSAL.md](UIUX_PROPOSAL.md) (original audit and plan), [SWEEP_REPORT.md](SWEEP_REPORT.md) (backend findings).

## Status at a glance

- Branch: `DEPLOYMENT-FINALIZATION`, committed and pushed by the user through Phase 11 (last commit "initial campus map", 2026-12-07). Not merged into `main`.
- Every phase passed `npx tsc --noEmit`, `npm run lint`, `npm test` (137 pass) and `npm run build`.
- Visually checked in headless Edge: landing page (desktop and phone), login, terms, the signed-in screens at 1280 and 390 wide (Phase 6), the new post form (desktop), and the live map with a fake runner (Phase 11).
- The user has opened the app on their phone through an ngrok tunnel (2026-12-07). **Not yet checked:** admin screens, quest detail / live chat with a real active quest, the role banner, the live map with real GPS from a second account.
- Phone testing recipe: a forwarder rewrites Host/Origin to `localhost:3000` (so `next dev` needs no restart or `allowedDevOrigins`), then `ngrok http 3080`. GPS needs https, so a plain LAN `http://` address will not do.
- Scope rule from the user: **UI/UX only.** Do not touch backend items (Firestore rules, cron) unless asked.

## Decisions made by the user

| Topic | Decision |
|---|---|
| Palette | **A, Paper First**: paper `#F7F1E4` (60%), maroon `#7A1F32` (30%), gold `#E0B33A` (10%), ink `#1B1416` |
| Fonts | Bricolage Grotesque (display, uses the width axis), Hanken Grotesk (body, replaced Inter), JetBrains Mono (numbers and labels) |
| Accent word | **Option 1**: no serif. One word per heading in light, wide Bricolage plus a hand-drawn gold pen stroke. Newsreader was rejected as "AI slop" |
| Logo | The "mix": pushpin Q mark, lowercase `questg` wordmark whose "o" is a check ring, plus a ticket-tag lockup |
| Landing | Full rebuild allowed; aim for an Awwwards-level "wow". Keep Cyndrick's floating cards (Print CPE card) |
| Black quest ticker strip | **Removed**: user found it templated |
| Requester / Runner switch | Added as **removable** (`src/components/layout/ModeSwitch.tsx`). Group will decide later |
| Demo mode (`/demo`) | Built, then **parked** by the user. Route still exists, not linked anywhere |
| 3D | User wants 3D objects reacting to hover, scroll and click. Done with CSS 3D so far (no WebGL library added) |

Design boards (private artifact): https://claude.ai/artifact/9Ag43HRwFKUV1XqomjT5E6

## Done

### Phase 1: foundation
- `src/app/layout.tsx`: Hanken Grotesk replaces Inter; Bricolage loads `opsz` and `wdth` axes; preconnect to Firestore and Identity Toolkit.
- `src/app/globals.css`: new palette tokens (`cream`, `card`, `paper-2`, `ink`), ink hard shadows (`shadow-pin`, `shadow-pin-sm`), maroon body gradient removed (body is paper).
- `src/components/ui/Button.tsx`: one system with `primary`, `accent`, `outline`, `ghost`, `danger`. Rests on an ink shadow, lifts on hover, sinks on press.
- Page-level text that assumed a maroon page was fixed (PageHeader, EmptyState, SegmentedControl, SubPage, profile, verification, messages archive, available quests).
- `AuthNavbar.tsx` deleted (was unused).

### Phase 2: logo and navigation
- `src/components/ui/BrandMark.tsx`: `PinMark`, `Wordmark`, `BrandMark` (tones `maroon` and `paper`). Tail is a tapered needle so it reads less like a magnifier.
- Redrawn: `public/logo.svg`, `src/app/icon.svg`, `src/app/apple-icon.tsx`, `src/app/opengraph-image.tsx`, `src/app/manifest.ts` colours.
- Headers are solid maroon with an ink edge (no blur). Bottom bar is a solid paper bar; centre Post button is a gold tag.
- Auth panels and footer use the new mark.

### Phase 3: landing rebuild (`src/components/landing/`)
Order: Hero (paper), How it works (maroon, pinned), Trust (paper), Safety (paper-2), Runner (maroon), Testimonials (paper), Final CTA (maroon). Gold scroll-progress line on top (`ScrollProgress.tsx`).
- `HeroSection.tsx`: narrow heavy headline with masked line reveal, light "run" with self-drawing pen stroke, Cyndrick's draggable/tilting floating cards restyled as paper, Print CPE ticket (`QuestCard.tsx`) with live demo countdown and stamp.
- `HowItWorks.tsx`: desktop pins for 420vh and swaps four steps by scroll; phones get a plain stack.
- `SafetyChecklist.tsx`: numbered accordion. `TrustSection.tsx`, `RunnerCta.tsx`, `TestimonialsSection.tsx`, `FinalCta.tsx` restyled.

### Phase 4: app-wide sweep
- 48 files: `shadow-brand` and big blurred shadows replaced with ink shadows, `bg-white` to `bg-card`, glass/backdrop blur removed, admin shell gradients removed, skeletons restyled, `.card-surface` and `.ticket` got ink borders, perforation notches now paper-coloured.
- `src/app/(admin)/loading.tsx` added.

### Phase 5: interactions (latest)
- **Cursor-swelling headline**: hero lines widen near the mouse via the `wdth` axis (`HeroSection.tsx`, `swellHeadline`).
- **3D hero pin**: `Pin3D.tsx`. Nine stacked layers give real thickness. Tilts with cursor (`--mx`, `--my`), sinks and spins on scroll (`--sp`), click slams it with a ripple and a vibrate.
- **Tilt and glare cards**: `src/components/ui/TiltCard.tsx`, used on Trust, Testimonials and the story ticket.
- **3D story stack**: paper sheets behind the How-it-works ticket fan out per step.
- **Throwable pin**: `ThrowPin.tsx` in the Final CTA. Drag and release; pins stick where dropped (max 40), with a counter and "pull them out".
- All of it is mouse-only or tap-safe, and stops under `prefers-reduced-motion`.

### Phase 6: signed-in visual check (2026-12-06)
Screenshotted dashboard, quests, requests, messenger, post-quest, profile (+settings, wallet, notifications), safety. Mostly clean. Fixed:
- `Navbar.tsx`: header overflowed at 1280px ("Ctrl K" and "CIT-U Verified" wrapped, name cut to "Al…"). Verified pill now shows only at `2xl` (the dashboard card already says it), right group is `shrink-0`, kbd is `nowrap`.
- `DashboardStats.tsx`: on phones the icon now sits above the text so labels stop truncating.
- `messenger/ConversationList.tsx`: closed-chat avatars had parchment text on `bg-subtle` (unreadable); now `text-muted`.
- `AvailableQuests.tsx`: smaller top padding (big gap under the ID card).

Left as is: the draggable GuideTour mascot bubble and the Messages button float over card edges (by design). `/history` 404s at its root (only subroutes exist).

### Phase 7: dark mode, "Maroon Night" (2026-12-06)
- **Where it applies:** signed-in app only. CSS selector `html[data-theme="dark"]:has([data-app-shell])` in `globals.css`; `data-app-shell` is on `AppShell.tsx`. Landing, auth, legal and admin stay paper (admin uses stone/slate, not tokens).
- **Toggle:** Settings → Appearance (`src/components/profile/AppearancePanel.tsx`): Paper / Maroon Night / Match device. Stored in `localStorage` (`qg-theme`), per device. `src/lib/theme.ts` holds the helpers and `THEME_SCRIPT`, which runs in `<head>` (root `layout.tsx`) so there is no paper flash.
- **Token split (bulk rename, 77 files):** the old tokens had two jobs each, so new fixed tokens took the "never flips" job:
  - `text-cream` → `text-paper`, `text-parchment` → `text-vellum` (light text on maroon, fixed)
  - `bg/from/via-dark` → `bg/from/via-ink` (dark panels, fixed); `text-dark` on solid gold → `text-ink`
  - `border-dark` / `ring-dark` → `border-edge` / `ring-edge` (themeable; pin shadows use `--color-edge` too)
  - `text-maroon` → `text-maroon-ink` (themeable: light pink in dark). `bg-maroon` stays maroon.
  - `bg-white` → `bg-card`. Switch knob uses `bg-paper`.
- **Rule for new code:** use `text-dark`/`bg-card`/`bg-cream`/`border-edge`/`text-maroon-ink` for things that should flip; `text-paper`/`text-ink`/`bg-ink` for things that sit on maroon or gold and must not.
- Checked in dark: dashboard, quests, requests, messenger, post-quest, profile, settings, wallet, notifications, safety. **Not checked in dark:** quest detail, live chat, modals (need an active quest).

### Phase 8: new type system, "Printed / Typed / Plain / Scribbled" (2026-12-06)
Replaced Bricolage + Hanken + JetBrains Mono (a fellow dev called them AI slop). Every kind of text has a source, like things pinned to a board. All fonts are self-hosted in `src/app/fonts/` via `next/font/local` (no outside requests); licence texts for Ronzino and Compagnon sit beside them.
| Voice | Font | Used for | Token |
|---|---|---|---|
| Printed | Zodiak (Fontshare, ITF Free Font License) | headlines, prices, wordmark | `font-display` |
| Plain | Ronzino (Collletttivo, OFL; Regular/Medium/Bold) | body text, UI | `font-sans` |
| Typed | Compagnon (Velvetyne, OFL; Light/Roman/Medium) | labels, tickets, timers | `font-mono` |
| Scribbled | Compagnon's cursive style, loaded as its own family | handwritten notes, max one per screen | `.hand` / `--font-hand` |
- Compagnon's "Bold" file is the cursive script. It is a separate family so a stray `font-bold` on typed text can never turn cursive. Compagnon has no ₱ glyph, so amounts use `<Money>` (now Zodiak).
- **Hero twists** (landing only): riso misregistration (`.riso-text`, gold text-shadow that slides against the cursor via `--rx/--ry`, replaces the old width-axis swell), typed kicker (`TypedText`, once per tab session, skipped under reduced motion), one handwritten note.
- **No pill badges** (user rejected the tinted pill with thin border and spaced caps as a template look). New atoms: `LabelTape` (swallowtail label-maker strip; `Badge` and the old `.badge-gold` now use it) and `CircledWord` (typed word with a pen ring; `StatusBadge` uses it). Do not reintroduce rounded-full tinted chips.
- Removed every `wdth` axis setting outside `/demo`. `.hd` is no longer uppercase.
- Not rolled out yet: riso on big in-app prices, the "typed" caret on ticket chips, more handwritten notes. Remaining pill-like `rounded-full` elements are counters and avatars, not labels.

### Phase 9: page morphing (2026-12-06)
A quest card opens into its quest page. Uses React's `<ViewTransition>` (works in this Next with no config; guide at `node_modules/next/dist/docs/01-app/02-guides/view-transitions.md`).
- `QuestMorph` (`src/components/ui/QuestMorph.tsx`) names a card `quest-<id>`, `share="morph"`, `default="none"`. Wrapped around the dashboard card, marketplace card, My Quests card, the detail page's main `Card` (`LiveQuest`), and `QuestDetailSkeleton` (`morphId`).
- The detail pages are dynamic, so Next first shows `(dashboard)/loading.tsx`. A pair only forms if that fallback has the name too, so card links call `holdQuestMorph(id)` (`src/lib/quest-morph.ts`) on click, `loading.tsx` (now a client component) renders the named quest shell, and `LiveQuest` releases it on mount.
- CSS in `globals.css` (`.morph` group, 420ms) plus a reduced-motion rule that turns all view-transition animation off.
- Verified in headless Edge: after clicking a My Quests card the browser built `::view-transition-group(quest-<id>)` with old and new images. Not verified by eye on a real device. Cards reached from the command palette, notifications or a pasted link just load normally (no source card, no morph).
- When adding a new card that links to a quest: wrap it in `QuestMorph` and call `holdQuestMorph` in the link's `onClick`. Names must be unique per page.

## Not done yet (suggested order)

1. **Campus labels:** the user is marking up `docs/campus-labels/label-sheet.png` (numbers keyed in `label-sheet-key.json`). Apply the names to `PINNED` / `BUILDINGS`, place Main and SHS canteens, rebuild `public/map/campus.json`.
2. **Real-device test of the live map** with two accounts: GPS sharing on accept, Start Quest gate, cone direction, "near ___" text, role banner.
3. **Phase 10 remainder:** stage screens (one big action per stage) with a runner checklist for the 9 real steps; landing explainer "Post, someone accepts, meet and hand over"; flow diagram for the presentation.
4. **Group decisions (product, not UI):** merge Start and Commit for no-purchase quests; default funding for Printing/Shopping. Raise these with the group.
5. **Phone layout check** of the new post form, including the Printing and Shopping variants.
6. **Dark mode follow-ups:** quest detail, chat, modals and the live map in Maroon Night (the map is always paper-coloured); quick theme toggle in the navbar or profile menu.
7. **Logo refinement:** the pin still reads a bit like a magnifying glass at small sizes.
8. **Visual check of admin screens** (needs an admin account).
9. **Measured performance pass:** Lighthouse and frame rate on a mid-range phone. The quest page now also loads MapLibre (~1 MB) and `campus.json` (~1.2 MB, compressible); both load only there.
10. **Haptics and opt-in sound** on handover (the hero pin already vibrates).
11. Decide on `/demo`: delete it, or bring it back as a guided walkthrough for the professors.

Backend items stay out of scope unless the user asks (see SWEEP_REPORT.md: Gmail read rule M1, cron secrets M2).

## How to verify (what worked in past sessions)

- Checks: `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`.
- Screenshots: run `npm run dev`, then drive headless Edge over the DevTools protocol (Node script that launches `msedge --headless=new --remote-debugging-port=...`, navigates, scrolls with `Runtime.evaluate`, and saves `Page.captureScreenshot`). Plain `msedge --screenshot` cannot scroll and its virtual time breaks CSS animations.
- Use `--force-prefers-reduced-motion` to see the end state of entrance animations.
- Mouse drags can be simulated with `Input.dispatchMouseEvent`.
- Signed-in shots: the script logs in by filling `input[name=email]` / `input[name=password]` with the native value setter, then clicking submit. Credentials go in env vars only, never in files. Edge can take 10+ s to open its debug port; poll for it.

## Gotchas

- **Git Bash path conversion**: an env var like `P=/login` becomes a Windows path. Pass routes without the leading slash. Same for `/c` in `claude mcp add` args.
- **CRLF files**: many source files use CRLF. Scripted edits must normalise to `\n`, edit, then restore `\r\n`.
- **Global `p` colour**: `p { color: var(--color-muted) }` in globals.css overrides inherited colour. Give big display `<p>` elements an explicit text colour.
- **Animation delays**: the reduced-motion rule shortens durations but keeps delays, so headless screenshots can catch elements mid-delay.
- **AGENTS.md**: this Next.js version has breaking changes; read `node_modules/next/dist/docs/` before using new framework APIs.

### Phase 10: simpler post-and-accept flow (2026-12-06, in progress)
Goal: stop overstimulating users (see the audit in the chat: mixed names, hidden role, 7-step form, 9 hidden runner actions).
- **Wording:** one vocabulary: Find Quests / Post a Quest / My Quests; tabs "I posted" / "I'm running" / "Waiting on you"; "Ready for Handover"; abono reads "Runner pays first, you repay at handover (abono)".
- **Role banner** (`LiveQuest.tsx`): maroon = you posted, gold = you're running, card = viewer; the next step is shown large inside it.
- **Short post form:** no step numbers or progress bar. Blocks: What do you need? (type tiles + title + description) → A few details (category fields, required by the server) → Who pays? (Printing and Shopping only) → Where and how much → More options (meet-up time, and funding for other categories, default "no purchase"). `initialForm` funding default is now `no_purchase`. Payment step removed (cash is stated under the reward and in the summary card).
- Required fields were NOT removed, so runners still see title, instructions, category details, locations and reward. Hidden defaults are spelled out to the runner ("Time: agree in Messenger", "No purchase needed").
- Not yet done: stage screens with a runner checklist, explainer on landing, flow diagram, visual check of quest detail with a real active quest.

### Phase 11: live map (2026-12-07)
- **Real map** (`src/components/quest/LiveMap.tsx`, MapLibre GL). Data is one static file, `public/map/campus.json`, built by `node scripts/build-campus-map.mjs <overpass.json>` from OpenStreetMap (© OpenStreetMap contributors, ODbL): streets, Arrabal River, ~3,700 building footprints, POIs. No tile server or API key. The Overpass query is in the script header; bbox 10.2900,123.8700 to 10.3040,123.8880 (roughly your Google screenshot). The script also copies the library worker to `public/map/` (set with `setWorkerUrl`).
- **Accuracy:** our labelled CIT-U buildings are snapped to the real footprints (OSM names first, then nearest within 45 m). The old hand-placed NGE was ~58 m off and SAL ~49 m. Gates, canteens, plaza and P.E. area have no footprint and keep our own outline. If a snap looks wrong, fix `BUILDINGS` in `src/lib/campus/map.ts` and rebuild.
- **Alive:** runner glides between fixes, direction cone (from consecutive fixes, so no backend change), trail, dashed route + "~140 m, 2 min walk", accuracy circle, stale = dimmed. "Runner view" flies in tilted and facing the way they walk; "Whole area" zooms out. Labels are DOM markers (no font files). Falls back to the old SVG `CampusMap` when WebGL is missing.
- **Near-campus places** (`src/lib/campus/near-campus.ts`) appear in the pickup list under "Near campus" and on the map. The list is a first guess; edit it.
- **GPS is part of running a quest:** sharing starts on Accept (the accept dialog says so) and there is no Stop button; a read-only status shows, with "Turn location on" if the browser blocks it. **Start Quest is disabled until a first fix arrives** (UI only; the server does not enforce it). Privacy page and runner terms now say this. A browser cannot force GPS: the runner can still deny it or close the tab.
- **Own quests hidden from the board:** `useAvailableQuests` drops quests where `requesterId` is the signed-in user, so they show only under My Quests / the active quest page.
- Checked in headless Edge with a fake runner on a throwaway page (deleted). Not checked on a real phone, with a real second account, or the live Firestore stream.
- **Campus corrected against the official posters (2026-12-07):** footprints are now pinned by hand in `scripts/build-campus-map.mjs` (`PINNED`), not guessed by distance. LRAC is the big OSM "College Library" block; G-LECROOM, G-SMART and G-PHYSLAB are one building `gbldg` (G-BLDG) just north of LRAC; RTL is a hollow box (ring with open courtyard, drawn by us, OSM only had pieces of its south wing) south of LRAC; ELEM is the whole north row; ALLIED is three pieces along the river; LINK is the south half of the SAL wing; P.E. AREA is the covered court; the Elementary Canteen is OSM's "Canteen" south of ELEM. `src/lib/campus/footprints.generated.ts` (written by the script) gives `nearestBuilding` the real shapes. Still unconfirmed: Main Canteen and SHS Canteen positions.
