"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { apiRequest } from "@/lib/quests/client";
import { toMapPoint } from "@/lib/campus/map";

const SEND_EVERY_MS = 10000;
const SEND_IF_MOVED_M = 15;

// `fixed` turns true once the phone has produced a first position for this quest.
type LocationShare = { questId: string | null; fixed: boolean; error: string; start: (questId: string) => void; stop: () => void };

const Context = createContext<LocationShare>({ questId: null, fixed: false, error: "", start: () => undefined, stop: () => undefined });
export const useLocationShare = () => useContext(Context);

function metersBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const [ax, ay] = toMapPoint(a.lat, a.lng), [bx, by] = toMapPoint(b.lat, b.lng);
  return Math.hypot(ax - bx, ay - by);
}

// Lives in the signed-in layout so a runner's live location keeps updating
// while they switch to Messenger or another page. It stops when they press
// Stop, leave the signed-in area, or the server says the quest has ended.
export function LocationShareProvider({ children }: { children: ReactNode }) {
  const [questId, setQuestId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [fixedFor, setFixedFor] = useState<string | null>(null);
  const last = useRef<{ at: number; lat: number; lng: number } | null>(null);
  const pathname = usePathname() ?? "";

  const start = useCallback((id: string) => {
    if (!("geolocation" in navigator)) return setError("This browser cannot share location.");
    if (!window.isSecureContext) return setError("Location sharing needs a secure (https) connection.");
    setError("");
    setQuestId(id);
  }, []);
  const stop = useCallback(() => setQuestId(null), []);

  useEffect(() => {
    if (!questId) return;
    const url = `/api/quests/${encodeURIComponent(questId)}/location`;
    const watch = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude: lat, longitude: lng, accuracy } = position.coords;
        setFixedFor(questId);
        const previous = last.current;
        // Send at most every 10 s unless the runner has moved noticeably.
        if (previous && Date.now() - previous.at < SEND_EVERY_MS && metersBetween(previous, { lat, lng }) < SEND_IF_MOVED_M) return;
        last.current = { at: Date.now(), lat, lng };
        apiRequest(url, "POST", { lat, lng, accuracy })
          .then(() => setError(""))
          .catch((e: Error & { status?: number }) => {
            if (e.message.includes("5 seconds")) return;
            setError(e.message || "Unable to share location.");
            // The quest ended or this person is no longer its runner: stop watching.
            if (e.status === 403 || e.status === 404) setQuestId(null);
          });
      },
      (failure) => {
        setError(failure.code === failure.PERMISSION_DENIED
          ? "Location permission was denied. Allow location for this site in your browser settings."
          : "Your location is unavailable right now. Move to an open area and try again.");
        setQuestId(null);
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 },
    );
    return () => {
      navigator.geolocation.clearWatch(watch);
      last.current = null;
      apiRequest(url, "DELETE").catch(() => undefined);
    };
  }, [questId]);

  const onQuestPage = questId !== null && pathname.startsWith("/quests/active");
  return (
    <Context.Provider value={{ questId, fixed: questId !== null && fixedFor === questId, error, start, stop }}>
      {children}
      {questId && !onQuestPage && (
        <div role="status" className="fixed left-1/2 top-[4.75rem] z-[61] flex -translate-x-1/2 items-center gap-1 rounded-full bg-success py-1 pl-3 pr-1 text-xs font-semibold text-white shadow-pin">
          <span className="h-2 w-2 animate-pulse rounded-full bg-card" aria-hidden="true" />
          <Link href={`/quests/active?id=${encodeURIComponent(questId)}#runner-map`} className="inline-flex min-h-9 items-center px-1">Sharing location</Link>
          <button type="button" onClick={stop} className="inline-flex min-h-9 items-center rounded-full bg-white/15 px-3 hover:bg-white/25">Stop</button>
        </div>
      )}
    </Context.Provider>
  );
}
