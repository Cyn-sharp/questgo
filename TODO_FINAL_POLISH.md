# QuestGo — Final Polish & Production Readiness Checklist

> Audit date: 2026-12-03 · Scope: full codebase (182 files, ~15.8k lines), Firestore/Storage rules, Vercel config.
> Every item below was traced in the code. Line numbers are approximate — search the quoted symbol if they drift.
> Format per item: **target** · **Why** · **Done when** (acceptance criteria).

---

## ▶ RESUME HERE — progress log (updated 2026-12-06, Phase 6 built, waiting for Sean to commit)

**To continue, tell Claude:** "Continue TODO_FINAL_POLISH.md from the progress log." Branches: Phases 1–4 are pushed as `phase-1-4-polish`; Phases 5 and 6 are on `phase-5-visual` (made from it). `dev` is protected, so use a PR.

**Rules from the owner (keep following them):** no "AI template" look; keep replies short; ask before long multi-step jobs; Windows + PowerShell/Git Bash, files use CRLF (use the Edit tool, no Python installed).
**Before every commit run:** `npx tsc --noEmit`, `npm run lint`, `npm test` (137 tests), `npm run build`. Firestore changes: also `npm run test:workflow` (needs Java 21; 15 tests).

| Phase | State | Commit |
|---|---|---|
| 1 Security & transactions | ✅ Done | `d42b2ea` |
| 2 Mobile & responsiveness | ✅ Done | `71cb11a` |
| 3 Convenience & workflow | ✅ Done | `bb1881c` |
| 4 Resilience, speed, refactor | ✅ Core done and verified (emulator tests 15/15). Leftovers below. | `c87f91a`, `349159b` |
| 5 Typography & visual system | ✅ Done. Direction approved by Sean 2026-12-06. Emulator tests 15/15. | `a2a4692` |
| 6 Motion & wow-factor | ✅ Built; checks pass (129 unit, 15/15 emulator). View Transitions skipped (see below). Needs a look in a browser. | (Phase 6 commit) |

### ▶ NEXT STEP: release prep
All six phases are built. Left: the Phase 4 leftovers (optional), the owner's manual steps below, a check on a real phone, then a PR into `dev`.

