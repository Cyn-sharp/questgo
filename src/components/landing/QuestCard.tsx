"use client";

import { useEffect, useState } from "react";
import { Money } from "@/components/ui/Money";
import { PinMark } from "@/components/ui/BrandMark";
import { LabelTape } from "@/components/ui/LabelTape";
import { CircledWord } from "@/components/ui/CircledWord";

// The Print CPE Module quest ticket from the hero. The countdown is a demo:
// it starts from a fixed time after mount, so server and client HTML match.
export const QuestCard = () => {
  const [left, setLeft] = useState(27 * 60 + 42);

  useEffect(() => {
    const id = window.setInterval(() => setLeft((s) => (s <= 1 ? 30 * 60 : s - 1)), 1000);
    return () => window.clearInterval(id);
  }, []);

  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  return (
    <div className="relative w-full max-w-[360px]">
      <div className="absolute -top-5 left-1/2 z-10 -translate-x-1/2 pin-drop" style={{ animationDelay: "700ms" }}>
        <PinMark size={44} tone="paper" />
      </div>

      <div className="paper-shine rounded-2xl p-6 pt-9" style={{ boxShadow: "7px 7px 0 var(--color-dark)" }}>
        <div className="mb-4 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <LabelTape tone="maroon" tilt={-2}>Printing</LabelTape>
            <CircledWord className="text-success">Open</CircledWord>
          </span>
          <span className="flex items-center gap-1.5 font-mono text-sm font-medium tabular-nums text-maroon-ink" aria-label="Time left on this sample quest">
            <span aria-hidden className="h-2 w-2 rounded-full bg-maroon animate-soft-pulse" />
            {mm}:{ss}
          </span>
        </div>

        <h3 className="font-display text-[1.8rem] font-black leading-none tracking-[-0.03em] text-dark">
          Print CPE Module
        </h3>

        <div className="mt-3 flex items-baseline gap-2">
          <Money amount={30} className="text-3xl font-medium text-maroon-ink" />
          <span className="text-sm font-medium text-muted">Cash on delivery</span>
        </div>

        <div className="relative my-5 border-t-2 border-dashed border-edge/30">
          <span aria-hidden className="absolute -left-9 -top-3 h-6 w-6 rounded-full border-[1.5px] border-edge bg-cream" />
          <span aria-hidden className="absolute -right-9 -top-3 h-6 w-6 rounded-full border-[1.5px] border-edge bg-cream" />
        </div>

        <div className="flex items-center gap-2 text-sm font-semibold text-dark">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          CIT-U Library
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 font-mono text-2xs font-medium uppercase tracking-[0.1em] text-dark">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="#e0b33a" stroke="#1b1416" strokeWidth="2" aria-hidden>
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            CIT-U verified
          </span>
          <span className="rounded-lg border-[1.5px] border-edge bg-maroon px-4 py-2 text-sm font-bold text-paper shadow-pin-sm">View quest</span>
        </div>
      </div>
    </div>
  );
};
