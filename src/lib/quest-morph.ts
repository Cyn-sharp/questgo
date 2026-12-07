// Hands the clicked quest's id to the route fallback. The detail page is dynamic, so
// Next first shows (dashboard)/loading.tsx; if that fallback carries the same
// view-transition name as the clicked card, the card morphs open straight away
// instead of waiting for the page. Cleared when the quest page mounts.
let pending: string | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;

export function holdQuestMorph(id: string) {
  pending = id;
  clearTimeout(timer);
  timer = setTimeout(() => { pending = null; }, 8000);
}

export function pendingQuestMorph() {
  return pending;
}

export function releaseQuestMorph() {
  pending = null;
  clearTimeout(timer);
}
