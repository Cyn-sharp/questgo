"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";

// REMOVABLE: a two-way switch between the two ways to use QuestGo. It is only
// a shortcut to existing pages. To drop it after the group brainstorm, delete
// this file and the <ModeSwitch /> line (and its import) in layout/Navbar.tsx.
const MODES = [
  { label: "Requester", short: "Post", href: "/requests", match: ["/requests", "/post-quest"] },
  { label: "Runner", short: "Run", href: "/quests", match: ["/quests"] },
] as const;

export function ModeSwitch({ className }: { className?: string }) {
  const pathname = usePathname();
  const active = MODES.find((mode) => mode.match.some((prefix) => pathname.startsWith(prefix)))?.label;

  return (
    <nav aria-label="Switch between requesting and running" className={cn("inline-flex rounded-lg border-[1.5px] border-dark bg-maroon-deep p-0.5", className)}>
      {MODES.map((mode) => {
        const on = active === mode.label;
        return (
          <Link
            key={mode.label}
            href={mode.href}
            aria-current={on ? "page" : undefined}
            className={cn(
              "inline-flex h-8 items-center rounded-md px-3 font-mono text-2xs font-medium uppercase tracking-[0.1em] transition-[background-color,color] duration-150",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
              on ? "bg-gold text-dark" : "text-cream/80 hover:text-cream",
            )}
          >
            <span className="sm:hidden">{mode.short}</span>
            <span className="hidden sm:inline">{mode.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
