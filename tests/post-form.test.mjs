import assert from "node:assert/strict";
import test from "node:test";
import { basicErrors, fieldProblems, initialForm, printFileProblem, stepsDone, validReward } from "../src/lib/quests/post-form.ts";

const filled = () => ({
  ...initialForm(),
  title: "Print my CPE module",
  description: "Please print the attached module and bring it to the front gate.",
});

test("a new post form suggests a meet-up time on a 5-minute mark", () => {
  const form = initialForm();
  assert.equal(Number(form.meetupMinute) % 5, 0);
  assert.ok(Number(form.meetupHour) >= 1 && Number(form.meetupHour) <= 12);
  assert.ok(["AM", "PM"].includes(form.meetupPeriod));
});

test("the reward must be ₱0.01–₱10,000 with at most two decimals", () => {
  for (const ok of ["30", "0.01", "10000", "12.5", "12.50"]) assert.equal(validReward(ok), true, ok);
  for (const bad of ["", " ", "0", "-5", "10000.01", "12.345", "abc"]) assert.equal(validReward(bad), false, bad);
});

test("an empty title and description are flagged; a filled form is not", () => {
  const empty = basicErrors(initialForm());
  assert.ok(empty.title);
  assert.ok(empty.description);
  assert.deepEqual(basicErrors(filled()), {});
});

test("printing needs a PDF, JPG or PNG file up to 3 MB", () => {
  assert.match(printFileProblem(undefined), /Attach/);
  assert.match(printFileProblem(new File(["x"], "a.docx", { type: "application/msword" })), /up to 3 MB/);
  assert.match(printFileProblem(new File([new Uint8Array(3 * 1024 * 1024 + 1)], "big.pdf", { type: "application/pdf" })), /up to 3 MB/);
  assert.equal(printFileProblem(new File(["%PDF"], "ok.pdf", { type: "application/pdf" })), "");
});

test("a printing quest without a file shows a file problem", () => {
  const problems = fieldProblems({ ...filled(), category: "Printing" }, {}, undefined);
  assert.ok(problems.file);
});

test("steps unlock in order: an empty form stops at the title, the schedule is always done", () => {
  const empty = stepsDone(initialForm(), {});
  assert.equal(empty.length, 7);
  assert.equal(empty[0], false);
  assert.equal(empty[6], true);
  const partly = stepsDone(filled(), {});
  assert.equal(partly[0], true);
  assert.equal(partly[1], true);
  assert.equal(partly[2], true);
});
