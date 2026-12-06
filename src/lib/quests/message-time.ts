// Labels for chat messages: the time under a bubble and the day divider.
type Stamp = { toDate?: () => Date } | null | undefined;

export function messageTime(ts: Stamp) {
  if (!ts?.toDate) return "Sending…";
  return ts.toDate().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function messageDay(ts: Stamp, now = new Date()) {
  if (!ts?.toDate) return "Today";
  const day = ts.toDate();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (day.toDateString() === now.toDateString()) return "Today";
  if (day.toDateString() === yesterday.toDateString()) return "Yesterday";
  return day.toLocaleDateString([], { month: "short", day: "numeric", year: day.getFullYear() !== now.getFullYear() ? "numeric" : undefined });
}
