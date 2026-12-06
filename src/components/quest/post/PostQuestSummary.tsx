import { Clock, ShieldCheck } from "lucide-react";
import { Money } from "@/components/ui/Money";
import { Button } from "@/components/ui/Button";
import type { FormState } from "@/lib/quests/post-form";

// The sticky "Your quest" card beside the form: a live preview, two safety
// reminders, and the desktop review button.
export function PostQuestSummary({ form, time, canReview, submitting, onReview }: {
  form: FormState; time: string; canReview: boolean; submitting: boolean; onReview: () => void;
}) {
  const rows = [
    { label: "Category", value: form.category },
    { label: "Meet-up", value: form.meetupLocation },
    { label: "Time", value: time },
  ];
  return (
    <aside aria-label="Quest summary" className="ticket hover:transform-none hover:shadow-pin lg:sticky lg:top-24">
      <p className="text-2xs font-bold uppercase tracking-[0.14em] text-muted">Your quest</p>
      <p className={`mt-2 line-clamp-2 font-display text-h3 font-bold ${form.title.trim() ? "text-dark" : "text-muted/70"}`}>
        {form.title.trim() || "Your title will appear here"}
      </p>
      <p className="mt-3 text-h2 font-bold text-maroon-ink"><Money amount={form.reward || "0"} /></p>

      <dl className="perforation mt-5 space-y-2.5 pt-5 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-4">
            <dt className="text-muted">{row.label}</dt>
            <dd className="text-right font-semibold text-dark">{row.value}</dd>
          </div>
        ))}
      </dl>

      <ul className="mt-5 space-y-3 border-t border-line pt-4 text-sm text-muted">
        <li className="flex gap-3"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-maroon-ink" aria-hidden />Your quest expires after 30 minutes if no runner accepts it.</li>
        <li className="flex gap-3"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-maroon-ink" aria-hidden />Meet only at verified public campus locations.</li>
      </ul>

      <div className="mt-6 hidden lg:block">
        <Button type="button" disabled={submitting || !canReview} onClick={onReview} className="h-12 w-full">
          {submitting ? "Posting…" : "Review quest"}
        </Button>
        <p className="mt-3 text-center text-xs leading-relaxed text-muted">
          {canReview ? "By posting, you agree to pay the reward in cash at the meet-up." : "Finish the steps on the left to review your quest."}
        </p>
      </div>
    </aside>
  );
}
