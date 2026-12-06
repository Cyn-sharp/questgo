"use client";

import { useEffect, useState } from "react";
import { collection, doc, onSnapshot, query, where, orderBy, limit, Timestamp } from "firebase/firestore";
import { db } from "@/lib/auth/firebase";
import { useAuth } from "@/hooks/useAuth";
import type { Quest } from "@/types/quest";

export function useQuest(id: string) {
  const { user, isLoading: authLoading } = useAuth();
  const key = `${user?.uid}:${id}`;
  const [state, setState] = useState<{ key: string; quest: Quest | null; error: string }>();
  useEffect(() => {
    if (!user || !id) return;
    return onSnapshot(doc(db, "quests", id), (snapshot) => {
      setState({ key, quest: snapshot.exists() ? { ...snapshot.data(), id: snapshot.id } as Quest : null, error: "" });
    }, () => setState({ key, quest: null, error: "Unable to load this quest. Check your connection and account access." }));
  }, [user, id, key]);
  return { user, quest: state?.key === key ? state.quest : null,
    loading: authLoading || Boolean(user && id && state?.key !== key),
    error: !id ? "Select a quest from My Quests or Find Quests." : state?.key === key ? state.error : "" };
}

export function useMyQuests() {
  const { user, isLoading: authLoading } = useAuth();
  const [state, setState] = useState<{ uid: string; posted?: Quest[]; running?: Quest[]; error?: string }>();
  useEffect(() => {
    if (!user) return;
    const uid = user.uid;
    const stops = ([ ["requesterId", "posted"], ["questRunnerId", "running"] ] as const).map(([field, role]) =>
      onSnapshot(query(collection(db, "quests"), where(field, "==", uid)), (snapshot) => {
        const records = snapshot.docs.map((record) => ({ ...record.data(), id: record.id }) as Quest);
        setState((current) => ({ ...(current?.uid === uid ? current : { uid }), [role]: records }));
      }, () => setState((current) => ({ ...(current?.uid === uid ? current : { uid }), error: "Unable to load your quests. Refresh to retry." }))),
    );
    return () => stops.forEach((stop) => stop());
  }, [user]);
  const current = state?.uid === user?.uid ? state : undefined;
  return { user, posted: current?.posted ?? [], running: current?.running ?? [], error: current?.error,
    loading: authLoading || Boolean(user && !current?.error && (!current?.posted || !current?.running)) };
}

export function useQuestClock() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

export type RunnerLocation = { lat: number; lng: number; accuracy: number; updatedAt: number };

// Live runner position for a quest's participants; null when not sharing.
export function useRunnerLocation(questId: string, enabled: boolean) {
  const key = `${questId}:${enabled}`;
  const [state, setState] = useState<{ key: string; location: RunnerLocation | null }>();
  useEffect(() => {
    if (!enabled) return;
    return onSnapshot(doc(db, "quests", questId, "tracking", "runner"), (snapshot) => {
      const data = snapshot.data();
      setState({ key, location: data ? { lat: data.lat, lng: data.lng, accuracy: data.accuracy ?? 0, updatedAt: data.updatedAt?.toMillis?.() ?? 0 } : null });
    }, () => setState({ key, location: null }));
  }, [questId, enabled, key]);
  return enabled && state?.key === key ? state.location : null;
}

export type BlockedUser = { id: string; blockedName: string };

export function useBlockedUsers() {
  const { user } = useAuth();
  const [state, setState] = useState<{ uid: string; records: BlockedUser[] }>();
  useEffect(() => {
    if (!user) return;
    return onSnapshot(collection(db, "users", user.uid, "blocks"), (snapshot) => {
      setState({ uid: user.uid, records: snapshot.docs.map((record) => ({ id: record.id, blockedName: String(record.data().blockedName || "QuestGo User") })) });
    }, () => setState({ uid: user.uid, records: [] }));
  }, [user]);
  return state?.uid === user?.uid ? state?.records ?? [] : [];
}

export function useAvailableQuests() {
  const { user, isLoading: authLoading } = useAuth();
  const blocked = useBlockedUsers();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<{ uid: string; records: Quest[]; error: boolean }>();
  useEffect(() => {
    if (!user) return;
    // Only open, unexpired quests, soonest-expiring first, capped so a busy campus cannot flood the phone.
    return onSnapshot(query(collection(db, "quests"), where("status", "==", "available"), where("expiresAt", ">", Timestamp.now()), orderBy("expiresAt"), limit(50)), (snapshot) => {
      setState({ uid: user.uid, records: snapshot.docs.map((record) => ({ ...record.data(), id: record.id }) as Quest), error: false });
    }, () => setState({ uid: user.uid, records: [], error: true }));
  }, [user, attempt]);
  const current = state?.uid === user?.uid ? state : undefined;
  const hidden = new Set(blocked.map((entry) => entry.id));
  // Your own quest is not an offer to you: it lives under My Quests, not on the board of quests to take.
  return { records: (current?.records ?? []).filter((quest) => !hidden.has(quest.requesterId) && quest.requesterId !== user?.uid), isLoading: authLoading || Boolean(user && !current),
    hasError: current?.error ?? false, retry: () => setAttempt((value) => value + 1) };
}

// Notifications need ongoing work and recent closures, not the entire quest history.
export function useNotificationQuests() {
  const { user, isLoading } = useAuth();
  const [state, setState] = useState<{ uid: string; groups: Record<string, Quest[]>; errors: Record<string, string> }>();
  useEffect(() => {
    if (!user) return;
    const uid = user.uid;
    const stops = ["requesterId", "questRunnerId"].flatMap((field) => [false, true].map((closed) => {
      const key = field + closed;
      const source = query(
        collection(db, "quests"),
        where(field, "==", uid),
        where("status", "in", closed ? ["completed", "cancelled"] : ["accepted", "in_progress", "settlement"]),
        ...(closed ? [orderBy("updatedAt", "desc"), limit(3)] : []),
      );
      return onSnapshot(
        source,
        (snapshot) => setState((current) => {
          const prev = current?.uid === uid ? current : { uid, groups: {}, errors: {} };
          const nextErrors = { ...prev.errors };
          delete nextErrors[key];
          return {
            uid,
            groups: { ...prev.groups, [key]: snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id }) as Quest) },
            errors: nextErrors,
          };
        }),
        () => setState((current) => {
          const prev = current?.uid === uid ? current : { uid, groups: {}, errors: {} };
          return {
            uid,
            groups: { ...prev.groups, [key]: prev.groups[key] ?? [] },
            errors: { ...prev.errors, [key]: "Unable to load quest updates." },
          };
        }),
      );
    }));
    return () => stops.forEach((stop) => stop());
  }, [user]);
  const current = state?.uid === user?.uid ? state : undefined;
  const settledCount = current ? Object.keys(current.groups).length : 0;
  const firstError = current ? Object.values(current.errors)[0] : undefined;
  return {
    posted: [...(current?.groups.requesterIdfalse || []), ...(current?.groups.requesterIdtrue || [])],
    running: [...(current?.groups.questRunnerIdfalse || []), ...(current?.groups.questRunnerIdtrue || [])],
    loading: isLoading || settledCount < 4,
    error: firstError,
  };
}