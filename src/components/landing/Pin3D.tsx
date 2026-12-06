"use client";

import { useState } from "react";

// The QuestGo pin as a solid object. Stacked copies of the mark, each pushed a
// little deeper and darker, give it real thickness when it tilts. The tilt
// (--mx, --my) and the scroll sink (--sp) are CSS variables set by the hero, so
// nothing here re-renders while the mouse moves.
const LAYERS = 9;
const STEP = 3.2;

function shade(t: number, from: [number, number, number], to: [number, number, number]) {
  const c = from.map((v, i) => Math.round(v + (to[i] - v) * t));
  return `rgb(${c[0]} ${c[1]} ${c[2]})`;
}

function Layer({ depth, size }: { depth: number; size: number }) {
  const t = depth / (LAYERS - 1);
  const front = depth === 0;
  const ring = front ? "#7a1f32" : shade(t, [96, 22, 40], [46, 9, 18]);
  const needle = front ? "#e0b33a" : shade(t, [150, 112, 24], [70, 52, 10]);
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      aria-hidden
      className="absolute inset-0"
      style={{ transform: `translateZ(${-depth * STEP}px)` }}
    >
      {front && (
        <g stroke="#1b1416" strokeLinecap="round" fill="none">
          <circle cx="50" cy="50" r="30" strokeWidth="18" />
          <polygon points="72,79 79,72 102,102" strokeWidth="11" strokeLinejoin="round" />
        </g>
      )}
      <circle cx="50" cy="50" r="30" fill="none" stroke={ring} strokeWidth="13" />
      <polygon points="72,79 79,72 102,102" fill={needle} stroke={needle} strokeWidth="4" strokeLinejoin="round" />
      {front && (
        <>
          <circle cx="50" cy="50" r="10" fill="#1b1416" />
          <circle cx="50" cy="50" r="7" fill="#e0b33a" />
          <path d="M21.8 39.7 A30 30 0 0 1 39.7 21.8" fill="none" stroke="#f7f1e4" strokeWidth="3.2" strokeLinecap="round" opacity=".6" />
        </>
      )}
    </svg>
  );
}

export function Pin3D({ size = 200, className }: { size?: number; className?: string }) {
  const [presses, setPresses] = useState(0);

  const press = () => {
    setPresses((n) => n + 1);
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(14);
  };

  return (
    <div className={className}>
      <button
        type="button"
        onClick={press}
        aria-label="Press the pin"
        className="relative block cursor-pointer rounded-full outline-none focus-visible:ring-4 focus-visible:ring-gold focus-visible:ring-offset-2"
        style={{ width: size, height: size, perspective: 900 }}
      >
        <span className="pin3d" style={{ width: size, height: size }}>
          <span className="pin3d-float block" style={{ width: size, height: size }}>
            <span key={presses} className={`block ${presses ? "pin3d-slam" : ""}`} style={{ width: size, height: size, transformStyle: "preserve-3d", position: "relative" }}>
              {/* flat ink shadow on the board */}
              <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden className="absolute inset-0 opacity-20" style={{ transform: `translate3d(12px, 14px, ${-LAYERS * STEP - 6}px)` }}>
                <circle cx="50" cy="50" r="30" fill="none" stroke="#1b1416" strokeWidth="13" />
                <polygon points="72,79 79,72 102,102" fill="#1b1416" stroke="#1b1416" strokeWidth="4" strokeLinejoin="round" />
              </svg>
              {Array.from({ length: LAYERS }, (_, i) => LAYERS - 1 - i).map((depth) => (
                <Layer key={depth} depth={depth} size={size} />
              ))}
            </span>
          </span>
        </span>
        {presses > 0 && <span key={`r${presses}`} aria-hidden className="pin-ripple" />}
      </button>
      <p className="mt-3 text-center font-mono text-2xs font-medium uppercase tracking-[0.16em] text-maroon-ink" aria-live="polite">
        {presses === 0 ? "↑ press the pin" : `pinned ×${presses}`}
      </p>
    </div>
  );
}
