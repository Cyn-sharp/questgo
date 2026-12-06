import { CircledWord } from "@/components/ui/CircledWord";
import { cn } from "@/lib/utils/cn";

// Colour is the text colour; the pen ring takes it too.
const STYLES: Record<string, { label: string; className: string; double?: boolean }> = {
  available: { label: "Waiting for runner", className: "text-gold-ink" },
  accepted: { label: "Accepted", className: "text-maroon-ink" },
  in_progress: { label: "In progress", className: "text-maroon-ink", double: true },
  settlement: { label: "Needs settlement", className: "text-danger", double: true },
  completed: { label: "Completed", className: "text-success" },
  cancelled: { label: "Cancelled", className: "text-muted" },
  expired: { label: "Expired", className: "text-muted" },
};

// Atom: a quest's status as a typed word with a ring drawn round it in pen.
export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const style = STYLES[status] ?? { label: status.replaceAll("_", " "), className: "text-muted" };
  return <CircledWord double={style.double} className={cn(style.className, className)}>{style.label}</CircledWord>;
}
