"use client";

import { useEffect, useState } from "react";
import { animate, m, useReducedMotion } from "framer-motion";

// The "done" moment after a handover: an ink stamp thumps onto the notice and
// the reward counts up like a till. Runners see what they earned; requesters
// see the reward they paid. Reduced motion shows the final state at once.
export function CompletionStamp({ amount, role }: { amount: number; role: "runner" | "requester" }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? amount : 0);

  useEffect(() => {
    if (reduce) return;
    const controls = animate(0, amount, {
      duration: Math.min(1.4, 0.6 + amount / 400),
      delay: 0.35,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (value) => setShown(Math.round(value)),
    });
    return () => controls.stop();
  }, [amount, reduce]);

  return (
    <div className="relative mb-8 flex flex-col items-center">
      <m.div
        aria-hidden
        initial={{ opacity: 0, scale: 1.8, rotate: -4 }}
        animate={{ opacity: 1, scale: 1, rotate: -8 }}
        transition={{ type: "spring", stiffness: 520, damping: 22, mass: 0.8 }}
        className="rounded-control border-[3px] border-success px-4 py-1 font-display text-h3 font-extrabold uppercase tracking-[0.18em] text-success"
      >
        Completed
      </m.div>
      <p className="mt-4 text-2xs font-bold uppercase tracking-[0.14em] text-muted">
        {role === "runner" ? "You earned" : "Reward paid"}
      </p>
      <p className="font-mono text-display font-bold leading-none tracking-tight text-maroon-ink tabular-nums" aria-live="off">
        <span className="peso-sign">₱</span>{shown.toLocaleString("en-PH")}
      </p>
      <span className="sr-only">{role === "runner" ? `You earned ₱${amount}.` : `Reward paid: ₱${amount}.`}</span>
    </div>
  );
}
