# QuestGo — Whole-System UI/UX Audit and Final Look Proposal

Date: 2026-12-06 · Status: PROPOSAL ONLY. No UI code has been changed for this document.
Audience: the QuestGo team (Sean, Cyndrick and the rest), to approve a direction before anything is built.

How this was done: the code of every surface (public, requester, runner, profile, admin) was read and counted.
It was NOT seen in a browser, and no live Awwwards pages could be analysed (the search tool returned listings only).
The references are your two images (20 UX/animation principles, 10 effects that don't feel like AI slop),
plus general knowledge of Awwards winners (abeto "Messenger" is confirmed as Site of the Year 2025;
Lando Norris / OFF+BRAND., Igloo Inc and Locomotive are from memory).

---

## 1. Audit — what the code says today

### Colour
| Finding | Evidence |
|---|---|
| The whole app sits on a dark maroon gradient with radial blobs (`body::before`) | `globals.css`: `#4f101d → #7a1f32 → #2f0710`, plus 3 radial gradients |
| White cards float on that gradient, so contrast is harsh and the page feels heavy | `bg-white` 136 uses, `bg-transparent` app shell |
| Maroon is both the background and the primary button colour | `bg-maroon` 69, background `#4f101d` |
| Gold is overused, so it no longer signals "the one important thing" | `text-gold` 76, `border-gold` 36, `bg-gold` 30 |
| The primary action colour changes by screen | Landing/nav CTAs are gold; in-app `Button` is maroon |
| Many gradients and glows | 18 `gradient(`, 10 `bg-gradient`, 13 `blur-`, 7 `backdrop-blur`, 19 `shadow-brand` |
| Admin uses a separate slate/stone palette | `text-slate-600/700`, `bg-stone-50` — deliberate, but it shares nothing with the brand |

### Type
- Three families: Bricolage Grotesque (display), Inter (body/UI), JetBrains Mono (numbers).
- Inter is the default "template" font; it is the biggest source of the generic feel.
- Weights are scattered: `font-semibold` 195, `font-bold` 128, `font-extrabold` 33, `font-medium` 55.
- The landing H1 uses `font-extrabold` sans, not the display face.

### Shape and spacing
Six radii are in use: `rounded-full` 92, `rounded-xl` 88, `rounded-lg` 58, `rounded-2xl` 32, `rounded-control` 33, `rounded-card` 29.
The design tokens exist, but the old classes were never fully replaced.

### Buttons and interactions
- Three button systems at once: raw `<button>` 54, the `Button` atom 48, and CSS classes `btn-primary`/`btn-outline` 28, plus hand-styled links (hero and nav CTAs).
- Press feel differs by place: hard-shadow lift (atom), `active:scale-95` (hero), plain colour change (nav).
- Motion library use is thin: `whileHover` 2, `whileTap` 4. Most hover is CSS colour or lift.
- Focus rings are well covered (`focus-visible:` 158) — a strength to keep.

### Navigation and logo
- Landing nav: sticky dark bar with a blur, pill links, a gold Register button. Fine, but generic.
- `AuthNavbar.tsx` is dead code (not imported anywhere) and has a different style — delete it.
- App nav: dark top bar from tablet width up, floating glass pill bottom bar on phones with a glowing centre "Post" button.
  The glow and glass clash with the "noticeboard" idea and are exactly the "AI slop" look.
- Logo: a square maroon tile with a gold ring, check and 45-degree pin tail. The tile background is baked into the SVG, so it can't sit on other colours,
  and at 36 px the ring, check and tail blur together. The wordmark is Bricolage bold with a small "CIT-U Campus" line.

### What is already good (keep)
Noticeboard concept (pinned paper, ticket stubs, tear lines, stamp), mascot poses, the hard-offset `shadow-pin` button lift, 44 px minimum targets in the atom,
reduced-motion support, skeleton screens, `Money` and mono digits, and Cyndrick's floating card cluster on the landing page.

---

## 2. Surface-by-surface sweep (every screen and button group)

Legend: KEEP = fine as is · FIX = change in the new system · NEW = new interaction.

### Public
| Surface | Today | Proposal |
|---|---|---|
| Landing hero | Pill badge, two-tone H1, two CTAs, floating cards | **KEEP Cyndrick's floating cards** (Print CPE card, reward, helper, completed). **NEW**: display-face H1 with word-by-word reveal, one gold CTA + one quiet link, cards get magnetic hover, drag with momentum and settle |
| Landing sections | Fade-up on scroll, same for all | **NEW**: pinned scroll story (post, pick up, handover, stamp), clip-path section reveals, alternating paper/maroon bands |
| Testimonials | Static grid | **NEW**: draggable ticket stack or cylinder carousel |
| Navbar | Sticky dark bar | **FIX**: transparent over hero, solid paper on scroll, sliding active pill, magnetic Register button |
| Login, Register, Forgot, Reset, Verify email | Form kit already shared | **FIX**: paper card on the new palette, inline validation with tick, password strength meter, success stamp. **NEW**: the mascot reacts (error/ok) |
| Terms, Privacy, Runner terms | Plain legal shell | **FIX**: readable column, sticky table of contents |
| 404 / error screens | Standard | **NEW**: mascot, and a torn-ticket "Quest not found" |

### Requester
| Surface | Buttons today | Proposal |
|---|---|---|
| Dashboard hero and stats | Dark gradient card, stat tiles | **FIX**: flat paper cards, one primary action per role state (Hick's law): "Post a quest" or "Resume your quest" |
| Post quest (3 steps) | Back, Next, Confirm and post, template chips | **NEW**: progress ticket that perforates as steps complete, live ticket preview, reward slider with haptic-style ticks |
| My Requests | Cancel, Withdraw Request, Repost | **NEW**: swipe actions on mobile, undo toast after cancel |
| Live quest (requester) | Approve Purchase Cost, Confirm vendor payment, Complete, Report, Block | **FIX**: one gold action at a time, confirmation as a native dialog with the amount shown large. **NEW**: animated status stepper with follow-through |
| Rate page | Stars, comment, submit | **KEEP** `CompletionStamp`. **NEW**: stars with squash-and-stretch |

### Runner
| Surface | Buttons today | Proposal |
|---|---|---|
| Marketplace | Filters, search, quest cards, Accept | **NEW**: tap card to flip (details, requester rating), **press-and-hold to accept** with a wind-up, then stamp. Filter chips animate cards into place (already started) |
| Accept flow (abono) | Advance-cost agreement checkbox | **FIX**: a plain-language summary card: "You advance up to ₱X. You are paid back after handover." |
| Active quest | Start, Record Cost, Confirm Purchase Commitment, Mark Work Ready, Share location, Withdraw | **FIX**: only the next valid action is primary, the rest sit under "More". **NEW**: location sharing shows a live pulse on the map pin |
| Handover | QR scan, 6-digit code | **NEW**: the ticket tears along the perforation on success, ₱ count-up (keep) |
| Wallet | List of completed earnings | **NEW**: earnings count-up, receipt-style rows |

### Shared (profile, messenger, notifications)
| Surface | Today | Proposal |
|---|---|---|
| Profile hero and stats | Banner, avatar, three stats | **FIX**: avatar overlaps the banner cleanly (already fixed); stats count up once. **NEW**: a "runner card" the user can show off (trading-card look) |
| Profile menu (6 rows: Verification, Message Archive, Wallet, Safety Center, Notifications, Settings) | White list with tinted icons | **FIX**: two groups (Account, Help), badge dots for pending items |
| Edit profile dialog | Native dialog | **KEEP**; add a live preview of the card |
| Settings | Password, notification toggles | **FIX**: `Switch` gets a spring thumb; save state shown inline |
| Messenger | Conversation list + feed + composer | **NEW**: message bubbles ease in with a small overshoot, typing/sending state is instant (optimistic) |
| Notifications | Plain list | **NEW**: group by quest, swipe to clear |
| Safety Center, Report, Block | Forms and rules | **FIX**: calmer tone, reassurance copy, danger buttons only here |
| Verification | Status text | **NEW**: a 3-stop tracker (Submitted, Reviewing, Approved) |

### Admin
| Surface | Today | Proposal |
|---|---|---|
| Shell | Slate/stone, maroon-to-slate header, sidebar | **FIX**: same tokens as the app (ink + paper + one maroon accent). Keep it quieter than the student app: no motion beyond transitions |
| Settlement queue, Reports, ID checks, Audit log | Tables and detail cards | **FIX**: sticky filters, keyboard shortcuts (J/K to move, A/D to approve/decline), clear count badges. **NEW**: ID photo opens in a zoomable viewer |
| Decisions | Record decision, Approve, Decline | **FIX**: every irreversible action asks for confirmation with the consequence spelled out |

---

## 3. Palette — 60 / 30 / 10 (proposed)

**Recommended: "Paper first".** The current app is about 60% dark maroon with white cards. This flips the ratio so the content area is calm paper and maroon becomes structure.

| Share | Role | Colour | Used for |
|---|---|---|---|
| **60%** | Paper | `#F7F1E4` (warm cream), cards `#FFFDF8`, sunken `#EFE7D6` | Page background, cards, forms, lists |
| **30%** | Maroon | `#7A1F32` (main), `#5A1424` (deep), `#3A0B16` (night) | Top bar, footer, full-bleed section bands, primary buttons, hero blocks |
| **10%** | Gold | `#E0B33A` (fill), `#8A6A1F` (gold ink for text on paper) | The single most important action per screen, rewards (₱), badges, stamps |
| Text | Ink | `#1B1416` body, `#5A4E50` secondary | All text |
| Status | Semantic only | success `#1F7A4C`, danger `#B42318`, info `#245E8A` | Status badges, alerts. Never decorative |

Rules:
1. One gold element per screen is the primary action. If everything is gold, nothing is.
2. No page-level gradients, glow, or blur. Depth comes from the hard `shadow-pin` and paper layering.
3. Maroon-on-paper text is at least 9:1; gold text on paper uses the gold-ink value (not the fill).
4. Landing alternates paper and maroon bands for rhythm, which gives the "scroll story" its structure.

**Alternative: "Maroon night"** keeps the dark app, but uses flat `#2A0911` instead of the gradient, with paper cards and gold at 10%.
It is more dramatic on the landing page but harder to read outdoors in sunlight on phones, which is how students will use it. I recommend Paper first for the app and a dark landing hero.

**Admin:** 60% cool paper `#F4F4F1`, 30% ink `#1B1416`, 10% maroon for actions. Status colours stay semantic.

---

## 4. Typography pairing (proposed)

| Role | Font | Notes |
|---|---|---|
| Display | **Bricolage Grotesque** (keep) | H1–H3, big numbers. Use it on the landing H1 too (it isn't now) |
| Accent | **Instrument Serif Italic** (new, one weight) | One or two emphasised words per headline: "Turn tasks into *opportunities*". This is the editorial move used on many Awwwards sites |
| UI / body | **Hanken Grotesk** or **Instrument Sans** (replaces Inter) | Less default-looking, similar metrics, so layouts barely shift |
| Numbers / codes | **JetBrains Mono** (keep) | Rewards, handover codes, countdowns |

Rules: three weights only (400, 600, 800); display tracking `-0.02em`; body line-height 1.5; at most one serif phrase per screen.
All loaded through `next/font` with subsets and `display: swap`, so there is no layout shift.

---

## 5. Logo (proposed)

1. Redraw the mark on a **transparent background** so it works on paper, maroon and photos.
2. Simplify: ring-Q with the check, and the pin tail as one continuous stroke. Thicker strokes so it holds at 16 px.
3. Three lockups: horizontal (nav), stacked (OG image and splash), icon-only (favicon, app icon, 16–32 px).
4. Wordmark: Bricolage ExtraBold, with the final "o" of "Go" as the gold ring; "CIT-U Campus" becomes a small mono tag.
5. Motion: on first load the ring draws itself, the check ticks, and the pin drops (about 900 ms, once per session; static afterwards).
6. Replace `icon.svg`, `apple-icon.tsx`, `opengraph-image.tsx` and the manifest icons together so they stay in sync.

---

## 6. Navigation (proposed)

**Landing navbar:** transparent over the hero; on scroll it turns into a paper bar with a small shadow and shrinks from 64 px to 56 px.
Links get one shared sliding pill (`layoutId`) that follows hover and the active section. Register is the one gold button.

**App top bar (tablet and up):** solid maroon, paper-coloured links, a sliding active indicator, search (Cmd/Ctrl+K), a bell with a count and the avatar menu.
**NEW: a Requester | Runner mode switch.** Every student is both, so the dashboard shows what matches the mode (Hick's law, Jakob's law).

**Phone bottom bar:** replace the glass pill and the glowing centre button with a solid paper bar and a hard shadow.
The centre "Post" tab is a maroon ticket-shaped button with no glow. A sliding indicator moves under the active tab, unread dots appear on Quests and Profile,
and the bar slides away when scrolling down and returns on scroll up.

**Admin sidebar:** same tokens, collapsible, with counts on each queue.

---

## 7. One button system

Replace the three systems with one `Button` atom (and `ButtonLink` for navigation) used everywhere, including hero and nav CTAs.

| Variant | Use | Look |
|---|---|---|
| `primary` | The main action on most screens | Maroon, white text, hard-shadow lift |
| `accent` | The single hero action per screen | Gold, ink text, hard-shadow lift |
| `outline` | Secondary | Paper with maroon border |
| `ghost` | Tertiary and toolbar | Text only with hover wash |
| `danger` | Cancel, withdraw, block | Danger red; only after confirmation |
| `link` | Inline actions | Underline slides in on hover |

Every state is defined once: **hover** (lift 1 px), **press** (anticipation, shadow collapses, scale 0.98), **release** (small spring overshoot),
**loading** (spinner replaces the label, width stays fixed), **success** (tick for 1 s), **disabled** (flat grey, readable), **focus-visible** (gold ring).
Minimum hit area 44 px (Fitts's law). Destructive or money actions always use the confirm dialog.

---

## 8. Mapping your two images to QuestGo

**20 principles of UX and animation**
| # | Principle | Where it lands |
|---|---|---|
| 1, 3 | Squash and stretch, staging | Buttons, stamp, star rating, card drop-in |
| 2 | Anticipation | Press-and-hold to accept, button wind-up |
| 5 | Follow-through | Status stepper, toast settle, floating cards after drag |
| 7, 8 | Slow in/out, secondary action | Easing everywhere; ink bleed around the stamp |
| 9 | Snappy timing | 150–250 ms for UI, 600–900 ms only for showpiece moments |
| 13 | Fitts's law | 44 px targets, thumb-zone bottom bar, bigger hit areas on cards |
| 15 | Hick's law | One primary action per screen, mode switch |
| 16 | Miller's law | Chunk forms into 3 steps and menus into 2 groups |
| 17 | Doherty threshold | Optimistic UI, prefetch, server-loaded pages (under 400 ms feedback) |
| 18, 19 | Postel's law, Jakob's law | Forgiving inputs (phone, time), conventional nav patterns |
| 20 | Frequency of use | Frequent actions are fast and quiet; showpiece motion only for rare moments |

**10 effects that don't feel like AI slop**
| Effect | Use? | Where |
|---|---|---|
| Liquid cursor reveal | Maybe | Landing hero only, desktop, off for touch and reduced motion |
| 3D page flythrough | No | Too heavy, hurts load speed |
| Object click momentum | Yes | Cyndrick's floating cards, drag with inertia |
| Particle disintegration | Small | Dismissed notifications and the torn ticket |
| Genie scroll | No | |
| 3D product flip | Yes | Quest card flip to details |
| Hyperspace tunnel | No | |
| Clip-path reveal | Yes | Section transitions and menu (already used in the mobile menu) |
| Cylinder carousel | Yes | Testimonials |
| Agentic build | n/a | Not a UI effect |

---

## 9. Speed and "no waiting during the demo"

1. Measure first: Lighthouse and the bundle analyser on the landing page and dashboard (not done yet).
2. Server-load quest data so pages arrive filled (today they fetch in the browser after navigating, causing a skeleton on every page).
3. Optimistic UI for accept, send message and rate, with rollback on error.
4. Prefetch routes on hover and touchstart.
5. Keep the Firebase client SDK off the landing page. Lazy-load the QR scanner, the map, the command palette and the guide tour.
6. Skeletons that match the real layout, so nothing jumps.
7. `next/image` with sizes and priority on the hero; preload fonts; limit font files.
8. Animate only `transform` and `opacity`; heavy effects load after first paint; honour reduced motion.
9. Demo safety: a warm-up route to call before presenting, so nothing cold-starts on stage.

---

## 10. Phases (each ends with tsc, lint, tests, build)

| Phase | Work | Risk |
|---|---|---|
| 1. Foundation | New tokens (palette, fonts, radii, shadows), one `Button` system, remove the body gradient, delete `AuthNavbar` | Low–medium; touches many files by class name |
| 2. Logo and nav | New mark, lockups, favicons, OG image; landing navbar, app top bar, bottom bar | Low |
| 3. Landing | Hero (keeping the floating cards), pinned scroll story, band rhythm, testimonials | Medium |
| 4. Requester and runner flows | Card flip, press-and-hold accept, stepper, ticket tear, post-quest ticket | Medium |
| 5. Profile, messenger, admin | Restyle on the new tokens, admin keyboard flow | Low |
| 6. Speed pass | Items in section 9, then a real-device and slow-network pass | Medium |

## 11. Decisions needed from the team
1. Palette: **Paper first** (recommended) or **Maroon night**?
2. Fonts: add Instrument Serif Italic as the accent? Choose Hanken Grotesk or Instrument Sans for body.
3. Logo: redraw the mark (recommended) or keep the current tile and only fix the background and sizes?
4. Is the Requester | Runner mode switch wanted, or do you prefer one combined dashboard?
5. Landing: is a rebuild of the section order and copy allowed, or restyle only?
6. Which phase starts first? Recommended: 1, then 2, then 3.
