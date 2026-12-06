"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { m } from "framer-motion";
import { Home, Search, PlusCircle, ClipboardList, User } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { UnreadBadge } from "@/components/ui/UnreadBadge";
import { useQuestNotifications } from "@/components/quest/QuestNotifications";
import { unreadLabel } from "@/lib/quests/conversations";

type TabItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  isCenter?: boolean;
};

const tabs: TabItem[] = [
  { label: "Home", href: "/dashboard", icon: Home },
  { label: "Find", href: "/quests", icon: Search },
  { label: "Post", href: "/post-quest", icon: PlusCircle, isCenter: true },
  { label: "Quests", href: "/requests", icon: ClipboardList },
  { label: "Profile", href: "/profile", icon: User },
];

export function DashboardBottomNav() {
  const pathname = usePathname();
  const { unreadCount } = useQuestNotifications();

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    // Live quest pages belong to "Quests", not "Find".
    const ownQuest = pathname.startsWith("/quests/active") || pathname.startsWith("/quests/activity");
    if (href === "/quests") return pathname.startsWith("/quests") && !ownQuest;
    if (href === "/requests") return pathname.startsWith("/requests") || ownQuest;
    return pathname.startsWith(href);
  };

  return (
    <nav
      aria-label="Dashboard bottom navigation"
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden flex justify-center pb-[env(safe-area-inset-bottom)] pointer-events-none"
    >
      <m.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{
          type: "spring",
          stiffness: 300,
          damping: 30,
          delay: 0.15,
        }}
        className="pointer-events-auto relative w-full border-t-[1.5px] border-edge bg-card"
      >
        <ul className="flex items-stretch justify-around px-2 py-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = isActive(tab.href);

            /* ── Center Tab: Floating Action Button ── */
            if (tab.isCenter) {
              return (
                <li
                  key={tab.href}
                  className="flex-1 flex justify-center relative"
                >
                  <Link
                    href={tab.href}
                    aria-label={tab.label}
                    aria-current={active ? "page" : undefined}
                    className="absolute -top-8 flex flex-col items-center group"
                  >
                    <m.div
                      whileTap={{ scale: 0.85 }}
                      whileHover={{ scale: 1.08 }}
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 18,
                      }}
                      className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gold border-[1.5px] border-edge shadow-pin-sm"
                    >
                      <Icon
                        className="h-6 w-6 text-dark relative z-10"
                        strokeWidth={2.5}
                      />
                    </m.div>

                    <span
                      className={`mt-2 whitespace-nowrap text-xs font-extrabold tracking-[0.04em] uppercase leading-none transition-colors duration-300 ${ active ? "text-gold-ink" : "text-muted/70 group-hover:text-maroon-ink" }`}
                    >
                      {tab.label}
                    </span>
                  </Link>
                </li>
              );
            }

            /* ── Regular Tabs ── */
            const badge = tab.href === "/requests" ? unreadCount : 0;
            return (
              <li key={tab.href} className="flex-1">
                <Link
                  href={tab.href}
                  aria-label={unreadLabel(tab.label, badge)}
                  aria-current={active ? "page" : undefined}
                  className="relative flex flex-col items-center justify-center gap-1.5 py-2.5 min-h-[52px] rounded-2xl group"
                >
                  {/* Animated pill highlight */}
                  <m.span
                    className="absolute inset-x-1 top-1 bottom-1 rounded-2xl"
                    animate={{
                      backgroundColor: active
                        ? "rgba(122,31,50,0.08)"
                        : "rgba(0,0,0,0)",
                      scale: active ? 1 : 0.92,
                      opacity: active ? 1 : 0,
                    }}
                    whileHover={{
                      backgroundColor: "rgba(122,31,50,0.05)",
                      scale: 0.95,
                      opacity: 1,
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 28,
                    }}
                  />

                  {/* Top active indicator bar */}
                  {active && (
                    <m.span
                      layoutId="floating-nav-indicator"
                      className="absolute top-0 h-[3px] w-8 rounded-b-full bg-maroon"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 30,
                      }}
                    />
                  )}

                  <m.div
                    whileTap={{ scale: 0.8 }}
                    transition={{
                      type: "spring",
                      stiffness: 400,
                      damping: 18,
                    }}
                    className={`relative flex items-center justify-center rounded-xl transition-surface duration-300 ${ active ? "text-maroon-ink" : "text-muted/80 group-hover:text-maroon-ink" }`}
                  >
                    <Icon
                      className="h-5 w-5"
                      strokeWidth={active ? 2.4 : 1.8}
                    />
                    <UnreadBadge count={badge} className="absolute -right-3 -top-2" />
                  </m.div>

                  <span
                    className={`whitespace-nowrap text-xs font-bold tracking-[0.04em] uppercase leading-none transition-surface duration-300 ${ active ? "text-maroon-ink" : "text-muted group-hover:text-maroon-ink" }`}
                  >
                    {tab.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </m.div>
    </nav>
  );
}

export default DashboardBottomNav;