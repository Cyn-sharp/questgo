"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils/cn";

// A card that leans toward the mouse, with a gold glare that follows it.
// Mouse only: touch and pen skip it, so scrolling on a phone is never affected.
// Writes CSS variables straight to the element, so no re-render per mouse move.
export function TiltCard({ children, className, style, rotate = 0, max = 9 }: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  rotate?: number;
  max?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || event.pointerType !== "mouse") return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--rx", `${(-y * max).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(x * max).toFixed(2)}deg`);
    el.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--rot", "0deg");
    el.dataset.on = "1";
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--rot", `${rotate}deg`);
    delete el.dataset.on;
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={cn("tilt-card", className)}
      style={{ ...style, ["--rot" as string]: `${rotate}deg` }}
    >
      {children}
      <span aria-hidden className="tilt-glare" />
    </div>
  );
}
