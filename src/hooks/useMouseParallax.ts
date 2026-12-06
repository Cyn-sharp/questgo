"use client";

import { useRef } from "react";

/**
 * Pointer parallax without re-rendering: writes the pointer position, relative
 * to the section, as the CSS variables --px and --py (each -intensity..intensity)
 * on the section, at most once per animation frame. Children move with
 * transform: translate3d(calc(var(--px, 0) * 8px), calc(var(--py, 0) * 8px), 0).
 *
 * Usage:
 *   const { ref, onMouseMove, onMouseLeave } = useMouseParallax<HTMLElement>(1.5);
 */
export function useMouseParallax<T extends HTMLElement = HTMLElement>(intensity = 1.5) {
  const ref = useRef<T>(null);
  const target = useRef({ x: 0, y: 0 });
  const rafId = useRef<number | null>(null);

  const flush = () => {
    rafId.current = null;
    const node = ref.current;
    if (!node) return;
    node.style.setProperty("--px", target.current.x.toFixed(3));
    node.style.setProperty("--py", target.current.y.toFixed(3));
  };
  const schedule = () => {
    if (rafId.current == null) rafId.current = requestAnimationFrame(flush);
  };

  const onMouseMove = (event: React.MouseEvent<T>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const clamp = (value: number) => Math.max(-intensity, Math.min(intensity, value));
    target.current = {
      x: clamp((((event.clientX - rect.left) / rect.width) * 2 - 1) * intensity),
      y: clamp((((event.clientY - rect.top) / rect.height) * 2 - 1) * intensity),
    };
    schedule();
  };

  const onMouseLeave = () => {
    target.current = { x: 0, y: 0 };
    schedule();
  };

  return { ref, onMouseMove, onMouseLeave };
}
