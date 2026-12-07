"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, MessageCircle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useQuest } from "@/hooks/useQuests";
import { useMinimumLoading } from "@/hooks/useMinimumLoading";
import { useMessageFeed } from "@/hooks/useMessageFeed";
import type { Quest } from "@/types/quest";
import { MessengerSkeleton } from "@/components/skeletons/PageSkeletons";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { MascotEmpty } from "@/components/ui/MascotEmpty";
import { Skeleton } from "@/components/ui/Skeleton";
import { useQuestNotifications } from "./QuestNotifications";
import { StatusBadge } from "./StatusBadge";
import { ConversationList } from "./messenger/ConversationList";
import { MessageList } from "./messenger/MessageList";
import { MessageComposer } from "./messenger/MessageComposer";

const frame = "grid overflow-hidden rounded-card border-[1.5px] border-edge bg-card shadow-pin";

export function QuestMessenger({ id }: { id: string }) {
  const { user } = useAuth();
  const { activeConversations, closedConversations, unreadIds, conversationsLoading, openChat } = useQuestNotifications();
  const list = (selectedId: string) => (
    <ConversationList selectedId={selectedId} uid={user?.uid ?? ""} active={activeConversations} closed={closedConversations} unreadIds={unreadIds} loading={conversationsLoading} />
  );

  if (!id) {
    return (
      <div className="page-container max-w-5xl py-6">
        <div className={`${frame} min-h-[70dvh] lg:grid-cols-[320px_1fr]`}>
          {list("")}
          <div className="hidden flex-col items-center justify-center p-10 text-center lg:flex">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-parchment text-maroon-ink">
              <MessageCircle size={26} aria-hidden />
            </div>
            <h1 className="mt-4 font-display text-h3 font-bold text-dark">Select a conversation</h1>
            <p className="mt-2 max-w-sm text-sm text-muted">Choose an ongoing or recent quest chat on the left to message your requester or runner.</p>
          </div>
        </div>
      </div>
    );
  }

  return <Conversation id={id} openChat={openChat} sidebar={list(id)} />;
}

function Conversation({ id, openChat, sidebar }: { id: string; openChat: (id: string | null) => void; sidebar: React.ReactNode }) {
  const { user, quest, loading, error } = useQuest(id);
  const participant = Boolean(user && quest && (quest.requesterId === user.uid || quest.questRunnerId === user.uid));
  const readable = participant && Boolean(quest && ["accepted", "in_progress", "settlement", "completed", "cancelled"].includes(quest.status));
  const key = `${user?.uid}:${id}`;
  const { current, olderLoading, olderError, loadOlder, scroller, onScroll, stickToBottom } = useMessageFeed(id, key, readable);
  const loaded = Boolean(current && !current.error);

  // While this chat is open its messages count as read.
  useEffect(() => {
    if (!readable || !loaded) return;
    openChat(id);
    return () => openChat(null);
  }, [id, readable, loaded, openChat]);

  const showSkeleton = useMinimumLoading(loading || (readable && !current)) && !error;
  if (showSkeleton) return <MessengerSkeleton />;

  if (error || !readable || !quest) {
    return (
      <div className="page-container max-w-xl py-10">
        <div className="card-surface p-6 text-center">
          <p role="alert" className="text-sm font-semibold text-danger">
            {error || "Messaging opens after acceptance and is private to the requester and assigned runner."}
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <Link href="/messenger" className="btn-outline">All chats</Link>
            <Link href="/requests" className="btn-primary">My quests</Link>
          </div>
        </div>
      </div>
    );
  }

  return <ChatView quest={quest} uid={user?.uid} sidebar={sidebar} feed={{ current, olderLoading, olderError, loadOlder, scroller, onScroll, stickToBottom }} />;
}

function ChatView({ quest, uid, sidebar, feed }: { quest: Quest; uid?: string; sidebar: React.ReactNode; feed: ReturnType<typeof useMessageFeed> }) {
  const { current, olderLoading, olderError, loadOlder, scroller, onScroll, stickToBottom } = feed;
  const isRequester = quest.requesterId === uid;
  const other = (isRequester ? quest.runnerName : quest.requesterName) || (isRequester ? "Assigned Runner" : "Requester");

  return (
    <div className="page-container max-w-5xl py-4 sm:py-6">
      <div className={`${frame} lg:grid-cols-[300px_1fr]`}>
        <div className="hidden lg:block">{sidebar}</div>

        <section className="flex h-[calc(100dvh-13rem-env(safe-area-inset-bottom))] min-h-[380px] flex-col md:h-[72dvh]">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-card px-4 py-3.5 sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <Link href="/messenger" aria-label="All conversations" className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control border border-line text-dark hover:bg-surface-2 lg:hidden">
                <ArrowLeft size={18} aria-hidden />
              </Link>
              <Avatar name={other} size={36} />
              <div className="min-w-0">
                <h1 className="truncate font-display text-md font-bold text-dark sm:text-lg">{other}</h1>
                <p className="truncate text-xs text-muted">{quest.title}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={quest.status} />
              <Link href={`/quests/active?id=${encodeURIComponent(quest.id)}`} className="inline-flex min-h-11 items-center gap-1 rounded-control border border-line px-3 text-sm font-semibold text-maroon-ink hover:bg-cream">
                Open quest <ExternalLink size={13} aria-hidden />
              </Link>
            </div>
          </header>

          <div ref={scroller} onScroll={onScroll} role="log" aria-label="Quest messages" aria-live="polite" className="flex-1 space-y-3 overflow-y-auto bg-cream/40 px-4 py-4 sm:px-5">
            {current?.hasOlder && !current.error && (
              <div className="text-center">
                {olderError && <p role="alert" className="mb-2 text-sm font-medium text-danger">{olderError}</p>}
                <Button type="button" variant="outline" size="sm" onClick={loadOlder} disabled={olderLoading}>
                  {olderLoading ? "Loading older messages…" : "Load older messages"}
                </Button>
              </div>
            )}
            {!current && (
              <div aria-busy="true" aria-label="Loading messages" className="space-y-3 py-2">
                {["w-2/3", "ml-auto w-1/2", "w-3/5"].map((width) => <Skeleton key={width} className={`block h-10 rounded-card ${width}`} />)}
              </div>
            )}
            {current?.error && <p role="alert" className="rounded-control bg-danger-bg p-3 text-sm text-danger">{current.error}</p>}
            {current && !current.error && !current.messages.length && (
              <div className="card-surface mx-auto my-6 max-w-sm">
                <MascotEmpty pose="wave" size={96} title="Say hello" description={<>Confirm pickup instructions, the meet-up spot ({quest.meetUpPoint}) and timing here.</>} />
              </div>
            )}
            {current && <MessageList messages={current.messages} uid={uid} otherName={other} />}
          </div>

          <MessageComposer questId={quest.id} status={quest.status} rateLabel={`Rate ${isRequester ? "runner" : "requester"}`} onSent={stickToBottom} />
        </section>
      </div>
    </div>
  );
}
