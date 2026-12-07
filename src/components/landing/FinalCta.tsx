"use client";

import Link from "next/link";
import { useMouseParallax } from "@/hooks/useMouseParallax";
import { ThrowPin } from "./ThrowPin";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export const FinalCta = () => {
  const { ref, onMouseMove, onMouseLeave } = useMouseParallax<HTMLElement>(1.5);
  // The same element is the parallax root and the board the pin toy sticks into.

  return (
    <section
      ref={ref}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className="grid-maroon relative overflow-hidden bg-maroon px-4 py-24 text-paper sm:px-6 md:px-12 md:py-36"
      aria-labelledby="final-cta-heading"
    >
      <ThrowPin boardRef={ref} />

      <ScrollReveal>
        <div className="relative mx-auto max-w-[1400px]">
          <h2 id="final-cta-heading" className="hd" style={{ fontSize: "clamp(3.4rem, 11vw, 10rem)" }}>
            Pin your<br />
            <span className="lt text-gold" style={{ fontSize: "1.04em" }}>first</span> quest.
          </h2>
          <p className="mt-8 max-w-md text-md leading-relaxed text-paper/90 sm:text-lg">
            Join the CIT-U student community and turn everyday tasks into opportunities.
          </p>
          <div
            className="mt-10 flex flex-wrap items-center gap-4"
            style={{ transform: "translate3d(calc(var(--px, 0) * 8px), calc(var(--py, 0) * 8px), 0)", transition: "transform 0.2s ease-out" }}
          >
            <Link
              href="/register"
              className="inline-flex min-h-12 items-center rounded-control border-[1.5px] border-edge bg-gold px-7 py-3.5 text-md font-bold text-ink shadow-[3px_3px_0_#2a0a13] transition-[transform,box-shadow] duration-150 hover:-translate-x-px hover:-translate-y-px hover:shadow-[5px_5px_0_#2a0a13] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
            >
              Create an account
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-12 items-center rounded-control border-[1.5px] border-paper px-7 py-3.5 text-md font-bold text-paper transition-colors duration-150 hover:bg-cream hover:text-maroon-ink"
            >
              Log in
            </Link>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
};
