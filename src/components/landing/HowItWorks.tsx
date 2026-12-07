"use client";

import { useRef, useState } from "react";
import { AnimatePresence, m, useMotionValueEvent, useScroll } from "framer-motion";
import { Money } from "@/components/ui/Money";
import { PinMark } from "@/components/ui/BrandMark";
import { TiltCard } from "@/components/ui/TiltCard";

const steps = [
  { number: "01", title: "Post", description: "Describe the errand, pick the spot on campus and set the PHP reward. It's pinned to the board in under a minute.", chip: "Open" },
  { number: "02", title: "Accept", description: "A verified CIT-U student takes it. The quest leaves the board, so only one runner ever handles it.", chip: "Accepted" },
  { number: "03", title: "Complete", description: "Your runner does the errand and sends proof. You can follow along and chat the whole way.", chip: "Delivered" },
  { number: "04", title: "Meet & pay", description: "Meet at the agreed spot, show the handover code, and pay cash on delivery. Done.", chip: "Completed" },
] as const;

function Ticket({ step }: { step: number }) {
  return (
    <div className="relative w-full max-w-[420px]">
      <m.div
        key="pin"
        animate={{ y: step === 3 ? -4 : 0, rotate: step * 6 - 6 }}
        transition={{ type: "spring", stiffness: 260, damping: 18 }}
        className="absolute -top-6 left-1/2 z-10 -translate-x-1/2"
      >
        <PinMark size={52} tone="paper" />
      </m.div>
      <div className="rounded-2xl border-[1.5px] border-edge bg-card p-6 pt-10" style={{ boxShadow: "8px 8px 0 #2a0a13" }}>
        <div className="flex items-center justify-between">
          <AnimatePresence mode="wait" initial={false}>
            <m.span
              key={steps[step].chip}
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -10, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className={`rounded-md border-[1.5px] border-edge px-2.5 py-1 font-mono text-2xs font-medium uppercase tracking-[0.12em] ${step === 3 ? "bg-success text-white" : step === 0 ? "bg-gold text-ink" : "bg-maroon text-paper"}`}
            >
              {steps[step].chip}
            </m.span>
          </AnimatePresence>
          <Money amount={30} className="text-xl font-medium text-maroon-ink" />
        </div>
        <h3 className="mt-4 font-display text-3xl font-black leading-none tracking-[-0.03em] text-dark">Print CPE Module</h3>
        <p className="mt-2 text-sm font-semibold text-muted">CIT-U Library → GLE Building</p>

        <div className="mt-5 min-h-[132px] border-t-2 border-dashed border-edge/30 pt-4">
          <AnimatePresence mode="wait" initial={false}>
            <m.div
              key={step}
              initial={{ y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -10, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.3, 0.7, 0.3, 1] }}
            >
              {step === 0 && (
                <div className="space-y-2.5">
                  <div className="h-3 w-4/5 rounded bg-ink/15" />
                  <div className="h-3 w-3/5 rounded bg-ink/15" />
                  <div className="mt-3 inline-flex rounded-lg border-[1.5px] border-edge bg-gold px-4 py-2 text-sm font-bold text-ink shadow-pin-sm">Pin it to the board</div>
                </div>
              )}
              {step === 1 && (
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-edge bg-gold font-display text-base font-extrabold text-ink">AC</span>
                  <div>
                    <p className="text-sm font-bold text-dark">Abejo C. accepted</p>
                    <p className="font-mono text-2xs font-medium uppercase tracking-[0.1em] text-gold-ink">BS CpE · 4.9 · verified</p>
                  </div>
                </div>
              )}
              {step === 2 && (
                <div className="space-y-2">
                  {["Picked up the printout", "On the way to GLE", "Proof photo sent"].map((line, i) => (
                    <div key={line} className="flex items-center gap-2 text-sm font-semibold text-dark">
                      <span className={`flex h-5 w-5 items-center justify-center rounded-full border-[1.5px] border-edge text-2xs ${i < 2 ? "bg-gold" : "bg-card"}`}>{i < 2 ? "✓" : ""}</span>
                      {line}
                    </div>
                  ))}
                </div>
              )}
              {step === 3 && (
                <div className="relative">
                  <p className="font-mono text-2xs font-medium uppercase tracking-[0.14em] text-muted">Handover code</p>
                  <p className="mt-1 font-mono text-4xl font-medium tracking-[0.12em] text-dark">482 915</p>
                  <m.span
                    initial={{ scale: 2.2, rotate: -16, opacity: 0 }}
                    animate={{ scale: 1, rotate: -8, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 420, damping: 18, delay: 0.15 }}
                    className="absolute -right-1 top-0 rounded-md border-[3px] border-maroon px-3 py-1 font-mono text-sm font-medium uppercase tracking-[0.14em] text-maroon-ink"
                  >
                    Paid ✓
                  </m.span>
                </div>
              )}
            </m.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export const HowItWorks = () => {
  const track = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const next = Math.min(steps.length - 1, Math.max(0, Math.floor(p * steps.length)));
    setStep((current) => (current === next ? current : next));
  });

  return (
    <section id="how-it-works" aria-labelledby="how-it-works-heading" className="grid-maroon relative border-b-[1.5px] border-edge bg-maroon text-paper">
      {/* Phones and tablets: a plain stack of tickets, no pinning */}
      <div className="px-4 py-16 sm:px-6 lg:hidden">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-gold">How it works</p>
        <h2 className="hd mt-3 text-[clamp(2.6rem,12vw,4.5rem)]">Four steps.<br />One errand.</h2>
        <ol className="mt-10 space-y-5">
          {steps.map((s, i) => (
            <li key={s.number} className="note-card rounded-2xl border-[1.5px] border-edge bg-cream p-5 text-dark" style={{ boxShadow: "6px 6px 0 #2a0a13", transform: `rotate(${i % 2 ? 1 : -1}deg)` }}>
              <span className="font-mono text-3xl font-medium text-maroon-ink">{s.number}</span>
              <h3 className="hd mt-1 text-3xl">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.description}</p>
            </li>
          ))}
        </ol>
      </div>

      {/* Desktop: the section pins while the ticket changes with the scroll */}
      <div ref={track} className="relative hidden h-[420vh] lg:block">
        <div className="sticky top-16 flex h-[calc(100dvh-4rem)] items-center overflow-hidden">
          <div className="mx-auto grid w-full max-w-[1400px] grid-cols-12 items-center gap-10 px-12">
            <div className="col-span-6">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-gold">How it works</p>
              <h2 id="how-it-works-heading" className="sr-only">How QuestGo works in four steps</h2>

              <div className="relative mt-6 h-[19rem]">
                <AnimatePresence mode="wait" initial={false}>
                  <m.div
                    key={step}
                    initial={{ y: 60, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -40, opacity: 0 }}
                    transition={{ duration: 0.4, ease: [0.3, 0.7, 0.3, 1] }}
                    className="absolute inset-0"
                  >
                    <span className="font-mono text-5xl font-medium text-gold">{steps[step].number}</span>
                    <p className="hd mt-1 text-paper" style={{ fontSize: "clamp(4.5rem, 9vw, 9rem)" }} aria-hidden>{steps[step].title}</p>
                    <p className="mt-5 max-w-md text-lg leading-relaxed text-paper/90">{steps[step].description}</p>
                  </m.div>
                </AnimatePresence>
              </div>

              <ol className="mt-8 flex items-center gap-3" aria-label="Progress">
                {steps.map((s, i) => (
                  <li key={s.number} className="flex items-center gap-3">
                    <span
                      aria-current={i === step ? "step" : undefined}
                      className={`flex h-9 w-9 items-center justify-center rounded-full border-[1.5px] font-mono text-xs font-medium transition-colors duration-300 ${i <= step ? "border-edge bg-gold text-ink" : "border-paper/40 text-paper/60"}`}
                    >
                      {s.number}
                    </span>
                    {i < steps.length - 1 && <span aria-hidden className={`h-[3px] w-10 rounded-full transition-colors duration-300 ${i < step ? "bg-gold" : "bg-cream/25"}`} />}
                  </li>
                ))}
              </ol>
            </div>

            <div className="col-span-6 flex justify-center">
              <TiltCard max={7} style={{ borderRadius: "1rem" }}>
                <div className="relative">
                  {[2, 1].map((layer) => (
                    <m.div
                      key={layer}
                      aria-hidden
                      animate={{ x: layer * (6 + step * 5), y: layer * (8 + step * 4), rotate: layer * (1.5 + step * 0.9) }}
                      transition={{ type: "spring", stiffness: 140, damping: 18 }}
                      className="absolute inset-0 rounded-2xl border-[1.5px] border-edge bg-cream"
                      style={{ opacity: 1 - layer * 0.25, boxShadow: "6px 6px 0 #2a0a13" }}
                    />
                  ))}
                  <Ticket step={step} />
                </div>
              </TiltCard>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
