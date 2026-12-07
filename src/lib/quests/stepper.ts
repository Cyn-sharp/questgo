// Where a quest sits on its five-step path, for the status stepper.

export const QUEST_STEPS = ["Posted", "Accepted", "In progress", "Ready for handover", "Completed"] as const;

export type QuestStepState = {
  // Index into QUEST_STEPS of the step the quest has reached.
  current: number;
  // Set when the quest stopped before completing.
  halted?: "Cancelled" | "Expired";
};

type StepQuest = { status: string; completionRequestedAt?: unknown };

export function questStep(quest: StepQuest, expired = false): QuestStepState {
  switch (quest.status) {
    case "available":
      return expired ? { current: 0, halted: "Expired" } : { current: 0 };
    case "expired":
      return { current: 0, halted: "Expired" };
    case "accepted":
      return { current: 1 };
    case "in_progress":
      return { current: quest.completionRequestedAt ? 3 : 2 };
    // Settlement is the handover being sorted out after the work is ready.
    case "settlement":
      return { current: 3 };
    case "completed":
      return { current: 4 };
    case "cancelled":
      return { current: quest.completionRequestedAt ? 3 : 1, halted: "Cancelled" };
    default:
      return { current: 0 };
  }
}
