"use client";

import { useLayoutEffect, useRef } from "react";

// Types its text in with a caret, once per tab session per `id`. The full text is
// in the server HTML (so it is readable without JS and never shifts the layout);
// on first view it is cleared before paint and typed back. Skipped under reduced motion.
export function TypedText({ text, id, delay = 0, className }: { text: string; id: string; delay?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const key = `qg-typed-${id}`;
    let seen = false;
    try { seen = sessionStorage.getItem(key) === "1"; sessionStorage.setItem(key, "1"); } catch {}
    if (seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    el.textContent = "";
    el.classList.add("typing");
    let n = 0;
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      n += 1;
      el.textContent = text.slice(0, n);
      if (n < text.length) timer = setTimeout(step, 24 + Math.random() * 30);
      else timer = setTimeout(() => el.classList.remove("typing"), 600);
    };
    timer = setTimeout(step, delay);
    return () => { clearTimeout(timer); el.textContent = text; el.classList.remove("typing"); };
  }, [text, id, delay]);

  return <span ref={ref} className={className} aria-label={text}>{text}</span>;
}
