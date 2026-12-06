import Image from "next/image";
import { cn } from "@/lib/utils/cn";

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  return ((parts[0][0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

// Atom: a round profile picture. Without a photo it shows the person's
// initials on maroon, drawn locally (no outside avatar service sees the name).
export function Avatar({ name, src, size = 32, className }: { name: string; src?: string | null; size?: number; className?: string }) {
  if (src) {
    return (
      <Image
        src={src}
        alt=""
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className={cn("shrink-0 rounded-full bg-maroon object-cover", className)}
        unoptimized
      />
    );
  }
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}
      className={cn("inline-flex shrink-0 select-none items-center justify-center rounded-full bg-maroon font-display font-bold leading-none text-parchment", className)}
    >
      {initials(name)}
    </span>
  );
}
