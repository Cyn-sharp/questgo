import Link from "next/link";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

// One check for everyone: an approved CIT-U ID lets a student both post and run quests.
const STEPS = [
  { n: "1", title: "Sign up", body: "Create your QuestGo account and send a photo of your CIT-U ID." },
  { n: "2", title: "Get verified", body: "An administrator checks your ID. Once it's approved, you can post and run quests." },
  { n: "3", title: "Start earning", body: "Pick quests from classmates that fit your free time between classes." },
];

export function RunnerCta() {
  return (
    <section id="runner" className="grid-maroon border-b-[1.5px] border-dark bg-maroon px-4 py-20 text-cream sm:px-6 md:px-12 md:py-28" aria-labelledby="runner-heading">
      <ScrollReveal>
        <div className="mx-auto grid max-w-[1400px] gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-gold">For runners</p>
            <h2 id="runner-heading" className="hd mt-3" style={{ fontSize: "clamp(2.8rem, 7vw, 6rem)" }}>
              Free between classes? <span className="lt text-gold" style={{ fontSize: "1.04em" }}>earn</span> on campus
            </h2>
            <p className="mt-6 max-w-md text-md leading-relaxed text-cream/90 sm:text-lg">
              Every verified CIT-U student can run quests. There&apos;s no separate application: once your ID is approved, you&apos;re ready.
            </p>
            <Link
              href="/register"
              className="mt-8 inline-flex min-h-12 items-center rounded-control border-[1.5px] border-dark bg-gold px-6 py-3 text-md font-bold text-dark shadow-[3px_3px_0_#2a0a13] transition-[transform,box-shadow] duration-150 hover:-translate-x-px hover:-translate-y-px hover:shadow-[5px_5px_0_#2a0a13] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
            >
              Create your account
            </Link>
            <p className="mt-4 text-xs text-cream/80">
              Read the <Link href="/runner-terms" className="underline underline-offset-2">Runner Terms</Link> first.
            </p>
          </div>

          <ol className="m-0 grid list-none gap-4 p-0 lg:col-span-6 lg:pl-10">
            {STEPS.map((step, i) => (
              <li
                key={step.n}
                className="note-card flex gap-4 rounded-2xl border-[1.5px] border-dark bg-cream p-5 text-dark"
                style={{ boxShadow: "6px 6px 0 #2a0a13", transform: `translateX(${i * 18}px) rotate(${i === 1 ? 0.8 : -0.8}deg)` }}
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[1.5px] border-dark bg-gold font-mono text-lg font-medium">{step.n}</span>
                <div>
                  <h3 className="hd text-2xl">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </ScrollReveal>
    </section>
  );
}
