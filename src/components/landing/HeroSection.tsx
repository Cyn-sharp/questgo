"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useRef, useState } from "react";
import { QuestCard } from "./QuestCard";
import { Money } from "@/components/ui/Money";

type FloatingCardProps = {
  width: number;
  rotate: number;
  duration: number;
  delay: number;
  children: React.ReactNode;
  mouseX: number;
  mouseY: number;
  depth?: number;
};

const FloatingCard = ({
  width,
  rotate,
  duration,
  delay,
  children,
  mouseX,
  mouseY,
  depth = 1,
}: FloatingCardProps) => {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const start = useRef({ x: 0, y: 0 });

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { x: e.clientX - offset.x, y: e.clientY - offset.y };
    setDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setOffset({
      x: e.clientX - start.current.x,
      y: e.clientY - start.current.y,
    });
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.releasePointerCapture(e.pointerId);
    setDragging(false);
    setOffset({ x: 0, y: 0 });
  };

  const maxTiltDeg = 10;
  const maxShiftPx = 16;
  const tiltX = -(mouseY * maxTiltDeg * depth);
  const tiltY = mouseX * maxTiltDeg * depth;
  const shiftX = mouseX * maxShiftPx * depth;
  const shiftY = mouseY * maxShiftPx * depth;

  return (
    <div
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      className={`touch-none select-none ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        transition: dragging ? "none" : "transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)",
        zIndex: dragging ? 50 : undefined,
        position: "relative",
      }}
    >
      <div
        style={{
          transform: `perspective(700px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) rotate(${rotate}deg) translate3d(${shiftX}px, ${shiftY}px, 0)`,
          transition: "transform 0.25s ease-out",
        }}
      >
        <div
          style={{
            animation: dragging ? "none" : `float ${duration}s ease-in-out ${delay}s infinite`,
          }}
        >
          <div className="paper-shine rounded-xl px-4 py-3" style={{ width }}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export const HeroSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const rafId = useRef<number | null>(null);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  const flush = () => {
    setMouse({ ...target.current });
    rafId.current = null;
  };

  const onMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    target.current = { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) };
    if (rafId.current == null) rafId.current = requestAnimationFrame(flush);
  };

  const onMouseLeave = () => {
    target.current = { x: 0, y: 0 };
    if (rafId.current == null) rafId.current = requestAnimationFrame(flush);
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className="grid-paper relative w-full overflow-hidden border-b-[1.5px] border-dark bg-cream px-4 pb-16 pt-10 sm:px-6 md:px-12 md:pb-24 md:pt-14"
    >
      <div className="relative z-10 mx-auto grid max-w-[1400px] grid-cols-1 gap-x-10 gap-y-10 lg:grid-cols-12">
        {/* Headline */}
        <div className="lg:col-span-7">
          <p className="animate-fade-up inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.18em] text-maroon">
            <span aria-hidden className="h-2 w-2 rounded-full bg-maroon animate-soft-pulse" />
            CIT-U campus errands · for verified students
          </p>

          <h1 className="hd mt-5 text-dark" style={{ fontSize: "clamp(3.4rem, 9.4vw, 8.6rem)" }}>
            <span className="line-mask"><span style={{ ["--d" as string]: "100ms" }}>Pin it.</span></span>
            <span className="line-mask"><span style={{ ["--d" as string]: "230ms" }}>Someone will</span></span>
            <span className="line-mask">
              <span style={{ ["--d" as string]: "360ms" }}>
                <span className="relative inline-block">
                  <span className="lt text-maroon" style={{ fontSize: "1.04em" }}>run</span>
                  <svg viewBox="0 0 160 30" preserveAspectRatio="none" aria-hidden className="absolute -bottom-[0.1em] -left-[0.04em] h-[0.2em] w-[calc(100%+0.1em)]" fill="none">
                    <path className="pen" pathLength={1} style={{ ["--d" as string]: "1000ms" }} d="M3 20 C40 6, 90 4, 156 14" stroke="#e0b33a" strokeWidth="7" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                  </svg>
                </span>{" "}
                it.
              </span>
            </span>
          </h1>

          <p className="animate-fade-up delay-300 mt-8 max-w-md text-md leading-relaxed text-dark sm:text-lg">
            Need a quick favor? Post a quest. Want extra cash? Run one. QuestGo connects CIT-U students who need help with everyday errands to verified students who are free to do them.
          </p>

          <div
            className="animate-fade-up delay-300 mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center"
            style={{ transform: `translate3d(${mouse.x * 6}px, ${mouse.y * 4}px, 0)`, transition: "transform 0.25s ease-out" }}
          >
            <Link
              href="/login"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-control border-[1.5px] border-dark bg-gold px-6 py-3.5 text-md font-bold text-dark shadow-pin-sm transition-[transform,box-shadow] duration-150 hover:-translate-x-px hover:-translate-y-px hover:shadow-pin active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
            >
              Find a quest
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-12 items-center justify-center rounded-control border-[1.5px] border-dark bg-card px-6 py-3.5 text-md font-bold text-dark shadow-pin-sm transition-[transform,box-shadow] duration-150 hover:-translate-x-px hover:-translate-y-px hover:shadow-pin active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
            >
              Post a quest
            </Link>
          </div>
        </div>

        {/* Stage: floating cards, the Print CPE ticket in the middle */}
        <div className="relative mx-auto flex min-h-[520px] w-full max-w-md items-center justify-center lg:col-span-5 lg:max-w-none">
          <div
            className="relative z-10 flex w-full justify-center"
            style={{
              transform: `perspective(900px) rotateX(${-mouse.y * 4}deg) rotateY(${mouse.x * 4}deg) translate3d(${mouse.x * 8}px, ${mouse.y * 8}px, 0)`,
              transition: "transform 0.25s ease-out",
            }}
          >
            <div className="pin-land" style={{ ["--d" as string]: "450ms" }}>
              <QuestCard />
            </div>
          </div>

          <div className="pin-land absolute left-0 top-2 z-20 scale-90 sm:scale-100 lg:-left-6" style={{ ["--d" as string]: "700ms" }}>
            <FloatingCard width={156} rotate={-6} duration={5} delay={0} mouseX={mouse.x} mouseY={mouse.y} depth={0.6}>
              <p className="font-mono text-2xs font-medium uppercase tracking-[0.1em] text-gold-ink">Quest reward</p>
              <p className="mt-0.5 text-xl font-medium text-maroon"><Money amount="250.00" /></p>
              <p className="mt-0.5 text-xs font-semibold leading-tight text-muted">Print &amp; deliver docs</p>
            </FloatingCard>
          </div>

          <div className="pin-land absolute right-0 top-10 z-20 scale-90 sm:scale-100 lg:-right-2" style={{ ["--d" as string]: "850ms" }}>
            <FloatingCard width={168} rotate={4} duration={6} delay={0.5} mouseX={mouse.x} mouseY={mouse.y} depth={0.8}>
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-full border-[1.5px] border-dark bg-gold text-xs font-extrabold text-dark">AC</div>
                <div>
                  <p className="text-xs font-bold leading-tight text-dark">Abejo C.</p>
                  <p className="font-mono text-2xs font-medium leading-tight text-gold-ink">BS CpE</p>
                </div>
              </div>
              <div className="mt-2 flex items-center gap-1">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="#e0b33a" stroke="#1b1416" strokeWidth="2" aria-hidden>
                  <path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.7 6.9L12 17.3 5.7 20.8l1.7-6.9L2 9.2l7.1-.6z" />
                </svg>
                <span className="font-mono text-2xs font-medium text-dark">4.9 · 32 quests</span>
              </div>
            </FloatingCard>
          </div>

          <div className="pin-land absolute bottom-4 left-2 z-20 scale-90 sm:scale-100 lg:left-0" style={{ ["--d" as string]: "1000ms" }}>
            <FloatingCard width={150} rotate={4} duration={4.5} delay={0.9} mouseX={mouse.x} mouseY={mouse.y} depth={0.7}>
              <div className="flex items-center gap-1.5">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-success">
                  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M20 6L9 17l-5-5" /></svg>
                </span>
                <span className="font-mono text-2xs font-medium uppercase tracking-[0.08em] text-success">Completed</span>
              </div>
              <p className="mt-1 text-xs font-bold leading-tight text-dark">Printing · GLE Building</p>
            </FloatingCard>
          </div>

          <div className="stamp-slap pointer-events-none absolute bottom-6 right-2 z-30 rounded-md border-[3px] border-maroon px-3 py-1.5 font-mono text-sm font-medium uppercase tracking-[0.14em] text-maroon" style={{ ["--d" as string]: "1700ms" }}>
            Done ✓
          </div>
        </div>
      </div>
    </section>
  );
};
