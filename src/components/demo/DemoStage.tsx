"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { PinMark } from "@/components/ui/BrandMark";
import { RequesterScreen, RunnerScreen } from "./screens";

// Presentation mode: a scripted walkthrough with sample data only. It needs no
// login, network or database, so it cannot fail on the day.
const STEPS = [
  { title: "Two students, one campus", note: "Left: a student who needs a printout. Right: a runner with free time. Everyone is a verified CIT-U student." },
  { title: "Requester writes the quest", note: "Title, place and reward. That's the whole form. Payment is cash on delivery, in person." },
  { title: "Pinned. The runner is notified", note: "The quest is pinned for 30 minutes and appears on every nearby runner's board instantly." },
  { title: "Runner opens the details", note: "Everything needed is on one screen. Only one runner can accept it, which prevents disputes." },
  { title: "Accepted", note: "The quest leaves the board for everyone else. The requester sees who is coming and their rating." },
  { title: "They coordinate in chat", note: "Messenger unlocks only after acceptance, so strangers can't message each other." },
  { title: "Delivered, with proof", note: "The runner sends a proof photo. The requester confirms and gets the handover code." },
  { title: "Handover. Done.", note: "The runner enters the code, the quest completes and cash changes hands. Both sides can rate." },
] as const;

const PHONE_W = 320;
const PHONE_H = 660;
const STEP_MS = 5200;

