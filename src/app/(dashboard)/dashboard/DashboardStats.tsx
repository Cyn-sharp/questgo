"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, Clock, CheckSquare, Briefcase, type LucideIcon } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  getAvailableQuestsCount,
  getMyActiveRequestsCount,
  getCompletedQuestsCount,
  getQuestEarnings,
} from "@/lib/db/quests";
import { useMinimumLoading } from "@/hooks/useMinimumLoading";
import { Money } from "@/components/ui/Money";

type StatConfig = {
  label: string;
  key: "available" | "active" | "completed" | "earnings";
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  prefix?: string;
  href: string;
  emptyHint: string;
};

const STAT_CONFIG: StatConfig[] = [
  {
    label: "Available Quests",
    key: "available",
    icon: Search,
    iconBg: "bg-maroon-wash",
    iconColor: "text-maroon",
    href: "/quests",
    emptyHint: "None open right now",
  },
  {
    label: "My Active Requests",
    key: "active",
    icon: Clock,
    iconBg: "bg-cream",
    iconColor: "text-orange-600",
    href: "/requests",
    emptyHint: "Post a quest to start",
  },
  {
    label: "Completed Quests",
    key: "completed",
    icon: CheckSquare,
    iconBg: "bg-success-bg",
    iconColor: "text-green-600",
    href: "/requests/completed",
    emptyHint: "Finish one to see it here",
  },
  {
    label: "Quest Earnings",
    key: "earnings",
    icon: Briefcase,
    iconBg: "bg-parchment",
    iconColor: "text-gold-star",
    prefix: "₱",
    href: "/requests/completed",
    emptyHint: "Earn by running quests",
  },
];

export default function DashboardStats() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    available: 0,
    active: 0,
    completed: 0,
    earnings: 0,
  });

  const [dataLoading, setIsLoading] = useState(true);
  const isLoading = useMinimumLoading(dataLoading);

  useEffect(() => {
    async function loadStats() {
      try {
        const available = await getAvailableQuestsCount();

        if (user) {
          const [active, completed, earnings] = await Promise.all([
            getMyActiveRequestsCount(user.uid),
            getCompletedQuestsCount(user.uid),
            getQuestEarnings(user.uid),
          ]);
          setStats({ available, active, completed, earnings });
        } else {
          setStats({ available, active: 0, completed: 0, earnings: 0 });
        }
      } catch (err) {
        console.error("Failed to load dashboard stats:", err);
      } finally {
        setIsLoading(false);
      }
    }

    void loadStats();
  }, [user]);

  const formatValue = (key: StatConfig["key"], prefix?: string) => {
    if (isLoading) return "…";
    const value = stats[key];
    if (prefix === "₱") return <Money amount={value} />;
    if (prefix) return `${prefix}${value.toLocaleString()}`;
    return String(value);
  };

  return (
    <section className="bg-transparent">
      <div className="page-container py-4 sm:py-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {STAT_CONFIG.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <ScrollReveal key={stat.label} delayMs={i * 80} variant="scale" className="h-full">
                <Link
                  href={stat.href}
                  className="
                    group shine-wrap card-interactive block h-full rounded-2xl border border-white/15
                    bg-white p-4 sm:p-5 shadow-md
                    hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold
                  "
                >
                  <div className="relative z-[1] flex items-center gap-3 sm:gap-4">
                    <div
                      className={`
                        w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0
                        transition-colors duration-500 ${stat.iconBg}
                      `}
                    >
                      <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${stat.iconColor}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs sm:text-sm text-dark font-semibold truncate">
                        {stat.label}
                      </p>
                      <p className="text-lg sm:text-2xl font-bold text-dark leading-tight mt-0.5">
                        {isLoading ? (
                          <Skeleton tone={stat.key === "earnings" ? "gold" : "light"} className="my-[0.2em] h-[0.85em] w-[3em]" />
                        ) : (
                          formatValue(stat.key, stat.prefix)
                        )}
                      </p>
                      {!isLoading && stats[stat.key] === 0 && (
                        <p className="text-xs sm:text-xs text-muted truncate mt-0.5">{stat.emptyHint}</p>
                      )}
                    </div>
                  </div>
                </Link>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}