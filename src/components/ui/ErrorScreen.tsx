"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";

// Shown by the error boundaries: says what happened in plain words and offers a way out.
export function ErrorScreen({ error, retry, homeHref = "/dashboard" }: { error: Error & { digest?: string }; retry: () => void; homeHref?: string }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="page-container flex min-h-[60dvh] items-center justify-center py-10">
      <div role="alert" className="w-full max-w-md rounded-card border-[1.5px] border-edge bg-card p-6 text-center text-dark shadow-pin sm:p-8">
        <Image src="/mascot/pose-think.png" alt="" width={120} height={120} className="mx-auto h-28 w-auto" />
        <h1 className="mt-4 font-display text-xl font-bold text-maroon-ink">That didn&apos;t load</h1>
        <p className="mt-2 text-sm text-muted">Something went wrong on our side. Your quests and messages are safe. Try again, or head back home.</p>
        {error.digest && <p className="mt-2 font-mono text-xs text-muted">Ref: {error.digest}</p>}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => retry()} className="btn-primary min-h-11">Try again</button>
          <Link href={homeHref} className="btn-outline inline-flex min-h-11 items-center">Go home</Link>
        </div>
      </div>
    </div>
  );
}
