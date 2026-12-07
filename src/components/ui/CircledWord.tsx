import { cn } from "@/lib/utils/cn";

// Atom: a typed word with a ring drawn round it in pen, like someone circled
// "open" on the notice. The ring takes the text colour. `double` rings twice.
export function CircledWord({ children, double = false, className }: { children: React.ReactNode; double?: boolean; className?: string }) {
  return (
    <span className={cn("relative inline-block px-3 py-0.5 font-mono text-2xs font-medium uppercase leading-5 tracking-[0.08em]", className)}>
      <svg aria-hidden viewBox="0 0 100 40" preserveAspectRatio="none" className="pointer-events-none absolute -inset-x-0.5 -inset-y-0.5 h-[calc(100%+4px)] w-[calc(100%+4px)]" fill="none">
        <path d="M8 6 C28 0.5, 76 -0.5, 93 8 C103 15, 100 29, 88 34 C66 41, 24 41, 9 33 C-1 27, 0 12, 12 5.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        {double && <path d="M5 11 C20 3, 70 2, 90 10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" vectorEffect="non-scaling-stroke" opacity="0.75" />}
      </svg>
      <span className="relative">{children}</span>
    </span>
  );
}
