import { Banknote, FileText, MapPin, Navigation, Tag, Type } from "lucide-react";
import { CATEGORY_FIELDS } from "@/lib/quests/requirements";
import { fundingMethodsFor, needsPurchaseLimit, needsVendorInstructions, purchaseLimitFromItemBudget, type FundingChoice } from "@/lib/quests/form";
import { MEETUP_GROUPS, MEETUP_SPOTS, PICKUP_LOCATIONS, floorOptionsFor, formatMeetupLocation, parseMeetupLocation } from "@/lib/campus/locations";
import { Field, Input, Select, Textarea, fieldBox } from "@/components/ui/Input";
import { cn } from "@/lib/utils/cn";
import { CATEGORIES, HOURS, MINUTES, type FieldErrors, type FormState, type Update } from "@/lib/quests/post-form";
import { Section } from "./parts";

// The seven steps of the post-quest form. Each takes the form, the updater
// and any problems to show; the page decides which steps are visible.

type Props = { form: FormState; update: Update; errors: FieldErrors };

export function DetailsStep({ form, update, errors, showDescription }: Props & { showDescription: boolean }) {
  return (
    <Section step={1} title="Quest details" hint="What do you need done?">
      <Input id="title" label="Quest Title" required maxLength={120} leading={<Type />} value={form.title} onChange={(e) => update("title", e.target.value)} placeholder="e.g. Print CPE Module" error={errors.title} />
      {/* Category is shown from the start: it decides which details are asked below. */}
      <Select id="category" label="Category" required leading={<Tag />} value={form.category} onChange={(e) => update("category", e.target.value)} error={errors.category}>
        {CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
      </Select>
      {showDescription && (
        <div className="animate-fade-up">
          <Textarea id="description" label="Description & Instruction" required maxLength={3000} value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="Describe the task clearly so runners know exactly what to do…" hint="At least 20 characters, enough for a runner to know what to do. Category details are asked below." error={errors.description} />
        </div>
      )}
    </Section>
  );
}

export function RewardStep({ form, update, errors }: Props) {
  return (
    <Section step={2} title="Reward" hint="What you'll pay the runner for their time.">
      <Input id="reward" label="Runner Reward (₱)" required type="number" inputMode="decimal" min={0.01} max={10000} step={0.01} leading={<span className="font-mono text-sm font-bold text-gold-ink">₱</span>} className="font-mono" value={form.reward} onChange={(e) => update("reward", e.target.value)} error={errors.reward} />
    </Section>
  );
}

export function TaskStep({ form, requirements, setRequirement, problems, file, setFile }: {
  form: FormState; requirements: Record<string, string>; setRequirement: (key: string, value: string) => void;
  problems: Record<string, string>; file?: File; setFile: (file?: File) => void;
}) {
  return (
    <Section step={3} title={`${form.category} details`} hint="Runners see these before they accept.">
      {(CATEGORY_FIELDS[form.category] || []).map((field) => {
        const shared = { id: `requirement-${field.key}`, label: field.label, hint: field.hint, required: true, error: problems[`req:${field.key}`], value: requirements[field.key] || "" };
        return ["color", "sides"].includes(field.key) ? (
          <Select key={field.key} {...shared} onChange={(event) => setRequirement(field.key, event.target.value)}>
            <option value="">Select an option</option>
            {(field.key === "color" ? ["Black and white", "Color"] : ["Single-sided", "Double-sided"]).map((option) => <option key={option}>{option}</option>)}
          </Select>
        ) : (
          <Input key={field.key} {...shared} maxLength={500} inputMode={["copies", "budget"].includes(field.key) ? "decimal" : undefined} onChange={(event) => setRequirement(field.key, event.target.value)} />
        );
      })}
      {form.category === "Printing" && (
        <Field id="printing-file" label="Printing file" required error={problems.file} hint="PDF, JPG, or PNG, up to 3 MB. Only you and your assigned runner can download it. Export Word documents to PDF first.">
          <input
            id="printing-file"
            type="file"
            required
            accept=".pdf,.jpg,.jpeg,.png"
            aria-invalid={problems.file ? true : undefined}
            aria-describedby={problems.file ? "printing-file-hint printing-file-error" : "printing-file-hint"}
            onChange={(event) => setFile(event.target.files?.[0])}
            className={cn(fieldBox(Boolean(problems.file)), "cursor-pointer px-2 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-maroon file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white")}
          />
          {file && <p className="flex items-center gap-2 break-all text-sm text-dark"><FileText aria-hidden className="h-4 w-4 shrink-0 text-maroon" />{file.name} · <span className="font-mono">{(file.size / 1024).toFixed(1)} KB</span></p>}
        </Field>
      )}
      {form.category === "Shopping" && <p className="text-sm text-muted">The item budget is separate from the runner reward and is also used as the purchase cost limit.</p>}
    </Section>
  );
}

export function FundingStep({ form, update, funding, requirements, problems }: Omit<Props, "errors"> & { funding: FundingChoice; requirements: Record<string, string>; problems: Record<string, string> }) {
  const fromItemBudget = purchaseLimitFromItemBudget(form.category, funding);
  return (
    <Section step={4} title="Who pays" hint="Agree up front who covers any purchase cost, so the runner knows whether they must spend their own money.">
      <Select id="funding" label="Funding arrangement" required value={funding} onChange={(event) => update("fundingMethod", event.target.value as FormState["fundingMethod"])} error={problems.funding}>
        {fundingMethodsFor(form.category).map((method) => <option key={method} value={method}>{method === "no_purchase" ? "No purchase needed — ₱0 runner upfront" : method === "prepaid" ? "Requester pays vendor directly — ₱0 runner upfront" : "Runner advances payment (optional abono)"}</option>)}
      </Select>
      {needsPurchaseLimit(form.category, funding) && (
        <Input id="purchase-budget" label="Purchase cost limit (₱, separate from reward)" required type="number" inputMode="decimal" min="0.01" max="10000" step="0.01" leading={<span className="font-mono text-sm font-bold text-gold-ink">₱</span>} className="font-mono" value={form.purchaseBudget} onChange={(event) => update("purchaseBudget", event.target.value)} error={problems.budget} />
      )}
      {fromItemBudget && (
        <p className="text-sm text-dark">
          Purchase cost limit: <span className="font-mono font-semibold">₱{requirements.budget || "—"}</span> (taken from your item budget above).
          {problems.budget && <span role="alert" className="mt-1 block text-xs font-semibold text-danger">{problems.budget}</span>}
        </p>
      )}
      {needsVendorInstructions(funding) && (
        <Textarea id="vendor-instructions" label="Vendor payment / collection instructions" required rows={3} maxLength={500} value={form.vendorInstructions} onChange={(event) => update("vendorInstructions", event.target.value)} placeholder="Name the vendor and how you will pay and collect. Do not include passwords or payment secrets." error={problems.vendor} />
      )}
      {funding === "abono" && <p className="rounded-control border border-gold/40 bg-parchment/50 p-3 text-sm text-dark">Runners see this advance limit before accepting. Approve the recorded cost before they spend. At handover you owe the actual approved cost plus the runner reward.</p>}
      <p className="text-xs text-muted">QuestGo records participant acknowledgements. It does not process payments, verify external transfers, or guarantee reimbursement.</p>
    </Section>
  );
}

export function LocationStep({ form, update, errors }: Props) {
  const { spot, floor } = parseMeetupLocation(form.meetupLocation);
  const floors = floorOptionsFor(spot.stories);
  return (
    <Section step={5} title="Location" hint="Where the runner picks up, and where you'll meet.">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select id="pickup" label="Pickup / Task Location" required leading={<MapPin />} value={form.pickupLocation} onChange={(e) => update("pickupLocation", e.target.value)} error={errors.pickupLocation}>
          {PICKUP_LOCATIONS.map((location) => <option key={location} value={location}>{location}</option>)}
        </Select>
        <Select
          id="meetup"
          label="Meet-up Location"
          required
          leading={<Navigation />}
          value={spot.label}
          error={errors.meetupLocation}
          onChange={(e) => {
            const next = MEETUP_SPOTS.find((item) => item.label === e.target.value);
            if (next) update("meetupLocation", formatMeetupLocation(next, floor));
          }}
        >
          {MEETUP_GROUPS.map((group) => (
            <optgroup key={group} label={group}>
              {MEETUP_SPOTS.filter((item) => item.group === group).map((item) => (
                <option key={item.id} value={item.label}>{item.stories ? `${item.label} (${item.stories} floors)` : item.label}</option>
              ))}
            </optgroup>
          ))}
        </Select>
        {floors.length > 0 && (
          <Select id="meetup-floor" label={`${spot.label} Floor`} required fieldClassName="sm:col-span-2" value={floor} onChange={(e) => update("meetupLocation", formatMeetupLocation(spot, e.target.value))}>
            {floors.map((option) => <option key={option} value={option}>{option}</option>)}
          </Select>
        )}
      </div>
    </Section>
  );
}

export function ScheduleStep({ form, update }: Omit<Props, "errors">) {
  const timeSelect = cn(fieldBox(), "h-12 cursor-pointer px-3 text-center font-mono");
  return (
    <Section step={6} title="Schedule (optional)" hint="Optional. You can also agree a time in Messenger.">
      <div>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold text-dark">
          <input type="checkbox" className="h-5 w-5 accent-maroon" checked={form.setTime} onChange={(e) => update("setTime", e.target.checked)} aria-describedby="time-hint" />
          I have a preferred meet-up time
        </label>
        <p id="time-hint" className="text-xs text-muted">Skip this and you and the runner can agree a time in Messenger after they accept.</p>
      </div>
      {form.setTime && (
        <fieldset className="grid max-w-sm grid-cols-3 gap-2">
          <legend className="sr-only">Preferred meet-up time</legend>
          <select aria-label="Hour" value={form.meetupHour} onChange={(e) => update("meetupHour", e.target.value)} className={timeSelect}>{HOURS.map((h) => <option key={h} value={h}>{h}</option>)}</select>
          <select aria-label="Minute" value={form.meetupMinute} onChange={(e) => update("meetupMinute", e.target.value)} className={timeSelect}>{MINUTES.map((m) => <option key={m} value={m}>{m}</option>)}</select>
          <select aria-label="AM or PM" value={form.meetupPeriod} onChange={(e) => update("meetupPeriod", e.target.value as "AM" | "PM")} className={cn(timeSelect, "font-bold")}><option value="AM">AM</option><option value="PM">PM</option></select>
        </fieldset>
      )}
    </Section>
  );
}

export function PaymentStep() {
  return (
    <Section step={7} title="Payment" hint="Cash on delivery, paid directly to the runner.">
      <div className="flex items-center gap-2 rounded-control border border-dashed border-line bg-cream px-4 py-3 text-sm text-muted">
        <Banknote className="h-4 w-4 shrink-0" aria-hidden />
        <span className="font-medium">Cash on Delivery (COD), the only option for now</span>
      </div>
    </Section>
  );
}
