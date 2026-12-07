import { CATEGORY_FIELDS, meaningfulText, requirementError } from "./requirements.ts";
import { fundingErrors } from "./funding.ts";
import { effectiveFunding, needsFile, needsVendorInstructions, purchaseLimitFromItemBudget, type QuestFormValues } from "./form.ts";
import { MAX_PRINT_FILE_BYTES } from "./files.ts";
import { PICKUP_LOCATIONS } from "../campus/locations.ts";

// Form state and rules for the post-quest page (pure, so it is unit tested).

export type FormState = QuestFormValues;
export type FieldErrors = Partial<Record<keyof FormState, string>>;
export type Update = <K extends keyof FormState>(key: K, value: FormState[K]) => void;

export const CATEGORIES = ["Printing", "Pickup", "Delivery", "Shopping", "Other"] as const;
export const HOURS = Array.from({ length: 12 }, (_, i) => String(i + 1));
export const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));
export const SECTION_TITLES = ["Quest details", "Reward", "Task details", "Who pays", "Location", "Schedule", "Payment"];
const PRINT_TYPES = ["application/pdf", "image/png", "image/jpeg"];

function defaultMeetup() {
  // Suggest 30 minutes from now (the quest window), rounded up to the next 5 minutes.
  const at = new Date(Date.now() + 30 * 60 * 1000);
  at.setMinutes(Math.ceil(at.getMinutes() / 5) * 5, 0, 0);
  const hours = at.getHours();
  return { meetupHour: String(hours % 12 || 12), meetupMinute: String(at.getMinutes()).padStart(2, "0"), meetupPeriod: (hours >= 12 ? "PM" : "AM") as "AM" | "PM" };
}

export const initialForm = (): FormState => ({
  title: "",
  category: "Pickup",
  description: "",
  reward: "30",
  fundingMethod: "no_purchase",
  purchaseBudget: "",
  vendorInstructions: "",
  pickupLocation: PICKUP_LOCATIONS[0],
  meetupLocation: "Front Gate",
  setTime: false,
  ...defaultMeetup(),
});

export const printFileProblem = (file?: File) =>
  !file ? "Attach a PDF, JPG, or PNG file for printing."
  : !file.size || file.size > MAX_PRINT_FILE_BYTES || !PRINT_TYPES.includes(file.type) ? "Choose a PDF, JPG, or PNG file up to 3 MB."
  : "";

export function validReward(value: string) {
  const reward = Number(value);
  return value.trim() !== "" && Number.isFinite(reward) && reward > 0 && reward <= 10000 && Math.abs(Math.round(reward * 100) - reward * 100) <= 0.00001;
}

// The base fields, checked when the form is submitted.
export function basicErrors(form: FormState): FieldErrors {
  const next: FieldErrors = {};
  if (!meaningfulText(form.title, 5, 120)) next.title = "Write a clear title (5–120 characters), not a placeholder.";
  if (!form.category) next.category = "Select a category.";
  if (!meaningfulText(form.description, 20, 3000)) next.description = "Describe the task in 20–3,000 characters, not a placeholder.";
  if (!validReward(form.reward)) next.reward = "Enter ₱0.01–₱10,000, with up to two decimal places.";
  if (!form.pickupLocation.trim()) next.pickupLocation = "Pickup location is required.";
  if (!form.meetupLocation.trim()) next.meetupLocation = "Meet-up location is required.";
  return next;
}

// Mirrors the server rules so problems appear next to the field instead of as one late error.
export function fieldProblems(form: FormState, requirements: Record<string, string>, file?: File) {
  const method = effectiveFunding(form.category, form.fundingMethod);
  const problems: Record<string, string> = {};
  for (const field of CATEGORY_FIELDS[form.category] || []) {
    const problem = requirementError(form.category, field.key, requirements[field.key]);
    if (problem) problems[`req:${field.key}`] = problem;
  }
  const funding = fundingErrors({ fundingMethod: method, purchaseBudget: method === "no_purchase" ? 0 : Number(purchaseLimitFromItemBudget(form.category, method) ? requirements.budget : form.purchaseBudget), vendorInstructions: needsVendorInstructions(method) ? form.vendorInstructions : "", requirements }, form.category);
  if (funding.fundingMethod) problems.funding = funding.fundingMethod;
  if (funding.purchaseBudget) problems.budget = funding.purchaseBudget;
  if (funding.vendorInstructions) problems.vendor = funding.vendorInstructions;
  if (needsFile(form.category)) {
    const problem = printFileProblem(file);
    if (problem) problems.file = problem;
  }
  return problems;
}

// Which of the 7 steps are complete, in order. Later steps unlock as earlier ones are filled.
export function stepsDone(form: FormState, requirements: Record<string, string>, file?: File) {
  const keys = Object.keys(fieldProblems(form, requirements, file));
  return [
    meaningfulText(form.title, 5, 120),
    meaningfulText(form.description, 20, 3000),
    validReward(form.reward),
    !keys.some((key) => key.startsWith("req:") || key === "file"),
    !keys.some((key) => ["funding", "budget", "vendor"].includes(key)),
    Boolean(form.pickupLocation.trim() && form.meetupLocation.trim()),
    true, // the meet-up time is optional: it can be agreed in Messenger
  ];
}
