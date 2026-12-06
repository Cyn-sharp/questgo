import Image from "next/image";

export function LoginWelcomeSection() {
  return (
    <aside
      className="flex w-full flex-col justify-between gap-12 bg-maroon-deep p-8 lg:w-1/2 lg:p-16"
      aria-labelledby="welcome-heading"
    >
      <header className="inline-flex items-center gap-4">
        <div
          className="relative h-[60px] w-[60px] overflow-hidden rounded-xl bg-maroon"
          role="img"
          aria-label="QuestGo logo"
        >
          <Image src="/logo.svg" alt="" fill sizes="60px" className="object-contain" />
        </div>
        <div className="inline-flex flex-col gap-0.5">
          <span className="font-display text-2xl font-extrabold text-white">QuestGo</span>
          <span className="font-sans text-xs font-semibold tracking-[0.18px] text-gold-deep">
            CIT-U WILDCAT GIGS
          </span>
        </div>
      </header>

      <section className="flex max-w-2xl flex-col gap-4">
        <h1 id="welcome-heading" className="font-display text-4xl font-extrabold leading-tight">
          <span className="text-white">Welcome Back to </span>
          <span className="text-gold-bright">QuestGo.</span>
        </h1>
        <p className="font-sans text-lg leading-relaxed text-cream">
          Your next Quest is waiting. Hop on to resolve pending tasks, deliver favors, or post something you need completed today.
        </p>
      </section>

      <footer className="inline-flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-1 rounded-full border border-parchment bg-cream px-2 py-1 font-sans text-xs font-semibold tracking-[0.06px] text-maroon">
          <span aria-hidden="true">&#10003;</span> CIT-U VERIFIED
        </span>
        <p className="font-sans text-ui text-parchment">Safer peer-to-peer campus platform</p>
      </footer>
    </aside>
  );
}
