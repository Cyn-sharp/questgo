"use client";

import { useEffect, useState } from "react";

// How long a skeleton lingers after the data arrives, so it fades out instead of flickering.
export const SKELETON_MIN_MS = 300;

// True while loading, plus a short linger once loading ends. When the data is
// already there on the first render (cached), no skeleton is shown at all.
export function useMinimumLoading(isLoading: boolean, minMs: number = SKELETON_MIN_MS): boolean {
  const [wasLoading, setWasLoading] = useState(isLoading);
  const [linger, setLinger] = useState(false);
  if (wasLoading !== isLoading) {
    setWasLoading(isLoading);
    setLinger(!isLoading);
  }

  useEffect(() => {
    if (!linger) return;
    const timer = window.setTimeout(() => setLinger(false), minMs);
    return () => window.clearTimeout(timer);
  }, [linger, minMs]);

  return isLoading || linger;
}
