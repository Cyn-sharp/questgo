import test from "node:test";
import assert from "node:assert/strict";
import { QUEST_STEPS, questStep } from "../src/lib/quests/stepper.ts";

test("each status lands on its step", () => {
  assert.equal(QUEST_STEPS.length, 5);
  assert.deepEqual(questStep({ status: "available" }), { current: 0 });
  assert.deepEqual(questStep({ status: "accepted" }), { current: 1 });
  assert.deepEqual(questStep({ status: "in_progress" }), { current: 2 });
  assert.deepEqual(questStep({ status: "in_progress", completionRequestedAt: 1 }), { current: 3 });
  assert.deepEqual(questStep({ status: "settlement" }), { current: 3 });
  assert.deepEqual(questStep({ status: "completed" }), { current: 4 });
});

test("expired and cancelled quests stop where they were", () => {
  assert.deepEqual(questStep({ status: "available" }, true), { current: 0, halted: "Expired" });
  assert.deepEqual(questStep({ status: "expired" }), { current: 0, halted: "Expired" });
  assert.deepEqual(questStep({ status: "cancelled" }), { current: 1, halted: "Cancelled" });
  assert.deepEqual(questStep({ status: "cancelled", completionRequestedAt: 1 }), { current: 3, halted: "Cancelled" });
});

test("an unknown status starts at the beginning", () => {
  assert.deepEqual(questStep({ status: "something-new" }), { current: 0 });
});
