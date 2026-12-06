import Navbar from "@/components/layout/Navbar";
import { DashboardBottomNav } from "@/components/layout/DashboardBottomNav";
import { GuideTourLazy as GuideTour } from "@/components/onboarding/GuideTourLazy";
import { CommandPalette } from "@/components/layout/CommandPalette";

// Template: the signed-in app frame. Header on top, page content, and the
// bottom tab bar on phones (the header carries the links from tablet width up).
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div data-app-shell className="flex min-h-dvh flex-col bg-transparent">
      <Navbar />
      <main className="flex-grow pb-[calc(7rem+env(safe-area-inset-bottom))] md:pb-10">{children}</main>
      <DashboardBottomNav />
      <GuideTour />
      <CommandPalette />
    </div>
  );
}