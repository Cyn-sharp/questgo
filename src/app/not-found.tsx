import Image from "next/image";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <div className="w-full max-w-md rounded-card border-[1.5px] border-edge bg-card p-6 text-center text-dark shadow-pin sm:p-8">
        <Image src="/mascot/pose-think.png" alt="" width={120} height={120} className="mx-auto h-28 w-auto" priority />
        <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-muted">404</p>
        <h1 className="mt-1 font-display text-2xl font-bold text-maroon-ink">This page took a wrong turn</h1>
        <p className="mt-2 text-sm text-muted">The link may be old, or the quest was removed.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/dashboard" className="btn-primary inline-flex min-h-11 items-center">Go to Home</Link>
          <Link href="/quests" className="btn-outline inline-flex min-h-11 items-center">Find Quests</Link>
        </div>
      </div>
    </main>
  );
}
