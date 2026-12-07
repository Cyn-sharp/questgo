import type { ReactNode } from "react";

export type KeyValueItem = { label: string; value: ReactNode; mono?: boolean };

// Molecule: labelled facts laid out like a filled-in form, small caps label
// above, value below, on ruled lines.
export function KeyValueGrid({ items }: { items: KeyValueItem[] }) {
  return (
    <dl className="grid gap-x-6 sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.label} className="border-b border-dashed border-line py-3">
          <dt className="text-2xs font-bold uppercase tracking-[0.1em] text-muted">{item.label}</dt>
          <dd className={`mt-0.5 break-words text-sm font-semibold text-dark ${item.mono ? "font-mono tabular-nums" : ""}`}>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