### Phase 6 — what was built
- **Motion setup:** `MotionProvider` (`src/components/providers/`) wraps the app in `LazyMotion` (`domMax`, loaded lazily, `strict`) and `MotionConfig reducedMotion="user"`. Every framer component is `m.*` now; a plain `motion.*` will throw under `strict`. The hero float and the mascot bob stop under reduced motion.
- **Transform/opacity only:** the mobile menu opens with `clipPath` and no longer animates height; AuthPromoPanel no longer animates its background colour. All `transition-all` became `transition-surface` (a `@utility` in `globals.css` that names the properties, including Tailwind v4's own `translate`/`scale`).
- **Feedback:** `FeedbackProvider` gives `useConfirm()` (a native `<dialog>` paper card, replacing every `window.confirm`) and `useToast()` (up to 3, swipe to dismiss, errors stay 7 s). Toasts for post, accept/start/handover actions, rate, profile save, block and recovery. Settings, wallet and messenger load with skeletons.
- **Metadata:** `metadataBase` (APP_URL → Vercel production URL → localhost), title template, OG/Twitter tags; `opengraph-image.tsx` (pinned notice + Kit, 1200×630), `apple-icon.tsx`, `manifest.ts`.
- **Demo moments:** `MascotEmpty` for the empty marketplace, messenger and bell; marketplace cards slide into place when filters change; `CompletionStamp` on the rate page (a "Completed" ink stamp and a ₱ count-up: "You earned" or "Reward paid") replaces the planned coin burst; Ctrl/Cmd+K `CommandPalette` (pages plus your 6 latest quests, active ones first), also opened by the search button in the header from `lg` width up.
- **Skipped: View Transitions.** Quest pages load their data in the browser after navigating, so there is nothing on the new page to morph into yet. It needs server-loaded quest data first.

### Phase 5 — what was built (so Phase 6 can reuse it)
- **Fonts** (`layout.tsx`): Bricolage Grotesque = `font-display`, Inter = `font-sans`, JetBrains Mono = `font-mono`. The `font-outfit`/`font-inter` aliases are gone.
- **Type scale** (`globals.css` `@theme`): `text-2xs` (11px minimum), `text-ui` (13), `text-md` (15), fluid `text-h3`/`text-h2`/`text-h1`/`text-display`. No `text-[Npx]` left.
- **Colours:** added `surface-2`, `line`, `maroon-wash`, `success(-bg)`, `danger(-bg)`; renamed `gold-light` → `gold-deep`. 16 arbitrary hex classes left (decorative gold gradients, a few tints).
- **Shadows/radii:** `shadow-xs/sm/md/lg/brand`, plus `shadow-pin` / `shadow-pin-sm` (hard offset, the noticeboard look); `rounded-control`, `rounded-card`. One arbitrary shadow left on purpose: the 9999px spotlight in `GuideTour`.
- **Atoms:** `Button`, `Card`, `Badge` and the `.btn-primary/.btn-outline/.card-surface/.badge-gold` classes restyled (printed tag, pinned paper); new `Money` atom (mono digits, small raised ₱) used for rewards, totals and stats; countdowns and the handover code are mono too.
- **Quest cards** (dashboard + marketplace): ticket stubs (`.ticket`, `.perforation` tear line); they lift on hover instead of turning maroon.
- **Live quest:** `QuestStatusStepper` (logic in `src/lib/quests/stepper.ts`, tested) and `KeyValueGrid` molecules.
- **Contrast:** every item in the Phase 5 table fixed; disabled buttons are flat grey with readable text.
- Also carried over: marketplace search label, Escape closes Edit Profile, hidden ID file inputs out of the Tab order.
- **Needs a look on a real device** (not checked in a browser by the AI): the tear-line notches assume the dark maroon page behind the cards.

### Phase 4 leftovers (optional, lower value, regression risk)
- 🟡 Form atoms: `src/components/ui/Input.tsx` now has `Field`, `Input`, `PasswordInput`, `Select`, `Textarea`, `FormNotice` (label/hint/error wired with aria-describedby; optional `leading` icon). ✅ Login, Register, Reset, Forgot, post-quest, rate, settings, report form and profile edit use them; recovery and handover fields use `fieldBox()`. Only admin keeps its own controls.
- ✅ Split the big components. post-quest 698 → 257 (steps in `src/components/quest/post/`, rules in `src/lib/quests/post-form.ts`, tested); profile 592 → 136 (`src/components/profile/`: hero, stats, menu, native-dialog edit); QuestMessenger 450 → 146 (`useMessageFeed` hook, `src/components/quest/messenger/`, day/time labels in `src/lib/quests/message-time.ts`, tested). Only RegisterForm is left just over 400 (403).
- ✅ `Avatar` draws initials locally; the dicebear.com fallback (it received students' names) is gone.
- ✅ Parallax via CSS variables: `useMouseParallax` writes `--px`/`--py` on the section; no re-render per mouse frame.
- Firestore TTL on `rateLimits.expiresAt` (a console setting the owner must do).
- Skipped on purpose: `lastMessageAt` in `send()` (the code already reads the latest message cheaply).
- Tick the Phase 4 boxes below when finished.

### Final sweep (done)
- No raw Tailwind palette colours (red/gray/green/amber/stone/sky…) left outside admin: 86 mapped to tokens (`danger`, `success`, `muted`, `surface-2`, `line`, `parchment`, `gold-*`). Admin keeps its slate console look on purpose.
- No arbitrary hex colours left outside admin (was 8).
- `StatusBadge` uses tokens: waiting = gold, accepted = maroon wash, in progress = solid maroon, settlement = danger, completed = success, closed = grey.
- Old glass cards (`border-white/40 shadow-lg`) became the pinned-paper card on error/404/verification/profile sub-pages, marketplace and matching skeletons.
- The rate page used its own copy of `ScrollReveal`; it now uses the shared one.

### Manual steps for the owner (not done by code)
- `firebase deploy --only firestore:rules` (Phase 1 rules are not live until then).
- Vercel → Storage → Create → Blob → connect to the project, then redeploy.
- GitHub repo → Settings → Secrets: add `APP_URL` and `CRON_SECRET` for the 15-minute job.
- Remove `NEXT_PUBLIC_ALLOW_TEST_GMAIL` in Vercel when Gmail testing ends.
- Push `phase-5-visual` and open a PR to `dev` when ready (after `phase-1-4-polish` is merged, or base the PR on it).

---

## Executive Summary

### Health Score

| Area | Score | Notes |
|---|---|---|
| Security & data integrity | **7 / 10** | Server-side transactions are solid; Firestore read rules and the handover code are the real holes. |
| Production reliability | **6 / 10** | No error boundaries, fragile once-a-day cron, file storage not provisioned. |
| Speed & performance | **6 / 10** | Forced 2.5 s skeletons, React Compiler off, heavy libs loaded eagerly. |
| Mobile & responsiveness | **6.5 / 10** | Admin console is great on mobile; iOS zoom, missing viewport/safe-area, overlapping floating buttons. |
| User convenience | **6.5 / 10** | Good smart defaults; draft loss, re-login after verify, redundant payment confirms. |
| Architecture (Atomic) | **5 / 10** | UI atoms exist but are barely used; four QuestCard copies; 3 god components > 400 lines. |
| Visual system & typography | **6 / 10** | Well-reasoned colour tokens, but 222 arbitrary hex values, 17 ad-hoc font sizes, several contrast failures. |
| Motion & "wow" | **6 / 10** | Nice skeletons and tap springs; no reduced-motion for Framer, native `confirm()` dialogs, no toasts. |
| **Overall** | **6.2 / 10** | A real, well-guarded product underneath — the gap to "portfolio-grade" is mostly polish and consistency. |

### What's already strong (credit where due)
- **All quest mutations run through Admin SDK transactions**; client writes to `quests/*` are denied. Accept, double-complete, double-rating and double-report are race-safe.
- **Input whitelisting** in `validateQuest` (no client-controlled status/identity/timestamps), reward bounds, 16 KB body cap, magic-byte file checks.
- **Serverless-safe rate limiting** (Firestore-backed, not in-memory) on messages and location.
- **Suspension/revocation enforced on every request** (`verifyIdToken(…, true)` / `verifySessionCookie(…, true)`); admin actions audit-logged in the same transaction.
- **Admin console is mobile-ready** (tables → cards below `lg`, 44 px controls).
- **Post-quest smart defaults**: ₱30 reward, meet-up time pre-rounded, per-category details kept, focus-first-error, double-submit ref.
- **Fonts via `next/font`**, all images via `next/image`, tone-matched skeletons with reduced-motion fallback, hover effects gated to hover-capable devices.

### Highest-leverage moves (do these first)
1. Lock down `firestore.rules` quest reads + rate-limit the handover backup code (Phase 1).
2. Decide on file storage (Vercel Blob recommended) or hide the Printing category (Phase 1).
3. Add `viewport` export + 16 px inputs + error/404 pages (Phases 2 & 4).
4. Drop the forced 2.5 s skeleton and enable the React Compiler — instant perceived speed-up (Phase 4).
5. Save post-quest drafts and skip re-login after email verification (Phase 3).

---

## Phase 1 — Critical Bugs, Security & Transaction Integrity (Must-Fix Before Demo)

- [x] **[High] Handover backup code can be brute-forced by the runner**
  - **Target:** `src/lib/quests/service.ts` (`complete-by-qr`, ~L76-89; code generated ~L48), `src/app/api/quests/[id]/route.ts`
  - **Problem:** The 6-digit `shortCode` is checked with no attempt counter and the action route has no rate limit. A runner who has marked work ready can loop ~900k codes and self-complete the quest (setting `paymentReceivedAt`) without the requester ever showing the QR.
  - **Repro:** As runner on an `in_progress` quest with `completionRequestedAt`, POST `{action:"complete-by-qr", paymentConfirmed:true, shortCode:N}` for N = 100000…999999.
  - **Fix:** Store `attempts` on `quests/{id}/private/handover` inside the transaction; after 5 failures refuse the short code (QR token only) and/or open an issue. Add `limiter.hit(uid, "quest-action", 60, 10 * 60_000)` to the action route.
  - **Why:** Lets one party complete a paid transaction unilaterally — the single worst integrity bug.
  - **Done when:** 6th wrong code returns 429/423; correct code afterwards is refused; emulator test covers it.

- [x] **[High] Any verified Firebase account can read every quest (incl. disputes)**
  - **Target:** `firestore.rules` (~L72 `allow read: if verified();`)
  - **Problem:** `verified()` checks only `email_verified` — not the CIT-U domain, ID approval, or participation. Anyone can sign up with the public API key and read names, locations, meet-up points, issue reasons, expense evidence and settlement notes for **all** quests.
  - **Repro:** `createUserWithEmailAndPassword(x@yahoo.com)` → verify → `getDocs(collection(db, "quests"))`.
  - **Fix:**
    ```
    allow read: if allowedDomain() && (
      resource.data.status == "available"
      || resource.data.requesterId == request.auth.uid
      || resource.data.get("questRunnerId", "") == request.auth.uid
    );
    ```
    where `allowedDomain()` matches `@cit.edu` (plus gmail while testing). Longer term, move dispute fields into a participant-only subdocument.
  - **Why:** Privacy leak of student names/locations; instructors will check rules.
  - **Done when:** Rules emulator: non-participant can't read a non-available quest; non-CIT-U token can't list quests; existing client queries still work (they already filter by status or participant).

- [x] **[High] Runner can hoard every available quest**
  - **Target:** `src/lib/quests/policy.ts` (accept, ~L77-82), `src/lib/quests/service.ts`, `vercel.json`
  - **Problem:** `accept` doesn't check whether the runner already holds an active quest, and stale quests are only released by the daily cron (up to ~26 h). Requester's only exits need runner cooperation or a 10-min escalation.
  - **Fix:** Add `runnerLocks/{uid}` (mirror `requesterLocks`) read in the accept transaction; rate-limit accepts; let the requester cancel an `accepted`-but-not-started quest after N minutes.
  - **Why:** One bad actor can freeze the whole marketplace during a demo.
  - **Done when:** Second concurrent accept by the same runner → 409; parallel-accept test leaves exactly one accepted quest.

- [x] **[High] Printing quests always fail in production — and Printing is the default category**
  - **Target:** `src/lib/quests/storage.ts`, `src/app/api/quests/route.ts` (~L41-44), `src/app/api/quests/[id]/file/route.ts`, `src/app/(dashboard)/post-quest/page.tsx` (~L104 default), `src/lib/quests/policy.ts` (~L39)
  - **Problem:** Firebase Storage isn't provisioned (Spark plan). The bucket guard never fires (falls back to `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`), so users fill the form, upload 3 MB, then get a 503 mentioning Firebase internals.
  - **Fix (choose one):**
    - **Recommended:** migrate to **Vercel Blob** (private, server-side `put`/`get`/`del`) behind the same `files` interface in `src/lib/quests/api.ts`.
    - **Interim:** `PRINTING_UPLOADS_ENABLED` flag → hide Printing, default the form to Pickup, reject server-side *before* reading the body with a friendly message.
  - **Why:** A default flow that always errors is the first thing a reviewer will hit.
  - **Done when:** Either Printing is not selectable with a clear message, or upload → participant download → 7-day cleanup works end-to-end on Vercel.
  - **Status:** ✅ Code done (`printFiles` in `src/lib/quests/storage.ts`, default category now Pickup). ⏳ Create the Blob store in Vercel to switch it on.

- [x] **[Medium] `NEXT_PUBLIC_ALLOW_TEST_GMAIL=true` in production**
  - **Target:** Vercel env vars; `src/lib/auth/email-policy.ts`
  - **Fix:** Remove in Vercel → redeploy (it's inlined at build time). Optionally convert to a server-only var.
  - **Why:** Opens sign-up to any Gmail account; combined with the rules issue above, anyone can read quests.
  - **Done when:** Gmail sign-up on production shows `EMAIL_POLICY_MESSAGE`.
  - **Status:** ⏳ Manual step in Vercel — do this once testing with Gmail is over.

- [x] **[Low] Logout doesn't revoke the session** — ⏸ *Deferred on purpose*
  - **Decision (Phase 1):** `revokeRefreshTokens` signs the user out on **every** device, which conflicts with the convenience-first goal. Revisit with a per-session denylist if needed.
  - **Target:** `src/app/api/auth/logout/route.ts`
  - **Fix:** Verify the cookie, call `adminAuth.revokeRefreshTokens(uid)`, then clear it. Consider a 1-2 day session instead of 5.
  - **Why:** A copied cookie stays valid for 5 days after logout.
  - **Done when:** An old cookie fails `verifySessionCookie(…, true)` after logout.

- [x] **[Low] Payload validation gaps**
  - **Target:** `src/app/api/auth/register/route.ts` (~L29, skips `validateProfile`), `firestore.rules` (~L55-66, `profilePhotoUrl` any string), `src/app/api/admin/quests/route.ts` (~L30, untrimmed note), `src/lib/quests/service.ts` (~L118, unbounded `reason`)
  - **Fix:** Reuse `validateProfile`; require `https://` + max length for `profilePhotoUrl` in rules; trim + clip reasons/notes to 1000 chars.
  - **Done when:** Emulator/API tests reject 1-char names, non-https photo URLs, and 10 KB reasons.

---

## Phase 2 — Full Cross-Device Responsiveness & Mobile Ergonomics

- [x] **[High] Add a `viewport` export (safe areas currently resolve to 0)**
  - **Target:** `src/app/layout.tsx`; `src/components/layout/AppShell.tsx` (`pb-28`); `DashboardBottomNav.tsx` (~L42)
  - **Fix:**
    ```ts
    export const viewport = {
      width: "device-width", initialScale: 1, viewportFit: "cover",
      interactiveWidget: "resizes-content", themeColor: "#4f101d",
    };
    ```
    and `main` → `pb-[calc(7rem+env(safe-area-inset-bottom))]`.
  - **Why:** Without `viewport-fit=cover`, `env(safe-area-inset-*)` is 0 — bottom nav sits on the iPhone home indicator.
  - **Done when:** On an iPhone with a home indicator, the nav clears it and the last content row is fully visible.

- [x] **[High] iOS Safari zooms on every input focus**
  - **Target:** `post-quest/page.tsx` (`inputClass`, ~L145-150), `QuestMessenger.tsx` (composer), `RegisterForm.tsx`, `LoginForm.tsx`, `QuestsMarketplace.tsx` (search), `HandoverQr.tsx` (code input)
  - **Fix:** One global rule in `globals.css`:
    ```css
    @media (pointer: coarse) { input, select, textarea { font-size: 16px; } }
    ```
    (or `text-base sm:text-sm` on each field).
  - **Why:** Zoom-on-focus breaks layout and feels broken on the most common student phone.
  - **Done when:** No zoom on focus at 375 px in iOS Safari.

- [x] **[High] Floating "Messages" button covers the chat Send button**
  - **Target:** `src/components/quest/QuestNotifications.tsx` (~L216, `fixed right-4 bottom-28`), `QuestMessenger.tsx` (~L295 height calc)
  - **Fix:** Hide the dock when `usePathname().startsWith("/messenger")`. On mobile chat threads also hide `DashboardBottomNav` and use `h-[calc(100dvh-4rem)]`.
  - **Done when:** Send is fully tappable on load at 320-430 px.

- [x] **[Medium] Tap targets under 44 px**
  - **Target:** `QuestsMarketplace.tsx` (category pills `py-1.5`, "View Quest" `py-2`, native checkbox), `HandoverQr.tsx` (checkboxes), `QuestMessenger.tsx` (back `h-9 w-9`, "Open Quest"), `NotificationBell.tsx` ("Clear all" `py-1`), `QuestNotifications.tsx` (close `p-1.5`), `Navbar.tsx` (avatar link), `GuideTour.tsx` (Skip/Back/Next)
  - **Fix:** `min-h-11` (+ `min-w-11` for icon buttons); checkboxes `h-5 w-5 accent-maroon` inside `min-h-11` labels (pattern already used in post-quest ~L594); make the whole quest card a link (`relative` card + `after:absolute after:inset-0` link).
  - **Done when:** Every interactive element ≥ 44×44 px at 375 px (check with DevTools "Show rulers"/Lighthouse tap-target audit).

- [x] **[Medium] Sticky navbar / summary may not stick (verify on device)**
  - **Target:** `src/app/globals.css` (~L50, L56: `overflow-x: hidden` on both `html` and `body`)
  - **Fix:** Use `overflow-x: clip` instead.
  - **Why:** `hidden` on both turns `body` into a scroll container, which breaks `position: sticky` (`Navbar.tsx` sticky header, post-quest `lg:sticky` summary).
  - **Done when:** Navbar stays pinned at all widths; post-quest summary stays pinned ≥ 1024 px; no horizontal scroll at 320 px.

- [x] **[Medium] Two floating launchers crowd the dashboard on mobile**
  - **Target:** `GuideTour.tsx` (~L160, Kit launcher `bottom-28 left-4`), `QuestNotifications.tsx` (Messages `bottom-28 right-4`)
  - **Fix:** Show Messages only when `unreadCount > 0` (or move to header on mobile); collapse the Kit launcher once the tour is completed.
  - **Status:** Messages hides on phones unless there is something new; the guide launcher is 44 px on phones. Hidden entirely on Messenger.
  - **Done when:** At 375 px, no card text is covered at the end of the scroll.

- [x] **[Medium] Primary quest action buried below the fold**
  - **Target:** `src/components/quest/LiveQuest.tsx` (~L105-112)
  - **Fix:** On mobile, a sticky action bar (`fixed inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] md:static`) showing the single primary action from `questNextStep`.
  - **Done when:** Accept / Start / Mark Ready is visible without scrolling at 375×667.

- [x] **[Low] Use `dvh` everywhere**
  - **Target:** `post-quest/page.tsx` review dialog (~L328 `max-h-[88vh]`) — grep for `vh]` and `h-screen`.
  - **Done when:** `grep -rn "vh\]\|h-screen" src` returns only intentional uses.

- [x] **[Low] Wrong tab highlighted on `/quests/active`**
  - **Target:** `DashboardBottomNav.tsx` (~L34, `startsWith("/quests")`)
  - **Fix:** Exclude `/quests/active` and `/quests/activity` from the Find match.
  - **Done when:** The correct tab is active on every route.

---

## Phase 3 — Customer Convenience & Workflow Streamlining

- [x] **[High] Post-quest form is lost on refresh/navigation**
  - **Target:** `src/app/(dashboard)/post-quest/page.tsx` (`form`, `requirementsByCategory` state ~L174-181; submit ~L259)
  - **Fix:** Debounced (500 ms) save to `localStorage["questgo:draft:" + uid]`; restore in the lazy `useState` initializer; clear on successful post; "Draft restored · Discard" banner; "Re-attach your file" hint. Remember last pickup/meet-up as defaults instead of `PICKUP_LOCATIONS[0]`.
  - **Why:** A 7-section form wiped by one mis-tap on the bottom nav is the biggest frustration in the app.
  - **Done when:** Fill 4 sections → reload → all fields (except file) return; draft cleared after posting.

- [x] **[High] Re-login required right after email verification**
  - **Target:** `src/components/auth/VerificationPending.tsx` (~L28 `router.replace("/login?verified=1")`, ~L65 sign-out)
  - **Fix:** When `emailVerified` flips true, POST the ID token to `/api/auth/session` (same as `LoginForm`) and `router.replace("/dashboard")`; fall back to `/login` only on failure.
  - **Done when:** Register → click email link → land on dashboard without retyping a password.

- [x] **[High] Chat keyboard closes after every message**
  - **Target:** `src/components/quest/QuestMessenger.tsx` (~L421 `disabled={sending}` on the input)
  - **Fix:** Keep the input enabled (the `send()` guard already prevents duplicates); clear the draft optimistically and `inputRef.current?.focus()` in `finally`. Consider a textarea with Enter-to-send / Shift+Enter newline.
  - **Done when:** Three messages can be sent in a row on mobile without the keyboard dropping.

- [x] **[High] Terms/Privacy links wipe the registration form (incl. ID photo)**
  - **Target:** `src/components/auth/RegisterForm.tsx` (~L360, L367 `href="/terms"`, `href="/privacy"`)
  - **Fix:** `target="_blank" rel="noopener noreferrer"`, or open in a dialog.
  - **Done when:** Tap Terms → return → all fields and the selected photo are intact.

- [x] **[High] Runner confirms payment two or three times**
  - **Target:** `src/components/quest/QuestRecovery.tsx` (~L23 `window.confirm`, ~L37 acknowledge button), `src/components/quest/HandoverQr.tsx` (~L177-180 checkbox)
  - **Fix:** Hide the acknowledge button whenever `HandoverQr` is shown (`completionRequestedAt && in_progress`); the scanner checkbox is the single confirmation the server needs.
  - **Done when:** From "work ready" to completion the runner confirms payment exactly once.

- [x] **[Medium] Login forgets where the user was going**
  - **Target:** `src/app/(dashboard)/layout.tsx` (~L9 `redirect("/login")`), `LoginForm.tsx` (~L179 `router.push("/dashboard")`)
  - **Fix:** `redirect("/login?next=" + encodeURIComponent(path))`; honour `next` (same-origin paths only) after login and verification.
  - **Done when:** Logged out → open a quest link → log in → land on that quest.

- [x] **[Medium] Unapproved runners discover the ID block only after tapping Accept**
  - **Target:** `LiveQuest.tsx` (~L106); reuse `src/hooks/useIdStatus.ts`
  - **Fix:** If not approved, render a disabled Accept with "ID pending — we'll notify you" and a link to `/profile/verification`.
  - **Done when:** A pending user never hits a server rejection by tapping Accept.
  - **Status:** Done. Note: the hint reads the student's ID status only, so an admin account without an approved ID also sees it (admins accept quests rarely; the server still lets them).

- [x] **[Medium] Dead-end error screens**
  - **Target:** `LiveQuest.tsx` (~L46, L48), `post-quest/page.tsx` (~L279)
  - **Fix:** Shared `ErrorCard` molecule with Retry (`router.refresh()`) + Back link (≥ 44 px).
  - **Done when:** Every error state offers at least one recovery action.

- [x] **[Medium] Register form reveals errors one at a time**
  - **Target:** `RegisterForm.tsx` (~L112-140 sequential early returns → single `formMessage`)
  - **Fix:** Validate all fields at once; inline error under each field with `aria-invalid` + `aria-describedby`; focus the first invalid (same as post-quest).
  - **Done when:** Submitting an empty form flags every invalid field at once.

- [x] **[Medium] Location sharing stops when the runner opens chat**
  - **Target:** `src/components/quest/RunnerMap.tsx` (~L115, L138), `LiveQuest.tsx` (~L110 link to Messenger)
  - **Fix:** Embed a compact messenger drawer in the quest page, or lift the geolocation watch into a provider that survives route changes.
  - **Done when:** Location keeps updating while the runner chats.
  - **Status:** Done with a provider in the dashboard layout; a green "Sharing location · Stop" pill shows on other pages. Stops on Stop, leaving the signed-in area, or when the server answers 403/404 (quest ended).

- [x] **[Low] Small friction fixes**
  - Post-quest shows the same error up to 3× (`page.tsx` ~L364, L635, L701) → keep only the summary at L364.
  - Category hidden until the title is "meaningful" (`page.tsx` ~L402) → show it from the start.
  - Back link always says "Back to My Quests" (`LiveQuest.tsx` ~L65) → `router.back()` when history exists.
  - "Clear all" notifications has no undo (`NotificationBell.tsx` ~L91) → 5 s undo toast.
  - Runner isn't prompted to rate after QR completion (`HandoverQr.tsx` ~L128) → redirect to `/requests/rate`.
  - Requester's handover QR has no retry if fetch fails (`HandoverQr.tsx` ~L46) → Retry button.
  - **Done when:** Each item verified manually on mobile.

---

## Phase 4 — Production Resilience, Speed & Atomic Refactoring

### Resilience
- [x] **[High] No error boundaries or branded 404**
  - **Target:** `src/app/` — add `global-error.tsx`, `not-found.tsx`, `(dashboard)/error.tsx`, `(admin)/error.tsx`, `(dashboard)/loading.tsx` (reuse `PageSkeletons`). Check Next 16 prop signatures in `node_modules/next/dist/docs/`.
  - **Why:** Any thrown render error currently shows the default Next screen — a "white screen of death" in a demo.
  - **Done when:** `/nope` shows the branded 404 (mascot `public/mascot/pose-think.png`); a forced throw in a dashboard page shows a card with "Try again".

- [x] **[Medium] Cron is fragile and too infrequent**
  - **Target:** `src/app/api/cron/expire-quests/route.ts` (~L13-15), `src/lib/quests/service.ts` (`expireStale`/`abandonStale`/`cleanAttachments`), `vercel.json`
  - **Fix:** Separate try/catch per job with per-job status; loop batches until a short page or time budget; store `lastMessageAt` on the quest in `send()` to remove the N+1 in `abandonStale`; add an external 15-min trigger (GitHub Actions / cron-job.org with the Bearer secret) since Hobby crons are daily.
  - **Done when:** A failure in one job doesn't skip the others; stale quests are abandoned within ~2 h 15 m.

- [x] **[Medium] Missing rate limits / body caps**
  - **Target:** `src/app/api/student-id/route.ts`, `src/app/api/auth/register/route.ts`, `src/app/api/auth/session/route.ts`, `src/app/api/quests/[id]/route.ts`, `src/app/api/quests/[id]/location/route.ts` (DELETE)
  - **Fix:** `limiter.hit` (e.g. student-id 5/day, register/session 20/h, quest actions 60/10 min); use `readBody` (16 KB cap) instead of raw `request.json()`.
  - **Done when:** 6th ID upload in a day → 429.

- [x] **[Low] Config & header hygiene**
  - **Target:** `.env.example` (add `FIREBASE_STORAGE_BUCKET`), `next.config.ts` (remove stale ngrok/LAN `allowedDevOrigins` or move to env; add `headers()` with `X-Frame-Options`, `Referrer-Policy`, `Strict-Transport-Security`, a basic CSP), Firestore TTL policy on `rateLimits.expiresAt`.
  - **Done when:** `.env.example` covers every `process.env` key; security headers present in responses.

### Speed
- [x] **[Critical] Every skeleton is forced on screen for ≥ 2.5 s**
  - **Target:** `src/hooks/useMinimumLoading.ts` (`SKELETON_MIN_MS = 2500`), used in `AvailableQuests.tsx`, `CurrentQuest.tsx`, `DashboardStats.tsx`, post-quest, profile, activity
  - **Note:** This was set deliberately (to show off the skeletons), but it makes every page feel slow.
  - **Fix:** Replace with a deferred pattern: show skeleton only if loading > ~200 ms, then keep it ≥ ~400 ms to avoid flicker (`useDeferredLoading(isLoading, { delay: 200, minVisible: 400 })`).
  - **Done when:** Cached pages render content in < 300 ms with no skeleton flash.

- [x] **[Critical] React Compiler installed but not enabled**
  - **Target:** `next.config.ts` (no `reactCompiler: true`; `babel-plugin-react-compiler` is in devDeps)
  - **Fix:** Add `reactCompiler: true` (see `node_modules/next/dist/docs/` → reactCompiler). Run `npm run build` + tests after.
  - **Done when:** React DevTools shows "Memo ✨" badges; hero parallax re-renders only moving cards.

- [x] **[High] Heavy libraries loaded eagerly**
  - **Target:** `LiveQuest.tsx` (~L16-17 static imports of `RunnerMap`, `HandoverQr`), `HandoverQr.tsx` (`html5-qrcode`, `qrcode`), `AppShell.tsx` (~L3 `GuideTour` on every page)
  - **Fix:** `next/dynamic(..., { ssr: false, loading: Skeleton })` for `HandoverQr`, `RunnerMap`, `GuideTour`; inside `HandoverQr`, `await import("html5-qrcode")` only when Scan is pressed.
  - **Done when:** Build output shows lower first-load JS for `/quests/active`; `html5-qrcode` in its own chunk.

- [x] **[Medium] Unbounded real-time listeners and full-collection reads**
  - **Target:** `src/hooks/useQuests.ts` (~L31, L89), `QuestNotifications.tsx` (~L133, duplicate `available` listener), `src/lib/db/quests.ts` (~L72-92, L168-204: `getCompletedQuestsCount`, `getQuestEarnings`, `getAvailableQuestsCount`)
  - **Fix:** `where("expiresAt", ">", now)`, `orderBy("expiresAt")`, `limit(50)` (index exists); share one listener via context; use `getCountFromServer`/`sum` aggregates (as `getProfileQuestStats` already does); paginate history.
  - **Done when:** Dashboard performs no full-collection `getDocs`; available listener capped at 50.

- [x] **[Medium] Quest-create transaction reads the requester's entire history**
  - **Target:** `src/lib/quests/service.ts` (~L38, repost ~L222)
  - **Fix:** `where("status", "in", ["available", "accepted", "in_progress"]).limit(5)` or rely on `requesterLocks` alone.
  - **Done when:** Reads per create are constant regardless of history size.

- [x] **[Medium] Mouse parallax re-renders whole sections every frame**
  - **Target:** `HeroSection.tsx` (~L141-163, hand-rolled copy without reduced-motion guard), `src/hooks/useMouseParallax.ts`, `HowItWorks`, `TrustSection`, `FinalCta`
  - **Fix:** Write CSS variables (`el.style.setProperty("--mx", x)`) and use `transform: translate3d(calc(var(--mx) * 8px), …)` — no React state. Make `HeroSection` use the hook.
  - **Done when:** React profiler shows 0 commits while moving the mouse over the hero; reduced-motion users see static cards.

### Atomic refactoring
- [x] **[High] Four QuestCard implementations (one dead)**
  - **Target:** `src/components/quest/QuestCard.tsx` (unused), `src/app/(dashboard)/dashboard/QuestCard.tsx`, inline `QuestCard` in `QuestsMarketplace.tsx` (~L136), `src/components/landing/QuestCard.tsx` (static mock — keep)
  - **Fix:** Delete the dead file; one organism `components/quest/QuestCard.tsx` typed on `Quest` with `variant: "compact" | "marketplace"`, built from molecules `QuestPrice`, `QuestMeta`, `CategoryBadge`.
  - **Done when:** Only one app QuestCard definition remains.

- [x] **[High] Atoms exist but aren't used**
  - **Target:** `src/components/ui/` (`Badge` 0 imports, `Input` 0, `Card` 1, `Button` 7 vs ~60 raw `<button>`s), `globals.css` (~L118-160 `.btn-primary`/`.card-surface`/`.badge-gold` duplicates); password+eye field written 4× (`LoginForm`, `RegisterForm`, `ResetPasswordForm` ×2)
  - **Fix:** Standardise on atoms: `Button` (`variant`, `loading`, `asChild/href`), `Field` (label/hint/error/`aria-describedby`), `Input`, `PasswordInput`, `Select` (replaces 8 hand-built `ChevronDown` overlays in post-quest). Remove the CSS helper classes.
  - **Done when:** No `btn-primary` in TSX; auth and post-quest forms use `Field`/`Input`/`PasswordInput`.

- [x] **[High] God components**
  - **Targets & splits:**
    - `post-quest/page.tsx` (712 lines) → `useQuestForm()` hook + `QuestDetailsStep`, `RewardStep`, `FundingStep`, `LocationStep`, `ScheduleStep`, `QuestSummaryAside`.
    - `profile/page.tsx` (620) → `useProfile()` + `ProfileHeader`, `ProfileStats`, `ProfileMenu`, `EditProfileForm`.
    - `QuestNotifications.tsx` (316) → `NotificationsProvider` (data), `MessagesDock` (UI), generic `Toaster`.
    - `QuestMessenger.tsx` (441) → `useQuestThread(id)` + `MessageBubble`, `DayDivider`, `Composer`.
  - **Done when:** None of these files exceeds ~250 lines; hooks contain no JSX.

- [x] **[High] `ScrollReveal` duplicated 3×**
  - **Target:** local copies in `post-quest/page.tsx` (~L41), `profile/page.tsx` (~L42), `QuestsMarketplace.tsx` (~L25) vs `components/ui/ScrollReveal.tsx`
  - **Fix:** Import the shared atom; add a `threshold` prop.
  - **Done when:** One IntersectionObserver reveal implementation.

- [x] **[Medium] Dead/undefined markup**
  - **Target:** `HeroSection.tsx` (~L180-186 `.particles`, ~L229 `btn-glow` — undefined classes; ~L226, L247 `<a href="/login">` instead of `Link`; mock card initials "MJ" vs name "Abejo C.")
  - **Done when:** Every class used is defined; internal links use `next/link`.

---

## Phase 5 — Typography, Contrast & Visual System Upgrade

- [x] **[High] Establish a type scale + font pairing**
  - **Target:** `src/app/layout.tsx` (fonts), `src/app/globals.css` (`@theme`)
  - **Current:** Inter + Outfit; 17 arbitrary sizes (`text-[12px]`×29, `[15px]`×27, `[13px]`×20, `[9px]`, `[11.5px]` …), `text-xs` ×238, duplicate aliases (`font-outfit`/`font-display`, `font-inter`/`font-sans`), no mono, only 10 `clamp()`s.
  - **Recommended pairing (all `next/font/google`):** **Bricolage Grotesque** (display — expressive, collegiate, pairs with maroon/gold) · **Inter** (body/UI — keep) · **JetBrains Mono** (₱ amounts, countdowns, codes, IDs).
  - **Tokens:**
    ```css
    @theme {
      --font-display: var(--font-bricolage), ui-sans-serif, system-ui;
      --font-mono: var(--font-jetbrains), ui-monospace;
      --text-caption: 0.75rem;  --text-caption--line-height: 1rem;
      --text-body-sm: 0.875rem; --text-body-sm--line-height: 1.375rem;
      --text-body: 1rem;        --text-body--line-height: 1.6;
      --text-h3: clamp(1.125rem, 1rem + .5vw, 1.375rem);
      --text-h2: clamp(1.5rem, 1.1rem + 1.6vw, 2.25rem);  --text-h2--letter-spacing: -0.02em;
      --text-h1: clamp(2rem, 1.2rem + 3.5vw, 4rem);        --text-h1--line-height: 1.05; --text-h1--letter-spacing: -0.035em;
      --text-display: clamp(2.5rem, 1.5rem + 5vw, 5.5rem);
    }
    ```
  - Use `font-mono tabular-nums` for every `₱` value; 11 px minimum (`NotificationBell.tsx` `text-[9px]`, `StudentIdCheck.tsx` `text-[10px]`).
  - **Done when:** `grep -c "text-\[[0-9]"` → 0; headings use `text-h1…h3`; one alias per font.

- [x] **[High] Fix measured WCAG contrast failures**

  | Pair | Ratio | Location | Fix |
  |---|---|---|---|
  | Inactive bottom-nav label `text-muted/50` on `bg-white/90` | ~2.6:1 | `DashboardBottomNav.tsx` ~L228 | full `text-muted`; show active via weight + colour |
  | Nav icon `text-muted/55` | 2.87:1 | `DashboardBottomNav.tsx` ~L210 | ≥ `text-muted/80` |
  | Form icons `text-muted/45` | 2.30:1 | `post-quest/page.tsx` ~L385, 406, 429, 524, 542 | ≥ `text-muted/80` or `--color-field` |
  | `#c9a227` / `#D2A02A` on white | ~2.4:1 | `NotificationSettings.tsx` ~L50, 179, 187 | `text-gold-ink` |
  | `#b08b1e` on parchment | ~2.8:1 | `NotificationSettings.tsx` ~L84 | `text-gold-ink` |
  | `text-subtle` (#d8d3cc) meaningful icons | 1.49:1 | `dashboard/QuestCard.tsx` ~L82-91, `profile/page.tsx` ~L464, 499 | `text-muted/80` |
  | Disabled button (opacity .6) white on maroon | 3.56:1 | `globals.css` ~L110 | `bg-subtle text-muted` instead of opacity |

  - Also rename `--color-gold-light: #8a6a1f` (it's *darker* than gold) → `--color-gold-deep`, and replace the 8 raw `text-[#8a6a1f]`.
  - **Done when:** axe / Lighthouse report 0 contrast issues on `/dashboard`, `/post-quest`, `/notifications`.

- [x] **[Medium] Tokenise colours, shadows, radii**
  - **Target:** `globals.css` + call sites (222 arbitrary hex classes; 92 arbitrary `shadow-[…]`; stray `rounded-[10px]`, `[32px]`, `[40px]`; off-palette slate/stone/gray/emerald in admin, wallet, LiveQuest)
  - **Fix:**
    ```css
    --color-surface-2: #f4f2ef; --color-line: #e8e7e3;
    --color-success: #1f7a4c; --color-success-bg: #eefbf3;
    --color-danger: #b42318;  --color-danger-bg: #fdecec;
    --shadow-xs: 0 1px 2px rgb(22 20 20/.06);  --shadow-sm: 0 2px 8px rgb(22 20 20/.06);
    --shadow-md: 0 8px 24px rgb(22 20 20/.12); --shadow-lg: 0 20px 60px rgb(0 0 0/.3);
    --shadow-brand: 0 8px 18px rgb(122 31 50/.18);
    --radius-control: .75rem; --radius-card: 1rem;
    ```
    Replace `[#4a4340]`→`muted`, `[#7a1f32]`→`maroon`, etc.
  - **Done when:** < 20 arbitrary hex values remain; every shadow uses a token.

- [x] **[Medium] Live quest screen looks unstyled**
  - **Target:** `src/components/quest/LiveQuest.tsx` (~L70-100: plain-text status chain, `text-gray-600`, bare `<dl>`)
  - **Fix:** `QuestStatusStepper` molecule (5 nodes, animated fill), `KeyValueGrid` molecule, mono countdown chip.
  - **Done when:** The active-quest page matches the dashboard's visual quality — this is the core demo screen.

---

## Phase 6 — Awwwards-Caliber Motion & Portfolio "Wow-Factor" Polish

- [x] **[High] Respect reduced motion in Framer Motion; slim the bundle**
  - **Target:** root layout / providers; framer used in 6 files (`Navbar`, `SafetyChecklist`, `AuthPromoPanel`, `DashboardBottomNav`, …)
  - **Fix:** Wrap the app in `<MotionConfig reducedMotion="user">`; use `LazyMotion features={domAnimation}` + `m.*` (~25 kB saved on landing). Turn the hero `@keyframes float` off (not 0.01 ms) under `prefers-reduced-motion`.
  - **Done when:** With OS "reduce motion" on, nothing translates or springs.

- [x] **[Medium] Animate only transform/opacity**
  - **Target:** `Navbar.tsx` (~L113-115 `height: 0 → "auto"`), `AuthPromoPanel.tsx` (~L44-47 `layout` + `backgroundColor`), 47 `transition-all` (incl. `Button` atom)
  - **Fix:** Menu via `grid-template-rows: 0fr → 1fr` or `clipPath`/`scaleY` + opacity; cross-fade stacked backgrounds via opacity; `transition-[transform,box-shadow,background-color]`.
  - **Done when:** DevTools Performance shows no Layout events during menu/tab animations; 60 fps on a mid-range phone.

- [x] **[Medium] Replace native dialogs and bare "Loading…" with branded UI**
  - **Target:** `window.confirm` in `LiveQuest.tsx` (~L59-60), `SafetyActions.tsx` (~L29), `QuestRecovery.tsx` (~L23); toast in `QuestNotifications.tsx` (~L303, no animation); `Loading…` in `profile/settings/page.tsx` (~L20), `profile/wallet/page.tsx` (~L39)
  - **Fix:** `ConfirmDialog` organism (`<dialog>` + spring scale); `Toaster` + `useToast()` (success/error/info, AnimatePresence slide-in, swipe-dismiss) for post/accept/rate/save; skeletons instead of text.
  - **Done when:** No `window.confirm` in user flows; every mutation gives toast feedback.

- [x] **[Medium] Metadata & social preview**
  - **Target:** `src/app/layout.tsx` (~L20-23), add `src/app/opengraph-image.tsx`, `apple-icon`, manifest
  - **Fix:** `metadataBase: new URL("https://questgo.vercel.app")`, `title: { template: "%s · QuestGo", default: "QuestGo" }`, OG image via `ImageResponse` (maroon gradient + mascot + headline).
  - **Done when:** Sharing the link on Messenger/LinkedIn/X shows a branded 1200×630 card.

- [x] **[Low] High-ROI demo moments**
  1. ~~**View Transitions**~~ (skipped: quest data loads in the browser, nothing to morph into) from quest card → `/quests/viewquest` with React `<ViewTransition name={`quest-${id}`}>` (see `node_modules/next/dist/docs/01-app/02-guides/view-transitions.md`).
  2. **Cmd/Ctrl+K command palette**: Post quest, Go to active quest, Messenger, recent quests, Settings.
  3. **Mascot empty states** (poses already in `public/mascot/`, via `next/image`): marketplace empty (`QuestsMarketplace.tsx` ~L323, 351), no messages (`QuestMessenger.tsx` ~L151), no notifications (`NotificationBell.tsx` ~L99).
  4. **Gold-coin burst + ₱ count-up** (built as an ink "Completed" stamp + count-up on the rate page, which every handover leads to) on handover completion and after rating.
  5. **Staggered `layout` reorder** of marketplace cards when filters change.
  - **Done when:** Each feature works at 375 px and 1440 px, respects reduced motion, and adds no CLS.

---

## Suggested order of work

| Sprint | Items | Est. |
|---|---|---|
| **Before demo (must)** | Phase 1 all · viewport export · 16 px inputs · error/404 pages · skeleton delay · React Compiler | 1–2 days |
| **Polish pass** | Phase 3 High items · tap targets · Messages dock · contrast fixes · reduced motion | 2–3 days |
| **Refactor & system** | QuestCard/atoms consolidation · god-component splits · type scale & tokens | 3–5 days |
| **Wow** | Toasts + ConfirmDialog · LiveQuest stepper · View Transitions · Cmd+K · OG image | 2–3 days |

> After each sprint: `npm run build`, `npm test`, `npm run test:workflow`, and a manual pass at 320 / 390 / 768 / 1440 px.
