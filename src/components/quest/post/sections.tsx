import { FileText, MapPin, Navigation, Package, Printer, ShoppingBag, Sparkles, Truck, Type, type LucideIcon } from "lucide-react";
import { CATEGORY_FIELDS } from "@/lib/quests/requirements";
import { fundingMethodsFor, needsPurchaseLimit, needsVendorInstructions, purchaseLimitFromItemBudget, type FundingChoice } from "@/lib/quests/form";
import { NEAR_CAMPUS_LABELS } from "@/lib/campus/near-campus";
import { MEETUP_GROUPS, MEETUP_SPOTS, PICKUP_LOCATIONS, floorOptionsFor, formatMeetupLocation, parseMeetupLocation } from "@/lib/campus/locations";
import { Field, Input, Select, Textarea, fieldBox } from "@/components/ui/Input";
import { cn } from "@/lib/utils/cn";
import { CATEGORIES, HOURS, MINUTES, type FieldErrors, type FormState, type Update } from "@/lib/quests/post-form";
import { Section } from "./parts";

// The blocks of the post-quest form. Each takes the form, the updater
// and any problems to show; the page decides which steps are visible.

type Props = { form: FormState; update: Update; errors: FieldErrors };

const CATEGORY_ICONS: Record<string, LucideIcon> = { Printing: Printer, Pickup: Package, Delivery: Truck, Shopping: ShoppingBag, Other: Sparkles };

export function DetailsStep({ form, update, errors, showDescription }: Props & { showDescription: boolean }) {
  return (
    <Section divider={false} title="What do you need?" hint="Pick a type, then give it a short title.">
      <div role="radiogroup" aria-label="Quest type" className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {CATEGORIES.map((category) => {
          const Icon = CATEGORY_ICONS[category];
          const on = form.category === category;
          return (
            <button key={category} type="button" role="radio" aria-checked={on} onClick={() => update("category", category)} className={cn("flex min-h-[4.5rem] flex-col items-center justify-center gap-1.5 rounded-control border-[1.5px] px-2 py-3 text-sm font-semibold transition-[background-color,box-shadow,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold", on ? "border-edge bg-maroon text-paper shadow-pin-sm" : "border-edge/30 bg-card text-dark hover:border-edge")}>
              <Icon aria-hidden className="h-5 w-5" />{category}
            </button>
          );
        })}
      </div>
      <Input id="title" label="Title" required maxLength={120} leading={<Type />} value={form.title} onChange={(e) => update("title", e.target.value)} placeholder="e.g. Print CPE Module" error={errors.title} />
      {showDescription && (
        <div className="animate-fade-up">
          <Textarea id="description" label="What should the runner do?" required maxLength={3000} value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="Tell the runner what to do, in a sentence or two…" hint="At least 20 characters." error={errors.description} />
        </div>
      )}
    </Section>
  );
}

export function TaskStep({ form, requirements, setRequirement, problems, file, setFile }: {
  form: FormState; requirements: Record<string, string>; setRequirement: (key: string, value: string) => void;
  problems: Record<string, string>; file?: File; setFile: (file?: File) => void;
}) {
  return (
    <Section title="A few details" hint="Runners see these before they accept.">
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
          {file && <p className="flex items-center gap-2 break-all text-sm text-dark"><FileText aria-hidden className="h-4 w-4 shrink-0 text-maroon-ink" />{file.name} · <span className="font-mono">{(file.size / 1024).toFixed(1)} KB</span></p>}
        </Field>
      )}
      {form.category === "Shopping" && <p className="text-sm text-muted">The item budget is separate from the runner reward and is also used as the purchase cost limit.</p>}
    </Section>
  );
}

