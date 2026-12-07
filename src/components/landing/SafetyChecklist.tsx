"use client";

import { useState } from "react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

const safetyChecks = [
  { title: "Official @cit.edu email verification", description: "Only students with a valid CIT-U email can register, keeping QuestGo limited to verified students." },
  { title: "One verified account per student profile", description: "Each user is connected to one verified account, reducing duplicate or misleading profiles." },
  { title: "One dedicated Quest Runner per task", description: "Once a Quest is accepted, it leaves the available list so only one Quest Runner handles it." },
  { title: "Automatic 30-minute Quest expiration", description: "Unaccepted Quests expire after 30 minutes, keeping requests current and preventing stale tasks." },
  { title: "Secure chat messenger after acceptance", description: "Requesters and Quest Runners can coordinate details and meet-ups through Messenger after acceptance." },
  { title: "Instant report and blocking tools", description: "Users can report or block problematic accounts or Quests, with administrators available to review reports." },
  { title: "Transparent ratings and reputation status", description: "Ratings, feedback, profiles, and Quest history help students understand activity and build trust." },
  { title: "No-risk cash on delivery payment flow", description: "The agreed reward is given when the Quest is completed according to the agreed meet-up arrangement." },
];

export const SafetyChecklist = () => {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="safety" aria-labelledby="safety-checklist-title" className="border-b-[1.5px] border-edge bg-paper-2 px-4 py-20 sm:px-6 md:px-12 md:py-28">
      <div className="mx-auto grid max-w-[1400px] gap-12 lg:grid-cols-12">
        <ScrollReveal className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-maroon-ink">The checklist</p>
            <h2 id="safety-checklist-title" className="hd mt-3 text-dark" style={{ fontSize: "clamp(2.8rem, 7vw, 6rem)" }}>
              Campus <span className="lt text-maroon-ink" style={{ fontSize: "1.04em" }}>safety</span> first
            </h2>
            <p className="mt-5 max-w-sm text-md leading-relaxed text-muted">Multiple layers of verification and transparency. Tap a line to see how it works.</p>
          </div>
        </ScrollReveal>

        <ul aria-label="Campus safety protections" className="m-0 list-none space-y-3 p-0 lg:col-span-7">
          {safetyChecks.map((check, index) => {
            const isOpen = open === index;
            return (
              <li key={check.title}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : index)}
                  onMouseEnter={() => window.matchMedia("(hover: hover)").matches && setOpen(index)}
                  className={`group flex w-full items-start gap-4 rounded-xl border-[1.5px] border-edge px-4 py-4 text-left transition-[background-color,box-shadow,transform] duration-200 ${isOpen ? "bg-maroon text-paper shadow-pin" : "bg-card text-dark shadow-pin-sm hover:-translate-y-px"}`}
                >
                  <span className={`mt-0.5 font-mono text-sm font-medium ${isOpen ? "text-gold" : "text-maroon-ink"}`}>{String(index + 1).padStart(2, "0")}</span>
                  <span className="flex-1">
                    <span className="block text-md font-bold leading-snug">{check.title}</span>
                    <span className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                      <span className="overflow-hidden">
                        <span className="mt-2 block text-sm leading-relaxed text-paper/90">{check.description}</span>
                      </span>
                    </span>
                  </span>
                  <span aria-hidden className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-[1.5px] border-edge text-sm font-bold transition-transform duration-300 ${isOpen ? "rotate-45 bg-gold text-ink" : "bg-cream text-ink"}`}>+</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};