function Phone({ label, children, scale }: { label: string; children: React.ReactNode; scale: number }) {
  return (
    <div style={{ width: PHONE_W * scale, height: (PHONE_H + 30) * scale }} className="shrink-0">
      <div style={{ width: PHONE_W, transform: `scale(${scale})`, transformOrigin: "top left" }}>
        <p className="mb-2 text-center font-mono text-xs font-medium uppercase tracking-[0.2em] text-gold">{label}</p>
        <div className="relative overflow-hidden rounded-[2.4rem] border-[3px] border-paper/90 bg-cream" style={{ height: PHONE_H, boxShadow: "0 0 0 6px #2a0a13, 10px 14px 0 6px #0c0708" }}>
          <div className="absolute left-1/2 top-2 z-20 h-5 w-24 -translate-x-1/2 rounded-full bg-ink" aria-hidden />
          <div className="flex h-full flex-col pt-7 text-dark">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function DemoStage() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [notes, setNotes] = useState(false);
  const [chrome, setChrome] = useState(true);
  const [scale, setScale] = useState(0);
  const root = useRef<HTMLDivElement>(null);

  const go = useCallback((n: number) => setStep(Math.min(STEPS.length - 1, Math.max(0, n))), []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = Number(params.get("step"));
    // Reading the URL once on mount is the point of this effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (Number.isFinite(fromUrl) && params.has("step")) { setStep(Math.min(STEPS.length - 1, Math.max(0, fromUrl))); setPlaying(params.get("auto") !== "0"); }
    if (params.get("notes") === "1") setNotes(true);
  }, []);

  useEffect(() => {
    const fit = () => {
      const side = window.innerWidth >= 900;
      const byH = (window.innerHeight - (chrome ? 230 : 130) - (notes ? 90 : 0)) / (PHONE_H + 30);
      const byW = side ? (window.innerWidth - 120) / 2 / PHONE_W : (window.innerWidth - 40) / PHONE_W;
      setScale(Math.max(0.35, Math.min(1.15, byH, byW)));
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [chrome, notes]);

  useEffect(() => {
    if (!playing || step >= STEPS.length - 1) return;
    const id = window.setTimeout(() => setStep((s) => Math.min(STEPS.length - 1, s + 1)), STEP_MS);
    return () => window.clearTimeout(id);
  }, [playing, step]);

  useEffect(() => {
    if (step === STEPS.length - 1 && "vibrate" in navigator) navigator.vibrate([20, 40, 30]);
  }, [step]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && /INPUT|TEXTAREA/.test(event.target.tagName)) return;
      if (event.key === "ArrowRight" || event.key === "PageDown") { setPlaying(false); setStep((s) => Math.min(STEPS.length - 1, s + 1)); }
      else if (event.key === "ArrowLeft" || event.key === "PageUp") { setPlaying(false); setStep((s) => Math.max(0, s - 1)); }
      else if (event.key === " ") { event.preventDefault(); setPlaying((p) => !p); }
      else if (event.key.toLowerCase() === "r") { setStep(0); setPlaying(true); }
      else if (event.key.toLowerCase() === "n") setNotes((v) => !v);
      else if (event.key.toLowerCase() === "h") setChrome((v) => !v);
      else if (event.key.toLowerCase() === "f") {
        if (document.fullscreenElement) void document.exitFullscreen();
        else void root.current?.requestFullscreen?.();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const current = STEPS[step];

  return (
    <div ref={root} className="grid-maroon relative flex h-dvh flex-col overflow-hidden bg-maroon-deep text-paper">
      {chrome && (
        <header className="relative z-10 flex items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link href="/" className="inline-flex items-center gap-2 font-display text-xl font-extrabold lowercase tracking-tight" style={{ fontVariationSettings: "'wdth' 85" }}>
            <PinMark size={30} />questgo <span className="ml-2 rounded border border-gold/60 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-gold">demo</span>
          </Link>
          <p className="hidden font-mono text-2xs font-medium uppercase tracking-[0.12em] text-paper/60 md:block">Space play/pause · ← → step · R restart · N notes · H hide controls · F fullscreen</p>
        </header>
      )}

      <main className="relative z-10 flex flex-1 flex-col items-center justify-center gap-5 px-4 pb-4">
        <div className="text-center" aria-live="polite">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-gold">Step {step + 1} of {STEPS.length}</p>
          <h1 key={step} className="hd animate-fade-up mt-2 text-[clamp(1.9rem,4.2vw,3.6rem)]">{current.title}</h1>
        </div>

        <div className="flex flex-col items-center justify-center gap-8 min-[900px]:flex-row min-[900px]:items-start" style={{ opacity: scale ? 1 : 0, transition: "opacity 200ms" }}>
          <Phone label="Requester" scale={scale || 1}><RequesterScreen key={`r${step}`} step={step} /></Phone>
          <Phone label="Runner" scale={scale || 1}><RunnerScreen key={`n${step}`} step={step} /></Phone>
        </div>

        {notes && <p className="max-w-2xl rounded-xl border-[1.5px] border-gold/50 bg-ink/70 px-4 py-3 text-center text-sm leading-relaxed text-paper/90">{current.note}</p>}
      </main>

      {chrome && (
        <footer className="relative z-10 flex flex-wrap items-center justify-center gap-3 px-4 pb-5">
          <button type="button" onClick={() => { setPlaying(false); go(step - 1); }} disabled={step === 0} className="h-11 rounded-lg border-[1.5px] border-paper/40 px-4 text-sm font-bold disabled:opacity-40">Back</button>
          <button type="button" onClick={() => setPlaying((p) => !p)} className="h-11 min-w-24 rounded-lg border-[1.5px] border-edge bg-gold px-4 text-sm font-bold text-ink">{playing ? "Pause" : "Play"}</button>
          <button type="button" onClick={() => { setPlaying(false); go(step + 1); }} disabled={step === STEPS.length - 1} className="h-11 rounded-lg border-[1.5px] border-paper/40 px-4 text-sm font-bold disabled:opacity-40">Next</button>
          <button type="button" onClick={() => { setStep(0); setPlaying(true); }} className="h-11 rounded-lg border-[1.5px] border-paper/40 px-4 text-sm font-bold">Restart</button>
          <button type="button" onClick={() => setNotes((v) => !v)} aria-pressed={notes} className="h-11 rounded-lg border-[1.5px] border-paper/40 px-4 text-sm font-bold">Notes</button>
          <ol className="flex items-center gap-1.5" aria-label="Progress">
            {STEPS.map((s, i) => (
              <li key={s.title}><button type="button" aria-label={`Go to step ${i + 1}`} aria-current={i === step ? "step" : undefined} onClick={() => { setPlaying(false); go(i); }} className={`h-2.5 rounded-full transition-all duration-300 ${i === step ? "w-8 bg-gold" : i < step ? "w-2.5 bg-gold/60" : "w-2.5 bg-cream/30"}`} /></li>
            ))}
          </ol>
        </footer>
      )}
    </div>
  );
}
