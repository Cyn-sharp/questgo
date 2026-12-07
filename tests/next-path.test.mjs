import assert from "node:assert/strict";
import test from "node:test";
import { safeNextPath } from "../src/lib/auth/next-path.ts";

test("login only returns to pages on this site", () => {
  assert.equal(safeNextPath("/quests/active?id=abc"), "/quests/active?id=abc");
  assert.equal(safeNextPath("/messenger"), "/messenger");
  for (const bad of [null, "", "https://evil.example", "//evil.example", "/\\evil.example", "javascript:alert(1)", "/login?next=/x", "/register", "/" + "a".repeat(600)]) {
    assert.equal(safeNextPath(bad), null, String(bad));
  }
});
