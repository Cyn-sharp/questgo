import { timingSafeEqual } from "node:crypto";
import { apiError, quests } from "@/lib/quests/api";
import { QuestError } from "@/lib/quests/policy";

// Called by a scheduler (e.g. Vercel Cron / Cloud Scheduler) with `Authorization: Bearer $CRON_SECRET`.
async function run(request: Request) {
  try {
    const secret = process.env.CRON_SECRET;
    if (!secret) throw new QuestError("Scheduled jobs are not configured.", 503);
    const given = Buffer.from(request.headers.get("authorization") ?? "");
    const expected = Buffer.from(`Bearer ${secret}`);
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) throw new QuestError("Unauthorized.", 401);
    // Each job runs on its own, so one failure does not skip the others.
    const jobs = { expired: () => quests.expireStale(), abandoned: () => quests.abandonStale(), attachmentsRemoved: () => quests.cleanAttachments() };
    const results: Record<string, number | { error: string }> = {};
    for (const [name, job] of Object.entries(jobs)) {
      try { results[name] = await job(); }
      catch (error) {
        console.error(`Scheduled job "${name}" failed`, error);
        results[name] = { error: "failed" };
      }
    }
    const failed = Object.values(results).some((value) => typeof value === "object");
    return Response.json(results, { status: failed ? 500 : 200 });
  } catch (error) { return apiError(error); }
}
export const GET = run;
export const POST = run;
