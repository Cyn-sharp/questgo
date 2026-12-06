import { RedirectToLogin } from "@/components/auth/RedirectToLogin";
import { currentSession } from "@/lib/auth/id-check-server";
import { QuestNotifications } from "@/components/quest/QuestNotifications";
import { AppShell } from "@/components/layout/AppShell";
import { LocationShareProvider } from "@/components/quest/LocationShare";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await currentSession();
  if (!session) return <RedirectToLogin />;

  // Everyone can look around. The server checks the CIT-U ID again whenever someone posts or accepts a quest.
  return (
    <QuestNotifications>
      <LocationShareProvider>
        <AppShell>
          {children}
        </AppShell>
      </LocationShareProvider>
    </QuestNotifications>
  );
}