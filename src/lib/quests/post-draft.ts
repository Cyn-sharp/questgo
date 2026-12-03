// Keeps an unfinished "Post a Quest" form in this browser so a refresh or a
// stray tap on the tab bar does not wipe it. Files are never stored.

const DRAFT_KEY = "questgo:post-draft";
const PLACES_KEY = "questgo:last-places";
const MAX_AGE_MS = 3 * 24 * 60 * 60 * 1000;

type Saved<F> = { uid: string; savedAt: number; form: F; requirements: Record<string, Record<string, string>> };

function readJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: drafts are a convenience only */
  }
}

export function loadDraft<F>(uid: string): Omit<Saved<F>, "uid" | "savedAt"> | null {
  const saved = readJson<Saved<F>>(DRAFT_KEY);
  if (!saved || saved.uid !== uid || typeof saved.form !== "object" || Date.now() - saved.savedAt > MAX_AGE_MS) return null;
  return { form: saved.form, requirements: saved.requirements ?? {} };
}

export function saveDraft<F>(uid: string, form: F, requirements: Record<string, Record<string, string>>) {
  writeJson(DRAFT_KEY, { uid, savedAt: Date.now(), form, requirements } satisfies Saved<F>);
}

export function clearDraft() {
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* ignore */
  }
}

/** The pickup and meet-up spots from the last quest this person posted. */
export function loadLastPlaces(uid: string): { pickupLocation: string; meetupLocation: string } | null {
  const saved = readJson<{ uid: string; pickupLocation: string; meetupLocation: string }>(PLACES_KEY);
  return saved?.uid === uid && saved.pickupLocation && saved.meetupLocation ? saved : null;
}

export function saveLastPlaces(uid: string, pickupLocation: string, meetupLocation: string) {
  writeJson(PLACES_KEY, { uid, pickupLocation, meetupLocation });
}
