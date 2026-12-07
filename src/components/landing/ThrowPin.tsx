"use client";

import { useRef, useState } from "react";
import { PinMark } from "@/components/ui/BrandMark";

// A pin you can grab and press into the board. Drag it anywhere in the section
// and let go: it sticks where it lands, with a small thud. It is a toy, and a
// proof that the whole page is a board, not a screenshot.
type Stuck = { id: number; x: number; y: number; r: number };

export function ThrowPin({ boardRef }: { boardRef: React.RefObject<HTMLElement | null> }) {
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const [stuck, setStuck] = useState<Stuck[]>([]);
  const nextId = useRef(0);

  const toBoard = (clientX: number, clientY: number) => {
    const rect = boardRef.current?.getBoundingClientRect();
    return rect ? { x: clientX - rect.left, y: clientY - rect.top } : { x: 0, y: 0 };
  };

  const onDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag(toBoard(event.clientX, event.clientY));
  };

  const onMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (drag) setDrag(toBoard(event.clientX, event.clientY));
  };

  const onUp = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!drag) return;
    const at = toBoard(event.clientX, event.clientY);
    event.currentTarget.releasePointerCapture(event.pointerId);
    setDrag(null);
    setStuck((list) => [...list.slice(-39), { id: nextId.current++, x: at.x, y: at.y, r: (Math.random() - 0.5) * 50 }]);
    if ("vibrate" in navigator) navigator.vibrate(12);
  };

  return (
    <>
      {stuck.map((pin) => (
        <span key={pin.id} aria-hidden className="pin-land pointer-events-none absolute z-10" style={{ left: pin.x - 22, top: pin.y - 22 }}>
          <span className="block" style={{ transform: `rotate(${pin.r}deg)` }}>
            <PinMark size={44} tone="maroon" />
          </span>
        </span>
      ))}

      {drag && (
        <span aria-hidden className="pointer-events-none absolute z-30" style={{ left: drag.x - 40, top: drag.y - 40, transform: "scale(1.25) rotate(-12deg)", filter: "drop-shadow(8px 12px 0 rgba(42,10,19,.5))" }}>
          <PinMark size={80} tone="maroon" />
        </span>
      )}

      <div className="absolute bottom-6 right-5 z-20 flex flex-col items-center gap-2 md:bottom-12 md:right-14">
        <button
          type="button"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={() => setDrag(null)}
          aria-label="Pin toy: drag it onto the board and let go"
          className={`touch-none select-none rounded-full outline-none transition-transform duration-150 focus-visible:ring-4 focus-visible:ring-gold ${drag ? "scale-90 opacity-30" : "cursor-grab hover:-rotate-6 hover:scale-105"}`}
        >
          <PinMark size={96} tone="maroon" />
        </button>
        <p className="font-mono text-2xs font-medium uppercase tracking-[0.16em] text-paper/80">
          {stuck.length ? `${stuck.length} pinned` : "drag me onto the board"}
        </p>
        {stuck.length > 0 && (
          <button type="button" onClick={() => setStuck([])} className="font-mono text-2xs font-medium uppercase tracking-[0.16em] text-gold underline underline-offset-4">pull them out</button>
        )}
      </div>
    </>
  );
}
