import {
  collection,
  doc,
  getDoc,
  getDocs,
  getAggregateFromServer,
  getCountFromServer,
  count,
  sum,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
} from "firebase/firestore";

import { auth, db } from "@/lib/auth/firebase";
import type { Quest } from "@/types/quest";

import { questRequest } from "@/lib/quests/client";

const questsCollection = collection(db, "quests");

export async function getProfileQuestStats(userId: string) {
  const [posted, completed] = await Promise.all([
    getCountFromServer(query(questsCollection, where("requesterId", "==", userId))),
    getAggregateFromServer(query(questsCollection, where("questRunnerId", "==", userId), where("status", "==", "completed")), { completed: count(), earnings: sum("reward") }),
  ]);
  return { posted: posted.data().count, completed: completed.data().completed, earnings: completed.data().earnings };
}

function getTimestampMillis(value: unknown): number | null {
  if (value instanceof Timestamp) return value.toMillis();
  if (
    value &&
    typeof value === "object" &&
    "toDate" in value &&
    typeof value.toDate === "function"
  ) {
    const date = (value as { toDate: () => Date }).toDate();
    return date instanceof Date && !Number.isNaN(date.getTime())
      ? date.getTime()
      : null;
  }
  return null;
}

export async function createQuest(
  questData: Omit<
    Quest,
    | "id"
    | "requesterId"
    | "createdAt"
    | "expiresAt"
    | "status"
    | "acceptedAt"
    | "completedAt"
  >,
  file?: File,
) {
  let result: { id?: string };
  if (file) {
    const user = auth.currentUser;
    if (!user) throw new Error("Please log in again.");
    const body = new FormData(); body.set("quest", JSON.stringify(questData)); body.set("file", file);
    const response = await fetch("/api/quests", { method: "POST", headers: { Authorization: `Bearer ${await user.getIdToken()}` }, body });
    result = await response.json();
    if (!response.ok) throw new Error((result as { message?: string }).message || "Unable to upload and post this quest.");
  } else result = await questRequest("", questData);
  if (!result.id) throw new Error("The server did not return the new quest.");
  return result.id;
}

export async function getAvailableQuests(): Promise<Quest[]> {
  // Unexpired open quests only, soonest-expiring first, capped at 50.
  const q = query(
    questsCollection,
    where("status", "==", "available"),
    where("expiresAt", ">", Timestamp.now()),
    orderBy("expiresAt"),
    limit(50),
  );

  const snapshot = await getDocs(q);

  const now = Date.now();

  const quests = snapshot.docs.map((document) => ({
    id: document.id,
    ...document.data(),
  })) as Quest[];

  return quests
    .filter((quest) => {
      const expiresAt = getTimestampMillis(quest.expiresAt);
      return quest.status === "available" && expiresAt !== null && expiresAt > now;
    }) as Quest[];
}

export function getQuestExpirationMillis(quest: Quest): number | null {
  return getTimestampMillis(quest.expiresAt);
}

export async function getQuestById(
  questId: string,
): Promise<Quest | null> {
  const questRef = doc(db, "quests", questId);

  const snapshot = await getDoc(questRef);

  if (!snapshot.exists()) {
    return null;
  }

  return {
    id: snapshot.id,
    ...snapshot.data(),
  } as Quest;
}

export async function acceptQuest(questId: string) {
  await questRequest(`/${encodeURIComponent(questId)}`, { action: "accept" });
}

export async function cancelQuest(questId: string) {
  await questRequest(`/${encodeURIComponent(questId)}`, { action: "cancel" });
}

export async function getMyRequests(userId: string): Promise<Quest[]> {
  const q = query(questsCollection, where("requesterId", "==", userId));
  const snapshot = await getDocs(q);
  const quests = snapshot.docs.map((document) => ({
    id: document.id,
    ...document.data(),
  })) as Quest[];

  return quests
    .sort((a, b) => {
      const aTime = getTimestampMillis(a.createdAt) ?? 0;
      const bTime = getTimestampMillis(b.createdAt) ?? 0;
      return bTime - aTime;
    });
}

export async function markQuestCompleted(questId: string) {
  await questRequest(`/${encodeURIComponent(questId)}`, { action: "request-completion" });
}

// Count of available (open) quests on the platform
export async function getAvailableQuestsCount(): Promise<number> {
  const result = await getCountFromServer(query(questsCollection, where("status", "==", "available"), where("expiresAt", ">", Timestamp.now())));
  return result.data().count;
}

// Count of quests the logged-in user has POSTED and is still active
export async function getMyActiveRequestsCount(userId: string): Promise<number> {
  const q = query(
    questsCollection,
    where("requesterId", "==", userId),
    where("status", "in", ["available", "accepted", "in_progress"]),
  );
  const snapshot = await getDocs(q);
  const now = Date.now();

  return snapshot.docs.filter((document) => {
    const quest = document.data() as Quest;
    if (quest.status !== "available") return true;

    const expiresAt = getTimestampMillis(quest.expiresAt);
    return expiresAt !== null && expiresAt > now;
  }).length;
}

// Count of all quests the logged-in user has posted
export async function getMyPostedQuestsCount(userId: string): Promise<number> {
  const result = await getCountFromServer(query(questsCollection, where("requesterId", "==", userId)));
  return result.data().count;
}

// Count of quests the logged-in user has COMPLETED (as a runner)
export async function getCompletedQuestsCount(userId: string): Promise<number> {
  const result = await getCountFromServer(query(questsCollection, where("questRunnerId", "==", userId), where("status", "==", "completed")));
  return result.data().count;
}

// Total earnings from completed quests (as a runner)
export async function getQuestEarnings(userId: string): Promise<number> {
  const q = query(
    questsCollection,
    where("questRunnerId", "==", userId),
    where("status", "==", "completed"),
  );
  // Summed on the server instead of downloading every completed quest.
  const result = await getAggregateFromServer(q, { total: sum("reward") });
  return Number(result.data().total) || 0;
}

// Fetch a limited number of recent available quests (for home preview)
export async function getRecentAvailableQuests(count = 3): Promise<Quest[]> {
  const all = await getAvailableQuests();
  // Sort by createdAt desc (newest first) and slice
  return all
    .sort((a, b) => {
      const aTime = getTimestampMillis(a.createdAt) ?? 0;
      const bTime = getTimestampMillis(b.createdAt) ?? 0;
      return bTime - aTime;
    })
    .slice(0, count);
}
