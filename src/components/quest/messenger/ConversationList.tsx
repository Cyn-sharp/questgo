import Link from "next/link";
import { MessageCircle } from "lucide-react";
import type { Quest } from "@/types/quest";
import { Avatar } from "@/components/ui/Avatar";
import { Skeleton } from "@/components/ui/Skeleton";

// Organism: the chat list beside a conversation: ongoing quests first, then recently closed ones.
export function ConversationList({ selectedId, uid, active, closed, unreadIds, loading }: {
  selectedId: string; uid: string; active: Quest[]; closed: Quest[]; unreadIds: Set<string>; loading: boolean;
}) {
  const groups = [
    { label: "Ongoing", records: active, muted: false },
    { label: "Recently closed", records: closed, muted: true },
  ];
  const empty = !active.length && !closed.length;

  return (
    <aside aria-label="Quest conversations" className="flex flex-col border-b border-line bg-cream/60 lg:border-b-0 lg:border-r">
      <div className="flex items-center justify-between border-b border-line px-4 py-4">
        <h2 className="font-display text-h3 font-bold text-dark">Chats</h2>
        <Link href="/profile/archive" className="text-sm font-semibold text-maroon hover:underline">Archive</Link>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-3">
        {loading && (
          <div aria-busy="true" aria-label="Loading conversations" className="space-y-2">
            {[0, 1, 2].map((row) => <Skeleton key={row} className="block h-14 rounded-control" />)}
          </div>
        )}
        {!loading && empty && (
          <div className="rounded-control border border-dashed border-line bg-white p-4 text-center">
            <MessageCircle className="mx-auto h-7 w-7 text-maroon/60" aria-hidden />
            <p className="mt-2 text-sm font-semibold text-dark">No conversations yet</p>
            <p className="mt-1 text-xs text-muted">Messaging unlocks once a quest is accepted.</p>
            <Link href="/quests" className="mt-3 inline-block text-sm font-semibold text-maroon underline underline-offset-2">Browse quests</Link>
          </div>
        )}

        {!loading && groups.map((group) => group.records.length > 0 && (
          <div key={group.label}>
            <p className="px-2 pb-1.5 text-2xs font-bold uppercase tracking-[0.14em] text-muted">{group.label}</p>
            <ul className="space-y-1.5">
              {group.records.map((item) => {
                const other = (item.requesterId === uid ? item.runnerName : item.requesterName) || "Participant";
                const selected = item.id === selectedId;
                const unread = unreadIds.has(item.id);
                return (
                  <li key={item.id}>
                    <Link
                      href={`/messenger?id=${encodeURIComponent(item.id)}`}
                      aria-current={selected ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-control border px-3 py-2.5 transition-colors ${
                        selected ? "border-maroon/40 bg-white shadow-pin-sm"
                        : group.muted ? "border-transparent opacity-80 hover:bg-white/70"
                        : "border-transparent bg-white/60 hover:bg-white"
                      }`}
                    >
                      <Avatar name={other} size={36} className={group.muted ? "bg-subtle" : undefined} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`truncate text-sm text-dark ${unread ? "font-bold" : "font-semibold"}`}>{other}</span>
                          {unread && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-danger" aria-label="Unread" />}
                        </div>
                        <p className="truncate text-xs text-muted">{item.title}</p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </aside>
  );
}
