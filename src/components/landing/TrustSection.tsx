import { ScrollReveal } from "@/components/ui/ScrollReveal";

const trustCards = [
  { tag: "A", title: "CIT-U verified", description: "Students register with their official @cit.edu email, and an administrator checks their ID.", tilt: -1.5 },
  { tag: "B", title: "One runner per quest", description: "Each quest can only be accepted by one runner at a time, which prevents disputes.", tilt: 1 },
  { tag: "C", title: "Cash on delivery", description: "Payment is made directly, in person, once the quest is verified complete.", tilt: -0.8 },
];

export const TrustSection = () => (
  <section className="grid-paper border-b-[1.5px] border-dark bg-cream px-4 py-20 sm:px-6 md:px-12 md:py-28" aria-labelledby="trust-section-heading">
    <div className="mx-auto max-w-[1400px]">
      <ScrollReveal>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 id="trust-section-heading" className="hd max-w-3xl text-dark" style={{ fontSize: "clamp(2.8rem, 7vw, 6rem)" }}>
            Built for the <span className="lt text-maroon" style={{ fontSize: "1.04em" }}>CIT-U</span> student community
          </h2>
          <p className="max-w-xs text-md leading-relaxed text-muted">Safer, local, student-to-student exchanges designed around university life.</p>
        </div>
      </ScrollReveal>

      <div className="mt-14 grid gap-8 md:grid-cols-3">
        {trustCards.map((card, index) => (
          <ScrollReveal key={card.title} delayMs={index * 110}>
            <article
              className="note-card flex h-full min-h-[260px] flex-col justify-between rounded-2xl border-[1.5px] border-dark bg-card p-7"
              style={{ boxShadow: "6px 6px 0 #1b1416", transform: `rotate(${card.tilt}deg)` }}
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full border-[1.5px] border-dark bg-gold font-mono text-lg font-medium text-dark">{card.tag}</span>
              <div>
                <h3 className="hd mt-10 text-4xl text-dark">{card.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted sm:text-md">{card.description}</p>
              </div>
            </article>
          </ScrollReveal>
        ))}
      </div>
    </div>
  </section>
);