// Printing and Shopping always buy something, so they ask "who pays" in the main form.
// Everything else keeps it under More options, where it defaults to "no purchase".
export function FundingStep({ form, update, funding, requirements, problems, asSection }: Omit<Props, "errors"> & { funding: FundingChoice; requirements: Record<string, string>; problems: Record<string, string>; asSection: boolean }) {
  const fromItemBudget = purchaseLimitFromItemBudget(form.category, funding);
  const body = (
    <>
      <Select id="funding" label={asSection ? "Who pays the shop?" : "Does this need a purchase?"} required value={funding} onChange={(event) => update("fundingMethod", event.target.value as FormState["fundingMethod"])} error={problems.funding}>
        {fundingMethodsFor(form.category).map((method) => <option key={method} value={method}>{method === "no_purchase" ? "No, nothing to buy" : method === "prepaid" ? "I pay the shop myself" : "Runner pays first, you repay at handover (abono)"}</option>)}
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
        <Textarea id="vendor-instructions" label="Which shop, and how will you pay and collect?" required rows={3} maxLength={500} value={form.vendorInstructions} onChange={(event) => update("vendorInstructions", event.target.value)} placeholder="Name the vendor and how you will pay and collect. Do not include passwords or payment secrets." error={problems.vendor} />
      )}
      {funding === "abono" && <p className="rounded-control border border-gold/40 bg-parchment/50 p-3 text-sm text-dark">Runners see this advance limit before accepting. Approve the recorded cost before they spend. At handover you owe the actual approved cost plus the runner reward.</p>}
      <p className="text-xs text-muted">QuestGo does not handle money. You and the runner settle up in cash.</p>
    </>
  );
  return asSection ? <Section title="Who pays?" hint="So the runner knows if they must spend their own money.">{body}</Section> : body;
}

export function LocationStep({ form, update, errors }: Props) {
  const { spot, floor } = parseMeetupLocation(form.meetupLocation);
  const floors = floorOptionsFor(spot.stories);
  return (
    <Section title="Where and how much" hint="Where the runner goes, where you'll meet, and what you'll pay them.">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select id="pickup" label="Pickup / Task Location" required leading={<MapPin />} value={form.pickupLocation} onChange={(e) => update("pickupLocation", e.target.value)} error={errors.pickupLocation}>
          <optgroup label="On campus">
            {PICKUP_LOCATIONS.map((location) => <option key={location} value={location}>{location}</option>)}
          </optgroup>
          <optgroup label="Near campus">
            {NEAR_CAMPUS_LABELS.map((location) => <option key={location} value={location}>{location}</option>)}
          </optgroup>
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
      <Input id="reward" label="Runner reward (₱)" required type="number" inputMode="decimal" min={0.01} max={10000} step={0.01} leading={<span className="font-mono text-sm font-bold text-gold-ink">₱</span>} className="font-mono" value={form.reward} onChange={(e) => update("reward", e.target.value)} error={errors.reward} hint="Paid in cash to the runner at the meet-up." />
    </Section>
  );
}

export function ScheduleStep({ form, update }: Omit<Props, "errors">) {
  const timeSelect = cn(fieldBox(), "h-12 cursor-pointer px-3 text-center font-mono");
  return (
    <>
      <div>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold text-dark">
          <input type="checkbox" className="h-5 w-5 accent-maroon" checked={form.setTime} onChange={(e) => update("setTime", e.target.checked)} aria-describedby="time-hint" />
          Pick a meet-up time
        </label>
        <p id="time-hint" className="text-xs text-muted">Skip it and agree a time in Messenger once someone accepts.</p>
      </div>
      {form.setTime && (
        <fieldset className="grid max-w-sm grid-cols-3 gap-2">
          <legend className="sr-only">Preferred meet-up time</legend>
          <select aria-label="Hour" value={form.meetupHour} onChange={(e) => update("meetupHour", e.target.value)} className={timeSelect}>{HOURS.map((h) => <option key={h} value={h}>{h}</option>)}</select>
          <select aria-label="Minute" value={form.meetupMinute} onChange={(e) => update("meetupMinute", e.target.value)} className={timeSelect}>{MINUTES.map((m) => <option key={m} value={m}>{m}</option>)}</select>
          <select aria-label="AM or PM" value={form.meetupPeriod} onChange={(e) => update("meetupPeriod", e.target.value as "AM" | "PM")} className={cn(timeSelect, "font-bold")}><option value="AM">AM</option><option value="PM">PM</option></select>
        </fieldset>
      )}
    </>
  );
}

