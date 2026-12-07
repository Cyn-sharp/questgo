"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { MapPin, Navigation } from "lucide-react";
import { useRunnerLocation } from "@/hooks/useQuests";
import { STALE_LOCATION_MS, TRACKING_STATUSES } from "@/lib/quests/tracking";
import { distanceFromCampus, isOnCampus, matchBuildings, nearestBuilding, toMapPoint } from "@/lib/campus/map";
import { Button } from "@/components/ui/Button";
import { nearCampusByLabel } from "@/lib/campus/near-campus";
import { CampusMap } from "./CampusMap";
import { useLocationShare } from "./LocationShare";
import type { Quest } from "@/types/quest";

// The real map needs WebGL; CampusMap (the drawn sketch) is the fallback.
const LiveMap = dynamic(() => import("./LiveMap").then((m) => m.LiveMap), { ssr: false, loading: () => <div className="h-80 animate-pulse rounded-xl bg-surface-2 sm:h-[28rem]" /> });

function ago(ms: number) {
  const seconds = Math.max(0, Math.round(ms / 1000));
  return seconds < 60 ? `${seconds}s ago` : `${Math.round(seconds / 60)} min ago`;
}

// Campus map for a quest. While the quest is underway the runner can share
// their live location, and both participants see it on the map.
export function RunnerMap({ quest, uid, now }: { quest: Quest; uid: string; now: number }) {
  const runner = uid === quest.questRunnerId;
  const participant = runner || uid === quest.requesterId;
  const underway = TRACKING_STATUSES.includes(quest.status);
  const location = useRunnerLocation(quest.id, participant && underway);
  const highlight = matchBuildings(quest.location, quest.meetUpPoint);
  const section = useRef<HTMLElement>(null);
  const [fallback, setFallback] = useState(false);
  const share = useLocationShare();
  const meetUp = matchBuildings(quest.meetUpPoint)[0];
  const nearPickup = nearCampusByLabel(quest.location);

  // Sharing is part of running a quest: it starts by itself and ends when the quest does.
  useEffect(() => {
    if (runner && underway && share.questId !== quest.id && !share.error) share.start(quest.id);
  }, [runner, underway, quest.id, share]);

  useEffect(() => {
    if (window.location.hash === "#runner-map") section.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const stale = Boolean(location && now - location.updatedAt > STALE_LOCATION_MS);
  const onCampus = location ? isOnCampus(location.lat, location.lng) : false;
  const nearest = location && onCampus ? nearestBuilding(location.lat, location.lng) : null;
  const who = runner ? "You" : quest.runnerName || "Runner";

  return (
    <section ref={section} id="runner-map" aria-label="Campus map" className="scroll-mt-24 space-y-3 rounded-xl border p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-bold"><MapPin className="h-4 w-4 text-maroon-ink" /> Campus map</h2>
        {highlight.length > 0 && <span className="text-xs text-muted"><span className="inline-block h-2.5 w-2.5 rounded-sm bg-gold align-middle" /> Pickup / meet-up</span>}
      </div>

      {fallback
        ? <CampusMap highlight={highlight} marker={location && { ...location, label: who, stale }} />
        : <LiveMap highlight={highlight} destination={meetUp ? { id: meetUp, label: quest.meetUpPoint.split(" - ")[0] } : undefined} marker={location && { ...location, label: who, stale }} onUnsupported={() => setFallback(true)} />}

      {underway && participant && (
        <div className="space-y-2 text-sm" aria-live="polite">
          {location ? (
            <p>
              <strong>{who}</strong>{" "}
              {onCampus
                ? nearest && (nearest.meters === 0 ? `${runner ? "are" : "is"} at ${nearest.building.name}` : `${runner ? "are" : "is"} near ${nearest.building.name} (~${nearest.meters} m)`)
                : `${runner ? "are" : "is"} off campus, about ${distanceFromCampus(location.lat, location.lng).toLocaleString()} m away`}
              {" · "}<span className={stale ? "font-semibold text-gold-ink" : "text-muted"}>updated {ago(now - location.updatedAt)}{stale && " — may be out of date"}</span>
              {" · "}<a className="text-maroon-ink underline" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${location.lat},${location.lng}`}>Open in Google Maps</a>
            </p>
          ) : (
            <p className="text-muted">{runner ? "Share your location so the requester can see you're on the way." : "The runner hasn't shared their location yet. You can ask in chat."}</p>
          )}
          {runner && <ShareStatus questId={quest.id} />}
        </div>
      )}
      <p className="text-xs text-muted">
        {fallback ? "Rough sketch, not to scale. " : "Zoom out to see the streets around campus. "}Map data © OpenStreetMap contributors. Building names are CIT-U&apos;s own{nearPickup ? `; ${nearPickup.label} is just outside the gates` : ""}.
        {debugPoint(location)}
      </p>
    </section>
  );
}

// In development, shows the map coordinates of the live position, which makes
// it easy to correct building positions in src/lib/campus/map.ts on site.
function debugPoint(location: { lat: number; lng: number } | null) {
  if (!location || process.env.NODE_ENV === "production") return null;
  const [x, y] = toMapPoint(location.lat, location.lng);
  return ` Map point: ${x.toFixed(0)}, ${y.toFixed(0)}.`;
}

// Read-only: the runner cannot switch sharing off while the quest is underway. If the browser
// blocks location, say how to fix it and offer a retry.
function ShareStatus({ questId }: { questId: string }) {
  const share = useLocationShare();
  const on = share.questId === questId && !share.error;
  return (
    <div className="space-y-2">
      {on ? (
        <p className="inline-flex items-center gap-2 font-semibold text-success"><span className="h-2 w-2 animate-pulse rounded-full bg-success" /> Your location is shared with the requester</p>
      ) : (
        <div role="alert" className="space-y-2 border-[1.5px] border-edge bg-vellum p-3 text-dark">
          <p className="font-semibold">Your location is off, so the requester can&apos;t see you.</p>
          <p className="text-xs">{share.error || "Waiting for your phone to share a location."}</p>
          <Button size="sm" onClick={() => share.start(questId)}><Navigation className="h-4 w-4" /> Turn location on</Button>
        </div>
      )}
      <p className="text-xs text-muted">Sharing is part of running a quest. Only the requester can see it, and it stops by itself when the quest ends. Keep QuestGo open so your phone keeps updating.</p>
    </div>
  );
}
