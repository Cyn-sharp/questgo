import { PinMark } from "@/components/ui/BrandMark";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { TiltCard } from "@/components/ui/TiltCard";

const testimonials = [
  { id: 1, name: "Charity T. Ricabo", role: "BSCPE - 3", initials: "CR", tilt: -2, quote: "Forgot my scientific calculator before my major exam at the ST Building. Posted a quest and someone delivered one to my classroom door in 10 minutes flat! Saved my grade." },
  { id: 2, name: "Clark Jaca", role: "BSCPE - 4", initials: "CJ", tilt: 1.5, quote: "I earn extra cash between my vacant periods by buying lunches for classmates at the main canteen. It's easily the best and safest side hustle on campus." },
  { id: 3, name: "Shaun Andrew Lastimosa", role: "BSCPE - 2", initials: "SL", tilt: -1, quote: "The student-only verification is what sold me. I feel incredibly safe knowing only fellow verified Technologians are accepting my tasks or helping me out." },
];

export const TestimonialsSection = () => (
  <section className="grid-paper border-b-[1.5px] border-edge bg-cream px-4 py-20 sm:px-6 md:px-12 md:py-28" aria-labelledby="wall-heading">
    <div className="mx-auto max-w-[1400px]">
      <ScrollReveal>
        <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-maroon-ink">Wildcat wall of fame</p>
        <h2 id="wall-heading" className="hd mt-3 max-w-4xl text-dark" style={{ fontSize: "clamp(2.8rem, 7vw, 6rem)" }}>
          Loved by CIT-U <span className="lt text-maroon-ink" style={{ fontSize: "1.04em" }}>students</span>
        </h2>
      </ScrollReveal>

      <div className="mt-16 grid items-start gap-12 md:grid-cols-3 md:gap-8">
        {testimonials.map((t, i) => (
          <ScrollReveal key={t.id} delayMs={i * 120}>
            <TiltCard rotate={t.tilt} style={{ marginTop: i === 1 ? "2rem" : 0, borderRadius: "1rem" }}>
            <figure
              className="relative rounded-2xl border-[1.5px] border-edge bg-card p-7 pt-10"
              style={{ boxShadow: "6px 6px 0 #1b1416" }}
            >
              <span className="absolute -top-5 left-1/2 -translate-x-1/2" aria-hidden><PinMark size={40} tone="paper" /></span>
              <blockquote className="text-md font-semibold leading-relaxed text-dark">&ldquo;{t.quote}&rdquo;</blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t-2 border-dashed border-edge/25 pt-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-edge bg-gold font-display text-sm font-extrabold text-ink">{t.initials}</span>
                <span>
                  <span className="block text-sm font-bold text-dark">{t.name}</span>
                  <span className="block font-mono text-2xs font-medium uppercase tracking-[0.12em] text-gold-ink">{t.role}</span>
                </span>
              </figcaption>
            </figure>
            </TiltCard>
          </ScrollReveal>
        ))}
      </div>
    </div>
  </section>
);
