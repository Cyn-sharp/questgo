import assert from "node:assert/strict";
import test from "node:test";
import { messageDay, messageTime } from "../src/lib/quests/message-time.ts";

const at = (date) => ({ toDate: () => date });
const now = new Date(2026, 11, 6, 15, 0);

test("a message still on its way says Sending…", () => {
  assert.equal(messageTime(undefined), "Sending…");
  assert.equal(messageTime({}), "Sending…");
});

test("day dividers say Today, Yesterday, or the date", () => {
  assert.equal(messageDay(at(new Date(2026, 11, 6, 8, 0)), now), "Today");
  assert.equal(messageDay(at(new Date(2026, 11, 5, 23, 59)), now), "Yesterday");
  assert.equal(messageDay(undefined, now), "Today");
  const older = messageDay(at(new Date(2026, 10, 20)), now);
  assert.ok(!["Today", "Yesterday"].includes(older));
  assert.ok(!older.includes("2026"), "same year leaves the year out");
  assert.ok(messageDay(at(new Date(2025, 10, 20)), now).includes("2025"), "another year shows it");
});
