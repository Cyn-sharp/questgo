"use client";

import { LazyMotion, MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

const loadFeatures = () => import("./motion-features").then((module) => module.default);

// Every framer-motion animation in the app goes through here:
// - reducedMotion="user" skips movement and scaling when the device asks for
//   reduced motion (fades still run);
// - LazyMotion + the `m` components keep the animation engine out of the
//   first download; `strict` makes a stray `motion.*` an error.
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
