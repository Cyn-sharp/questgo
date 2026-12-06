import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";

// Shared frame for the pages reached from the profile menu.
export function SubPage({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="page-container py-8">
      <Link href="/profile" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-maroon-ink hover:underline">
        <ChevronLeft className="h-4 w-4" aria-hidden /> Back to profile
      </Link>
      <PageHeader eyebrow="Profile" title={title} description={description} />
      <div className="space-y-4">{children}</div>
    </div>
  );
}

export function Panel({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-card border-[1.5px] border-edge bg-card p-5 text-dark shadow-pin sm:p-6">
      {title && <h2 className="mb-3 font-display text-lg font-bold">{title}</h2>}
      {children}
    </section>
  );
}
