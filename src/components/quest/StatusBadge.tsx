import { cn } from "@/lib/utils/cn";

const STYLES: Record<string, { label: string; className: string }> = {
  available: { label: "Waiting for runner", className: "bg-parchment text-gold-ink" },
  accepted: { label: "Accepted", className: "bg-maroon-wash text-maroon" },
  in_progress: { label: "In progress", className: "bg-maroon text-white" },
  settlement: { label: "Needs settlement", className: "bg-danger-bg text-danger" },
  completed: { label: "Completed", className: "bg-success-bg text-success" },
  cancelled: { label: "Cancelled", className: "bg-surface-2 text-muted" },
  expired: { label: "Expired", className: "bg-surface-2 text-muted" },
};

// Atom: a quest's status as a coloured pill.
export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const style = STYLES[status] ?? { label: status.replaceAll("_", " "), className: "bg-surface-2 text-muted" };
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-2xs font-semibold", style.className, className)}>
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {style.label}
    </span>
  );
}
