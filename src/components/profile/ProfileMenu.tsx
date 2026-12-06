import Link from "next/link";
import { Bell, ChevronRight, History, LifeBuoy, LogOut, Settings, ShieldCheck, Wallet, type LucideIcon } from "lucide-react";

// What the Verification row says, from the admin's decision on the student's CIT-U ID.
const ID_STATUS_TEXT = {
  loading: "Checking your CIT-U ID status",
  approved: "Your CIT-U ID is verified",
  pending: "Your ID is waiting for admin review",
  rejected: "Your ID photo needs to be sent again",
  missing: "Verify your CIT-U ID to post and accept quests",
} as const;

const ITEMS: { id: string; title: string; description: string; href: string; icon: LucideIcon; tone: string }[] = [
  { id: "verification", title: "Verification", description: "Check your CIT-U ID status", href: "/profile/verification", icon: ShieldCheck, tone: "bg-maroon-wash text-maroon-ink" },
  { id: "history", title: "Message Archive", description: "Read past completed and cancelled conversations", href: "/profile/archive", icon: History, tone: "bg-parchment text-gold-ink" },
  { id: "wallet", title: "Quest Wallet", description: "Your completed earnings and payouts", href: "/profile/wallet", icon: Wallet, tone: "bg-parchment text-gold-ink" },
  { id: "safety", title: "Safety Center", description: "Rules, public meet-ups and code of conduct", href: "/safety", icon: LifeBuoy, tone: "bg-maroon-wash text-maroon-ink" },
  { id: "notifications", title: "Notifications", description: "Chat and quest alerts", href: "/notifications", icon: Bell, tone: "bg-surface-2 text-muted" },
  { id: "settings", title: "Settings", description: "Password and notification settings", href: "/profile/settings", icon: Settings, tone: "bg-surface-2 text-muted" },
];

const row = "group flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors sm:gap-4 sm:px-5 sm:py-4";
const tile = "flex h-10 w-10 shrink-0 items-center justify-center rounded-control sm:h-11 sm:w-11";
const chevron = "h-5 w-5 shrink-0 text-muted/80 transition-transform duration-200 group-hover:translate-x-0.5";

// Organism: the list of profile pages, with Sign out as the last row.
export function ProfileMenu({ idStatus, signingOut, signOutError, onSignOut }: {
  idStatus: keyof typeof ID_STATUS_TEXT; signingOut: boolean; signOutError: string; onSignOut: () => void;
}) {
  return (
    <nav aria-label="Profile" className="overflow-hidden rounded-card border-[1.5px] border-edge bg-card shadow-pin">
      <ul className="divide-y divide-line">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.id}>
              <Link href={item.href} className={`${row} hover:bg-cream`}>
                <span className={`${tile} ${item.tone}`}><Icon aria-hidden className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold text-dark transition-colors group-hover:text-maroon-ink">{item.title}</span>
                  <span className="block truncate text-sm text-muted">{item.id === "verification" ? ID_STATUS_TEXT[idStatus] : item.description}</span>
                </span>
                <ChevronRight aria-hidden className={`${chevron} group-hover:text-maroon-ink`} />
              </Link>
            </li>
          );
        })}
        <li>
          <button type="button" onClick={onSignOut} disabled={signingOut} className={`${row} hover:bg-danger-bg/60 disabled:opacity-60`}>
            <span className={`${tile} bg-danger-bg text-danger`}><LogOut aria-hidden className="h-5 w-5" /></span>
            <span className="min-w-0 flex-1">
              <span className="block font-bold text-danger">{signingOut ? "Signing out…" : "Sign out"}</span>
              <span className="block truncate text-sm text-muted">Log out of your QuestGo account</span>
            </span>
            <ChevronRight aria-hidden className={`${chevron} group-hover:text-danger`} />
          </button>
          {signOutError && <p role="alert" className="px-5 pb-4 text-sm font-semibold text-danger">{signOutError}</p>}
        </li>
      </ul>
    </nav>
  );
}
