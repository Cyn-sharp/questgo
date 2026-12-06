"use client";

import dynamic from "next/dynamic";

// The tour (and its images and positioning code) loads after the page, not with it.
export const GuideTourLazy = dynamic(() => import("./GuideTour").then((m) => m.GuideTour), { ssr: false });
