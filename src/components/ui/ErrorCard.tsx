"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

// A failed screen should always offer a way forward: retry, or go somewhere useful.
export function ErrorCard({ message, backHref = "/dashboard", backLabel = "Go to Home" }: { message: string; backHref?: string; backLabel?: string }) {
  const router = useRouter();
  return (
    <div className="page-container py-10">
      <div role="alert" className="mx-auto max-w-md space-y-4 rounded-card border-[1.5px] border-dark bg-card p-6 text-dark shadow-pin">
        <p className="font-semibold">{message}</p>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => router.refresh()} className="btn-primary min-h-11">Try Again</button>
          <Link href={backHref} className="btn-outline inline-flex min-h-11 items-center">{backLabel}</Link>
        </div>
      </div>
    </div>
  );
}
