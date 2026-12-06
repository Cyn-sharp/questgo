# QuestGo — Full System Sweep Report

Date: 2026-12-06 · Branch: DEPLOYMENT-FINALIZATION
Scope: database rules, server transactions, API routes, cron jobs, build/test health, hydration error.
Deployment readiness: **7.5/10** (about 8.5/10 once the "Before launch" list is done).

Note: I had no browser tool, so no two-phone click-through was done. The two-account emulator
tests (requester + runner) were the closest check, and they cover the server and database only.
A manual layout and touch pass on a deployed preview is still needed.

---

## 1. Check results

| Check | Result |
|---|---|
| `npx tsc --noEmit` | Clean |
| `npm run lint` | Clean |
| `npm test` | 137 / 137 pass |
| `npm run test:workflow` (Firestore emulator, needs Java 21) | 15 / 15 pass |
| `npm run build` | Succeeds |

The emulator tests cover: post, accept, start, handover by QR and by backup code, rating, cancellation,
settlement, printing upload, chat, blocks, reports, suspension, location sharing, notification privacy,
double-accept races and the 2-active-quest cap. All Firestore indexes the queries need are present in `firestore.indexes.json`.

---

## 2. Hydration error — FIXED (uncommitted)

**Error:** server HTML had `jsx-6b10bf55583767bc` classes on `FloatingCard`; the client render did not.

**Cause:** `FloatingCard` in `src/components/landing/HeroSection.tsx` used a `<style jsx>` block. Scoped
class names from styled-jsx did not match between server and client.

**Fix applied:**
- Moved the `.glass-shine` and `glass-sweep` CSS to `src/app/globals.css` as plain global rules.
- Removed the `<style jsx>` block from `HeroSection.tsx`.

**To verify:** reload `/` with the console open and confirm there is no hydration warning.

---

## 3. Findings and fixes

### Medium

**M1. Firestore rules let any verified Gmail account read open quests**
- Where: `firestore.rules`, `campusAccount()` regex `@(cit[.]edu|gmail[.]com)$`.
- Problem: the server blocks Gmail unless `NEXT_PUBLIC_ALLOW_TEST_GMAIL=true`, but the rules never check that flag.
  In production, a Gmail user could read open quests (title, location, meet-up point, requester name, reward) directly.
- Fix: change the regex to `@cit[.]edu$` before production. Keep a separate rules file or a manual edit for test deployments.
  Re-run `npm run test:workflow` afterwards, because the emulator tests may sign in with Gmail accounts.

**M2. Expiry and cleanup depend on a GitHub Action that can silently do nothing**
- Where: `vercel.json` (daily cron), `.github/workflows/quest-maintenance.yml` (every 15 minutes).
- Problem: if the `APP_URL` or `CRON_SECRET` repo secrets are missing, the workflow prints "skipping" and exits 0.
  Expired quests then stay `status: available`, and abandoned quests stay stuck, for up to 24 hours.
  The UI hides expired quests, but history, counts and the "active quest" lock can lag.
- Fixes:
  - Set both secrets and confirm the workflow run is green after the first deploy.
  - Make the workflow `exit 1` when the secrets are missing so the failure is visible.
  - Or move to a host with sub-hour cron (Cloud Scheduler, or Vercel Pro).

### Low

**L1. Cron processes work one transaction at a time**
- Where: `src/lib/quests/service.ts`, `expireStale`, `abandonStale`, `cleanAttachments`.
- Problem: up to 200 expiries, 100 abandonments and 5 pages of attachments run sequentially in one request.
  A big backlog could hit the serverless timeout.
- Fix: lower the per-run limits, batch with `Promise.all` in small groups (about 10), or set `maxDuration` on the route.
  A 15-minute schedule keeps backlogs small, so this is only a risk after an outage.

**L2. Runner "leave" cancels instead of reopening the quest**
- Where: `src/lib/quests/recovery.ts`, `action === "leave"`.
- Problem: when a runner leaves before committing work, the quest becomes `cancelled`. The requester must repost it.
- Fix (product decision): return the quest to `available` with a fresh `expiresAt` and clear `questRunnerId`. Keep an event log entry.
  Keep `cancelled` if money or items are involved.

**L3. Expired quests keep `status: available` until the sweep**
- Problem: the same lag as M2. Counts and rule reads treat the quest as open.
- Fix: the client queries already filter by `expiresAt > now`. Optionally add `expiresAt > request.time` to the quest read rule
  for the `available` branch.

**L4. No TTL on `rateLimits`**
- Fix: in the Firebase console, add a TTL policy on collection `rateLimits`, field `expiresAt`.

**L5. No `proxy.ts` / middleware for route protection**
- Problem: page protection lives in layouts only (`(dashboard)/layout.tsx` calls `currentSession()`). APIs verify tokens themselves,
  so this is safe today, but a new page outside those layouts would be unprotected by default.
- Fix: add a Next.js `proxy.ts` that redirects unauthenticated requests for `/dashboard`, `/quests`, `/requests`, `/profile`,
  `/messenger`, `/notifications`, `/post-quest`, `/safety` and `/admin`. Check `node_modules/next/dist/docs/` first,
  because this Next.js version has breaking changes.

**L6. UI not checked on a real device**
- Ticket tear-line notches assume a dark maroon page behind the cards.
- The Phase 6 motion work (toasts, command palette, completion stamp) has not been seen in a browser.

---

## 4. Before launch checklist

1. Remove Gmail from `firestore.rules` and leave `NEXT_PUBLIC_ALLOW_TEST_GMAIL` unset (M1).
2. Set env vars in Vercel: all `NEXT_PUBLIC_FIREBASE_*`, `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`,
   `CRON_SECRET`, `BLOB_READ_WRITE_TOKEN` (printing files), and `APP_URL`.
3. Add the GitHub repo secrets `APP_URL` and `CRON_SECRET`, run the workflow once by hand, and confirm it is green (M2).
4. Deploy the rules and indexes: `firebase deploy --only firestore:rules,firestore:indexes,storage`.
5. Add the TTL policy on `rateLimits.expiresAt` (L4).
6. Create the first admin with `scripts/set-admin.mjs`.
7. Do one two-phone pass on a deployed preview (one requester, one runner), using real phones or browser device mode:
   register, verify email, ID approval, post, accept, chat, handover, rate, cancel, expire.
8. Commit the hydration fix (section 2) and re-run `tsc`, `lint`, `npm test`, `npm run build` and `npm run test:workflow`.

---

## 5. Suggested order of work

1. UI/UX pass (current focus) and the real-device check (L6).
2. M1 and M2 before any public deployment.
3. L2 (reopen on runner leave), L5 (proxy), then L1, L3 and L4 as time allows.
