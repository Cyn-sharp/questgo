import { validateFunding } from "./funding.ts";
import { meaningfulText, validateRequirements } from "./requirements.ts";

export class QuestError extends Error {
  status: number;
  constructor(message: string, status = 400) { super(message); this.status = status; }
}

export const QUEST_CATEGORIES = ["Printing", "Pickup", "Delivery", "Shopping", "Other"];
export const QUEST_WINDOW_MS = 30 * 60 * 1000;

export function validateQuest(input: unknown, hasAttachment = false) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new QuestError("Invalid quest.");
  const data = input as Record<string, unknown>;
  const text = (key: string, max: number) => {
    const value = data[key];
    if (typeof value !== "string" || !value.trim() || value.trim().length > max) {
      throw new QuestError(`Please provide a valid ${key} (up to ${max} characters).`);
    }
    return value.trim();
  };
  // The meet-up time is optional: participants can agree it in Messenger after acceptance.
  const optionalText = (key: string, max: number) => {
    const value = data[key];
    if (value === undefined || value === null || value === "") return "";
    if (typeof value !== "string" || value.trim().length > max) throw new QuestError(`Please provide a valid ${key} (up to ${max} characters).`);
    return value.trim();
  };
  const category = text("category", 30);
  if (!QUEST_CATEGORIES.includes(category)) throw new QuestError("Invalid category.");
  if (!meaningfulText(data.title, 5, 120)) throw new QuestError("Write a clear quest title (5–120 characters), not a placeholder.");
  if (!meaningfulText(data.description, 20, 3000)) throw new QuestError("Describe the task in 20–3,000 characters, not a placeholder.");
  // The meet-up time is optional; when given it must be a real clock time.
  const meetupTime = optionalText("preferredTime", 100);
  if (meetupTime && !/^(1[0-2]|[1-9]):[0-5]\d (AM|PM)$/.test(meetupTime)) throw new QuestError("Choose a valid meet-up time.");
  let requirements: Record<string, string>;
  try { requirements = validateRequirements(category, data.requirements); }
  catch (error) { throw new QuestError(error instanceof Error ? error.message : "Invalid requirements."); }
  if (category === "Printing" && !hasAttachment) throw new QuestError("Attach a PDF, JPG, or PNG file for printing.");
  if (typeof data.reward !== "number" || !Number.isFinite(data.reward) || data.reward <= 0 || data.reward > 10000 || Math.abs(Math.round(data.reward * 100) - data.reward * 100) > 0.00001) {
    throw new QuestError("Reward must be between ₱0.01 and ₱10,000, with at most two decimal places.");
  }
  let funding;
  try { funding = validateFunding(data, category); } catch (error) { throw new QuestError(error instanceof Error ? error.message : "Invalid funding."); }
  // Whitelist fields: identities, status, attachments and timestamps are never client supplied.
  return { ...funding, workflowVersion: 2, title: text("title", 120), category, requirements, description: text("description", 3000), reward: data.reward,
    location: text("location", 200), meetUpPoint: text("meetUpPoint", 200), preferredTime: optionalText("preferredTime", 100) };
}

export type WorkflowQuest = {
  requesterId: string;
  questRunnerId?: string;
  status: string;
  expiresAt?: { toMillis(): number };
  completionRequestedAt?: unknown;
  cancellationRequestedBy?: string;
  workflowVersion?: number;
  committedAt?: unknown;
  acceptedAt?: { toMillis(): number };
};

// If a runner accepts but doesn't start within this time, the requester may cancel alone.
export const START_GRACE_MS = 15 * 60 * 1000;

export function canCancelUnstarted(quest: WorkflowQuest, uid: string, now: number) {
  return quest.requesterId === uid && quest.status === "accepted" && !quest.committedAt
    && Boolean(quest.acceptedAt) && now - quest.acceptedAt!.toMillis() >= START_GRACE_MS;
}

export function isActiveQuest(quest: WorkflowQuest, now: number) {
  return quest.status === "accepted" || quest.status === "in_progress" ||
    (quest.status === "available" && (!quest.expiresAt || quest.expiresAt.toMillis() > now));
}

export function transitionQuest(quest: WorkflowQuest, uid: string, action: string, now: number) {
  const participant = uid === quest.requesterId || uid === quest.questRunnerId;
  if (participant && ["accepted", "in_progress"].includes(quest.status)) {
    if (action === "request-cancellation" && !quest.cancellationRequestedBy) return quest.status;
    if (quest.cancellationRequestedBy) {
      const initiator = quest.cancellationRequestedBy === uid;
      if (action === "approve-cancellation" && !initiator) return "cancelled";
      if ((action === "decline-cancellation" && !initiator) || (action === "withdraw-cancellation" && initiator)) return quest.status;
    }
  }
  if (quest.cancellationRequestedBy) throw new QuestError("Resolve the cancellation request before continuing this quest.", 409);
  if (action === "accept") {
    if (quest.requesterId === uid) throw new QuestError("You cannot accept your own quest.", 403);
    if (quest.status !== "available" || quest.questRunnerId) throw new QuestError("Another runner has already accepted this quest, or it is no longer available.", 409);
    if (!quest.expiresAt || quest.expiresAt.toMillis() <= now) throw new QuestError("This quest has expired.", 409);
    return "accepted";
  }
  if (action === "cancel" && quest.requesterId === uid && quest.status === "available") return "cancelled";
  if (action === "cancel" && canCancelUnstarted(quest, uid, now)) return "cancelled";
  if (action === "start" && quest.questRunnerId === uid && quest.status === "accepted") return "in_progress";
  if (action === "request-completion" && quest.questRunnerId === uid && quest.status === "in_progress" && !quest.completionRequestedAt) return "in_progress";
  if (action === "complete" && quest.requesterId === uid && quest.status === "in_progress" && quest.completionRequestedAt) return "completed";
  if (action === "complete-by-qr" && quest.questRunnerId === uid && quest.status === "in_progress" && quest.completionRequestedAt) return "completed";
  throw new QuestError("You cannot perform this action at the current quest stage.", 403);
}

export function canMessage(quest: WorkflowQuest, uid: string) {
  return ["accepted", "in_progress", "settlement"].includes(quest.status) &&
    (quest.requesterId === uid || quest.questRunnerId === uid);
}