import { QuestError } from "./policy.ts";

export type RatingRole = "runner" | "requester";

export function validateRating(input: unknown) {
  const body = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  if (typeof body.rating !== "number" || !Number.isInteger(body.rating) || body.rating < 1 || body.rating > 5) throw new QuestError("Choose 1–5 stars.");
  const comment = typeof body.comment === "string" ? body.comment.trim() : "";
  if (comment.length > 1000) throw new QuestError("Keep the review within 1,000 characters.");
  return { rating: body.rating, comment };
}

const average = (total: number, count: number) => Math.round((total / count) * 10) / 10;

/** The overall score plus the score for the role the person was rated in. */
export function nextAggregate(user: Record<string, unknown> | undefined, rating: number, role?: RatingRole) {
  const ratingCount = (Number(user?.ratingCount) || 0) + 1;
  const ratingTotal = (Number(user?.ratingTotal) || 0) + rating;
  const overall = { ratingCount, ratingTotal, averageRating: average(ratingTotal, ratingCount) };
  if (!role) return overall;
  const count = (Number(user?.[`${role}RatingCount`]) || 0) + 1;
  const total = (Number(user?.[`${role}RatingTotal`]) || 0) + rating;
  return { ...overall, [`${role}RatingCount`]: count, [`${role}RatingTotal`]: total, [`${role}AverageRating`]: average(total, count) };
}

/** The score shown on a quest card: copied from the user's profile when the quest is posted or accepted. */
export function roleRating(user: Record<string, unknown> | undefined, role: RatingRole) {
  const count = Number(user?.[`${role}RatingCount`]) || 0;
  const value = Number(user?.[`${role}AverageRating`]);
  return count > 0 && Number.isFinite(value) ? { average: value, count } : { average: null, count: 0 };
}

/** "4.8 (12)" or "New". */
export function formatRating(average: number | null | undefined, count: number | null | undefined) {
  return average && count ? `${average.toFixed(1)} (${count})` : "New";
}
