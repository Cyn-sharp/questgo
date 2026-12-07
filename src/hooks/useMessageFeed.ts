"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { collection, getDocs, limit, onSnapshot, orderBy, query, startAfter, type QueryDocumentSnapshot, type Timestamp } from "firebase/firestore";
import { db } from "@/lib/auth/firebase";
import { LIVE_LIMIT, PAGE_SIZE, mayHaveOlder, mergeMessages } from "@/lib/quests/messagePaging";

export type Message = { id: string; senderId: string; text: string; createdAt?: Timestamp; snapshot: QueryDocumentSnapshot };
const toMessage = (record: QueryDocumentSnapshot) => ({ ...record.data(), id: record.id, snapshot: record }) as Message;

// The messages of one quest chat: the latest ones live, older pages on demand.
// Also keeps the scroll position: stays at the bottom for new messages, and
// holds still when an older page is added above.
export function useMessageFeed(questId: string, key: string, enabled: boolean) {
  const [feed, setFeed] = useState<{ key: string; messages: Message[]; hasOlder: boolean; error?: string }>();
  const [olderLoading, setOlderLoading] = useState(false);
  const [olderError, setOlderError] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const nearBottom = useRef(true);
  const anchor = useRef<{ height: number; top: number }>(null);
  const activeKey = useRef(key);

  useEffect(() => { activeKey.current = key; }, [key]);

  useEffect(() => {
    if (!enabled) return;
    return onSnapshot(query(collection(db, "quests", questId, "messages"), orderBy("createdAt", "desc"), limit(LIVE_LIMIT)), (snapshot) => {
      const incoming = snapshot.docs.map(toMessage);
      setFeed((previous) => previous?.key === key
        ? { key, messages: mergeMessages(previous.messages, incoming), hasOlder: previous.hasOlder }
        : { key, messages: mergeMessages([], incoming), hasOlder: mayHaveOlder(snapshot.size, LIVE_LIMIT) });
    }, () => setFeed({ key, messages: [], hasOlder: false, error: "Unable to load messages. Check your connection and refresh to retry." }));
  }, [questId, enabled, key]);

  useLayoutEffect(() => {
    const element = scroller.current;
    if (!element) return;
    if (anchor.current) {
      element.scrollTop = anchor.current.top + element.scrollHeight - anchor.current.height;
      anchor.current = null;
    } else if (nearBottom.current) {
      element.scrollTo({ top: element.scrollHeight, behavior: "smooth" });
    }
  }, [feed]);

  async function loadOlder() {
    const oldest = feed?.key === key ? feed.messages[0] : undefined;
    if (!oldest || olderLoading) return;
    setOlderLoading(true);
    setOlderError("");
    try {
      const page = await getDocs(query(collection(db, "quests", questId, "messages"), orderBy("createdAt", "desc"), startAfter(oldest.snapshot), limit(PAGE_SIZE)));
      if (activeKey.current !== key) return;
      const element = scroller.current;
      if (element && page.size) anchor.current = { height: element.scrollHeight, top: element.scrollTop };
      setFeed((previous) => previous?.key === key ? { ...previous, messages: mergeMessages(previous.messages, page.docs.map(toMessage)), hasOlder: mayHaveOlder(page.size, PAGE_SIZE) } : previous);
    } catch {
      setOlderError("Unable to load older messages. Try again.");
    } finally {
      setOlderLoading(false);
    }
  }

  const onScroll = () => {
    const element = scroller.current;
    if (element) nearBottom.current = element.scrollHeight - element.scrollTop - element.clientHeight < 100;
  };
  const stickToBottom = () => { nearBottom.current = true; };
  // When the chat first appears its messages may already be loaded: start at the newest one.
  const attachScroller = useCallback((node: HTMLDivElement | null) => {
    scroller.current = node;
    if (node) node.scrollTop = node.scrollHeight;
  }, []);

  return {
    current: feed?.key === key ? feed : undefined,
    olderLoading, olderError, loadOlder,
    scroller: attachScroller, onScroll, stickToBottom,
  };
}
