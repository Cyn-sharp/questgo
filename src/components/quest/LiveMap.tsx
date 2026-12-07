"use client";

import { useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import type { GeoJSONSource, Map as MapLibreMap, Marker, StyleSpecification } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Crosshair, Maximize2 } from "lucide-react";
import { campusBounds } from "@/lib/campus/map";
import type { MapMarker } from "./CampusMap";

// The live map. Real streets, river and building footprints (OpenStreetMap,
// © OpenStreetMap contributors, ODbL) in QuestGo's colours. The data is one
// static file, built by scripts/build-campus-map.mjs, so no tile server or key.
//
// The runner glides between GPS fixes and carries a soft view cone that shows
// the way they are heading. Zoom out to see the whole area; "Runner view" flies
// back in, tilted, facing the way they walk.

const DATA_URL = "/map/campus.json";
// [west, south, east, north] of the data we ship.
const AREA: [number, number, number, number] = [123.87, 10.29, 123.888, 10.304];
const GLIDE_MS = 1500;
const TRAIL_POINTS = 30;
const WALK_METERS_PER_MIN = 75;
const EMPTY = { type: "FeatureCollection", features: [] } as const;

type Fc = { type: "FeatureCollection"; features: Feature[] };
type Feature = { type: "Feature"; properties: Record<string, string | number>; geometry: { type: string; coordinates: unknown } };
type Place = { id: string; label: string; name: string; lng: number; lat: number };
type Destination = { id: string; label: string };

// Marching dashes for the route line (a stepped dash pattern, as in the MapLibre examples).
const DASHES = [[0, 4, 3], [0.5, 4, 2.5], [1, 4, 2], [1.5, 4, 1.5], [2, 4, 1], [2.5, 4, 0.5], [3, 4, 0], [0, 0.5, 3, 3.5], [0, 1, 3, 3], [0, 1.5, 3, 2.5], [0, 2, 3, 2], [0, 2.5, 3, 1.5], [0, 3, 3, 1], [0, 3.5, 3, 0.5]];

const FLOORS_M: Record<string, number> = { gle: 34, nge: 17, acad: 17, allied: 17, sal: 17, rtl: 17, lrac: 13 };

function buildStyle(data: Fc): StyleSpecification {
  const k = (kind: string) => ["==", ["get", "k"], kind] as const;
  const widths = (major: number, minor: number) => ["interpolate", ["exponential", 1.6], ["zoom"], 14, ["case", ["==", ["get", "c"], "major"], major, minor], 19, ["case", ["==", ["get", "c"], "major"], major * 6, minor * 6]];
  return {
    version: 8,
    // Soft warm light so walls read as shaded paper, not grey slabs.
    light: { anchor: "viewport", color: "#ffffff", intensity: 0.18, position: [1.2, 210, 35] },
    sky: { "sky-color": "#f3ead6", "horizon-color": "#efe2c4", "fog-color": "#f1ead8", "sky-horizon-blend": 0.7, "horizon-fog-blend": 0.6, "fog-ground-blend": 0.85, "atmosphere-blend": 0 } as never,
    sources: { campus: { type: "geojson", data: data as never }, runner: { type: "geojson", data: EMPTY as never, lineMetrics: true } },
    layers: [
      { id: "bg", type: "background", paint: { "background-color": "#f1ead8" } },
      { id: "park", type: "fill", source: "campus", filter: k("park") as never, paint: { "fill-color": "#dfe8cf" } },
      { id: "parking", type: "fill", source: "campus", filter: k("parking") as never, paint: { "fill-color": "#e9e3d3" } },
      { id: "water-area", type: "fill", source: "campus", filter: ["all", k("water"), ["==", ["geometry-type"], "Polygon"]] as never, paint: { "fill-color": "#b6d7e8" } },
      { id: "campus-fill", type: "fill", source: "campus", filter: k("campus") as never, paint: { "fill-color": "#e6ecd5" } },
      { id: "water", type: "line", source: "campus", filter: ["all", k("water"), ["==", ["geometry-type"], "LineString"]] as never, layout: { "line-cap": "round" }, paint: { "line-color": "#8fc1dc", "line-width": ["interpolate", ["exponential", 1.6], ["zoom"], 14, 2, 19, 16] as never } },
      { id: "path", type: "line", source: "campus", filter: ["all", k("road"), ["==", ["get", "c"], "path"]] as never, paint: { "line-color": "#bdb5a6", "line-width": ["interpolate", ["linear"], ["zoom"], 15, 0.4, 19, 2] as never, "line-dasharray": [2, 2] } },
      { id: "road-casing", type: "line", source: "campus", filter: ["all", k("road"), ["!=", ["get", "c"], "path"]] as never, layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#cdc4b0", "line-width": widths(3.4, 1.9) as never } },
      { id: "road", type: "line", source: "campus", filter: ["all", k("road"), ["!=", ["get", "c"], "path"]] as never, layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": ["case", ["==", ["get", "c"], "major"], "#fff4d6", "#fffdf6"] as never, "line-width": widths(2.6, 1.3) as never } },
      { id: "place-area", type: "fill", source: "campus", filter: ["all", k("place-area"), ["!=", ["get", "kind"], "building"]] as never, paint: { "fill-color": ["match", ["get", "kind"], "open", "#d4e2c4", "gate", "#7a1f32", "#ffffff"] as never, "fill-outline-color": "#9b9286" } },
      { id: "building", type: "fill-extrusion", source: "campus", filter: ["all", k("building"), ["!", ["has", "campus"]]] as never, paint: { "fill-extrusion-color": "#e8e0cd", "fill-extrusion-height": ["interpolate", ["linear"], ["zoom"], 15.4, 0, 16.4, 5] as never, "fill-extrusion-opacity": ["interpolate", ["linear"], ["zoom"], 14.5, 0.55, 16, 0.95] as never } },
      { id: "building-campus", type: "fill-extrusion", source: "campus", filter: ["all", k("building"), ["has", "campus"]] as never, paint: { "fill-extrusion-color": "#fffaf0", "fill-extrusion-height": ["interpolate", ["linear"], ["zoom"], 14.6, 0, 15.6, ["match", ["get", "id"], ...Object.entries(FLOORS_M).flat(), 9]] as never, "fill-extrusion-opacity": 1 } },
      { id: "place-building", type: "fill-extrusion", source: "campus", filter: ["all", k("place-area"), ["==", ["get", "kind"], "building"]] as never, paint: { "fill-extrusion-color": "#fffaf0", "fill-extrusion-height": ["interpolate", ["linear"], ["zoom"], 14.6, 0, 15.6, ["match", ["get", "id"], "rtl", 17, "rtl-smart", 0.5, 12]] as never } },
      { id: "building-hl", type: "fill-extrusion", source: "campus", filter: ["in", ["get", "id"], ["literal", []]] as never, paint: { "fill-extrusion-color": "#e0b33a", "fill-extrusion-height": ["+", ["match", ["get", "id"], ...Object.entries(FLOORS_M).flat(), 9], 1] as never } },
      { id: "area-hl", type: "line", source: "campus", filter: ["in", ["get", "id"], ["literal", []]] as never, paint: { "line-color": "#e0b33a", "line-width": 4 } },
      { id: "campus-line", type: "line", source: "campus", filter: k("campus") as never, paint: { "line-color": "#7a1f32", "line-width": 1.8, "line-dasharray": [3, 2] } },
      { id: "poi", type: "circle", source: "campus", minzoom: 16.5, filter: k("poi") as never, paint: { "circle-radius": 3, "circle-color": "#7a1f32", "circle-stroke-color": "#fffdf6", "circle-stroke-width": 1.2 } },
      { id: "accuracy", type: "fill", source: "runner", filter: ["==", ["get", "t"], "accuracy"] as never, paint: { "fill-color": "#7a1f32", "fill-opacity": 0.1 } },
      { id: "accuracy-line", type: "line", source: "runner", filter: ["==", ["get", "t"], "accuracy"] as never, paint: { "line-color": "#7a1f32", "line-opacity": 0.35, "line-width": 1 } },
      // The trail fades out behind the runner.
      { id: "trail", type: "line", source: "runner", filter: ["==", ["get", "t"], "trail"] as never, layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-width": ["interpolate", ["linear"], ["zoom"], 15, 3, 19, 7] as never, "line-gradient": ["interpolate", ["linear"], ["line-progress"], 0, "rgba(122,31,50,0)", 1, "rgba(122,31,50,0.75)"] as never } },
      { id: "route-casing", type: "line", source: "runner", filter: ["==", ["get", "t"], "route"] as never, layout: { "line-cap": "round" }, paint: { "line-color": "#fffaf0", "line-width": ["interpolate", ["linear"], ["zoom"], 15, 5, 19, 10] as never, "line-opacity": 0.9 } },
      { id: "route", type: "line", source: "runner", filter: ["==", ["get", "t"], "route"] as never, layout: { "line-cap": "butt" }, paint: { "line-color": "#7a1f32", "line-width": ["interpolate", ["linear"], ["zoom"], 15, 2.5, 19, 5] as never, "line-dasharray": DASHES[0] as never } },
    ],
  };
}

// A circle of `meters` around a point, as a polygon.
function circle(lng: number, lat: number, meters: number) {
  const ring: [number, number][] = [];
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * 2 * Math.PI;
    ring.push([lng + (Math.cos(a) * meters) / (111320 * Math.cos((lat * Math.PI) / 180)), lat + (Math.sin(a) * meters) / 110574]);
  }
  return ring;
}
function metersBetween(a: [number, number], b: [number, number]) {
  const dx = (b[0] - a[0]) * 111320 * Math.cos((a[1] * Math.PI) / 180), dy = (b[1] - a[1]) * 110574;
  return Math.hypot(dx, dy);
}
function bearing(a: [number, number], b: [number, number]) {
  const dx = (b[0] - a[0]) * Math.cos((a[1] * Math.PI) / 180), dy = b[1] - a[1];
  return (Math.atan2(dx, dy) * 180) / Math.PI;
}
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

function label(className: string, text: string) {
  const el = document.createElement("div");
  el.className = `ml ${className}`;
  el.textContent = text;
  return el;
}

function runnerElement(name: string) {
  const el = document.createElement("div");
  el.className = "qg-runner";
  el.innerHTML = `<svg class="cone" viewBox="0 0 160 160" aria-hidden="true" style="opacity:0"><defs><radialGradient id="cone-g" cx="80" cy="80" r="82" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7a1f32" stop-opacity=".7"/><stop offset="1" stop-color="#7a1f32" stop-opacity="0"/></radialGradient></defs><path d="M80 80 L24 8 A92 92 0 0 1 136 8 Z" fill="url(#cone-g)"/></svg><span class="pulse"></span><span class="dot"></span><span class="tag"></span>`;
  (el.querySelector(".tag") as HTMLElement).textContent = name;
  return el;
}

export function LiveMap({ marker, highlight = [], destination, onUnsupported }: {
  marker?: MapMarker | null; highlight?: string[]; destination?: Destination; onUnsupported: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const state = useRef<{
    map?: MapLibreMap; places: Map<string, Place>; runner?: Marker; runnerEl?: HTMLElement; dest?: Marker;
    at?: [number, number]; heading?: number; trail: [number, number][]; raf?: number; follow: boolean; reduce: boolean;
    destAt?: [number, number]; destLabel?: string; dash?: number;
  }>({ places: new Map(), trail: [], follow: true, reduce: false });
  const [ready, setReady] = useState(false);
  const [following, setFollowing] = useState(true);
  const [stats, setStats] = useState<string | null>(null);
  const onUnsupportedRef = useRef(onUnsupported);
  useEffect(() => { onUnsupportedRef.current = onUnsupported; });

  // Create the map once.
  useEffect(() => {
    const container = box.current;
    if (!container) return;
    const s = state.current;
    s.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cancelled = false;
    let map: MapLibreMap | undefined;
    const markers: Marker[] = [];

    fetch(DATA_URL)
      .then((response) => { if (!response.ok) throw new Error("map data"); return response.json() as Promise<Fc>; })
      .then((data) => {
        if (cancelled) return;
        const [w, so, e, n] = campusBounds();
        maplibregl.setWorkerUrl("/map/maplibre-gl-worker.mjs");
        let created: MapLibreMap;
        try {
          created = new maplibregl.Map({
            container, style: buildStyle(data), bounds: [[w, so], [e, n]], fitBoundsOptions: { padding: 24 },
            minZoom: 14.3, maxZoom: 19.6, maxBounds: [[AREA[0], AREA[1]], [AREA[2], AREA[3]]],
            attributionControl: { compact: true, customAttribution: "© OpenStreetMap contributors" },
            dragRotate: true, pitchWithRotate: true, maxPitch: 70,
          });
        } catch {
          onUnsupportedRef.current();
          return;
        }
        map = created;
        const m = created;
        s.map = m;
        m.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");
        const stamp = () => { container.dataset.z = m.getZoom() < 15.8 ? "far" : m.getZoom() < 16.6 ? "mid" : "near"; };
        m.on("zoom", stamp); stamp();

        // Labels are plain elements, so no font files are needed.
        const add = (el: HTMLElement, lng: number, lat: number, opts: { rotation?: number } = {}) => {
          markers.push(new maplibregl.Marker({ element: el, rotation: opts.rotation ?? 0, rotationAlignment: "map", pitchAlignment: "map" }).setLngLat([lng, lat]).addTo(m));
        };
        const center: [number, number] = [(w + e) / 2, (so + n) / 2];
        const minor: { name: string; lng: number; lat: number; angle: number; d: number }[] = [];
        for (const f of data.features) {
          const p = f.properties, c = f.geometry.coordinates as [number, number];
          if (p.k === "place") {
            const place = { id: String(p.id), label: String(p.label), name: String(p.name), lng: c[0], lat: c[1] };
            s.places.set(place.id, place);
            if (p.kind !== "open" || String(p.id).includes("canteen") || p.id === "plaza" || p.id === "pe") add(label(`ml-place${p.kind === "gate" ? " ml-gate" : ""}`, place.label), c[0], c[1]);
          } else if (p.k === "near") add(label("ml-near", String(p.label)), c[0], c[1]);
          else if (p.k === "road-label") {
            if (p.major) add(label("ml-road ml-major", String(p.name).replace(/ (Street|Avenue|Drive|Road)$/, (m) => ({ " Street": " St", " Avenue": " Ave", " Drive": " Dr", " Road": " Rd" } as Record<string, string>)[m])), c[0], c[1], { rotation: Number(p.angle) });
            else minor.push({ name: String(p.name), lng: c[0], lat: c[1], angle: Number(p.angle), d: Math.hypot(c[0] - center[0], c[1] - center[1]) });
          }
        }
        minor.sort((a, b) => a.d - b.d).slice(0, 24).forEach((r) => add(label("ml-road ml-minor", r.name.replace(/ Street$/, " St")), r.lng, r.lat, { rotation: r.angle }));
        const river = data.features.find((f) => f.properties.k === "water" && f.properties.name && f.geometry.type === "LineString");
        if (river) {
          const line = river.geometry.coordinates as [number, number][], mid = Math.floor(line.length / 2);
          const a = line[Math.max(0, mid - 1)], b = line[Math.min(line.length - 1, mid + 1)];
          let angle = (Math.atan2(-(b[1] - a[1]), (b[0] - a[0]) * Math.cos((a[1] * Math.PI) / 180)) * 180) / Math.PI;
          if (angle > 90) angle -= 180; if (angle < -90) angle += 180;
          add(label("ml-water", String(river.properties.name)), line[mid][0], line[mid][1], { rotation: angle });
        }

        // Stop following when the person moves the map themselves.
        const release = (event: { originalEvent?: unknown }) => { if (event.originalEvent && s.follow) { s.follow = false; setFollowing(false); } };
        for (const type of ["dragstart", "zoomstart", "rotatestart", "pitchstart"] as const) m.on(type, release);
        m.on("rotate", () => { const cone = s.runnerEl?.querySelector<SVGElement>(".cone"); if (cone && s.heading !== undefined) cone.style.transform = `rotate(${s.heading - m.getBearing()}deg)`; });

        m.on("load", () => {
          if (cancelled) return;
          setReady(true);
          if (s.reduce) return;
          // A gentle tilt on arrival, so the campus rises up off the page.
          m.easeTo({ pitch: 32, duration: 1600, easing: ease });
          let step = 0;
          s.dash = window.setInterval(() => {
            if (!m.getLayer("route")) return;
            step = (step + 1) % DASHES.length;
            m.setPaintProperty("route", "line-dasharray", DASHES[step]);
          }, 70);
        });
        m.on("error", (event) => { if (!s.map?.loaded() && /WebGL|context/i.test(String(event.error?.message))) onUnsupportedRef.current(); });
      })
      .catch(() => { if (!cancelled) onUnsupportedRef.current(); });

    return () => {
      cancelled = true;
      if (s.raf) cancelAnimationFrame(s.raf);
      if (s.dash) clearInterval(s.dash);
      markers.forEach((m) => m.remove());
      s.runner?.remove(); s.dest?.remove();
      map?.remove();
      s.map = undefined; s.runner = undefined; s.dest = undefined; s.at = undefined; s.runnerEl = undefined;
      s.trail = []; s.places = new Map(); s.follow = true;
    };
  }, []);

  // Highlight the pickup / meet-up buildings.
  const key = highlight.join("|");
  useEffect(() => {
    const map = state.current.map;
    if (!ready || !map) return;
    const filter = ["in", ["get", "id"], ["literal", highlight]] as never;
    map.setFilter("building-hl", ["all", ["in", ["get", "k"], ["literal", ["building", "place-area"]]], ["!=", ["get", "kind"], "open"], ["!=", ["get", "kind"], "gate"], filter] as never);
    map.setFilter("area-hl", ["all", ["==", ["get", "k"], "place-area"], filter] as never);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, key]);

  // Show where the runner is heading.
  const destId = destination?.id;
  const destText = destination?.label;
  useEffect(() => {
    const s = state.current;
    if (!ready || !s.map) return;
    s.dest?.remove(); s.dest = undefined; s.destAt = undefined;
    const place = destId ? s.places.get(destId) : undefined;
    if (!place) return;
    s.destAt = [place.lng, place.lat]; s.destLabel = destText ?? place.label;
    const el = document.createElement("div");
    el.className = "qg-dest";
    s.dest = new maplibregl.Marker({ element: el }).setLngLat(s.destAt).addTo(s.map);
  }, [ready, destId, destText]);

  // Move the runner: glide to each new fix, turn the cone, extend the trail, redraw the route.
  const lat = marker?.lat, lng = marker?.lng, accuracy = marker?.accuracy, name = marker?.label, stale = marker?.stale;
  useEffect(() => {
    const s = state.current, map = s.map;
    if (!ready || !map) return;
    const source = map.getSource("runner") as GeoJSONSource | undefined;
    if (lat === undefined || lng === undefined || !source) {
      s.runner?.remove(); s.runner = undefined; s.at = undefined; s.trail = []; source?.setData(EMPTY as never); setStats(null);
      return;
    }
    const to: [number, number] = [lng, lat];
    if (!s.runner) {
      s.runnerEl = runnerElement(name ?? "Runner");
      s.runner = new maplibregl.Marker({ element: s.runnerEl }).setLngLat(to).addTo(map);
      s.at = to; s.trail = [to];
      // First sight of the runner: frame them together with where they are going.
      const dest = s.destAt;
      if (dest) map.fitBounds([[Math.min(to[0], dest[0]), Math.min(to[1], dest[1])], [Math.max(to[0], dest[0]), Math.max(to[1], dest[1])]], { padding: 70, maxZoom: 18, duration: s.reduce ? 0 : 1400 });
      else map.easeTo({ center: to, zoom: Math.max(map.getZoom(), 17), duration: s.reduce ? 0 : 1400 });
    }
    s.runnerEl?.classList.toggle("is-stale", Boolean(stale));
    const tag = s.runnerEl?.querySelector(".tag"); if (tag && name) tag.textContent = name;

    const from = s.at ?? to;
    // Turn the cone towards where they moved (ignore GPS jitter under 4 m).
    if (metersBetween(from, to) > 4) {
      const next = bearing(from, to);
      const prev = s.heading;
      s.heading = prev === undefined ? next : prev + ((((next - prev) % 360) + 540) % 360) - 180;
      const cone = s.runnerEl?.querySelector<SVGElement>(".cone");
      if (cone) { cone.style.opacity = stale ? "0" : "1"; cone.style.transform = `rotate(${s.heading - map.getBearing()}deg)`; }
      s.trail = [...s.trail, to].slice(-TRAIL_POINTS);
    }

    const draw = (at: [number, number]) => {
      s.runner?.setLngLat(at);
      const features: unknown[] = [];
      if (s.trail.length > 1) features.push({ type: "Feature", properties: { t: "trail" }, geometry: { type: "LineString", coordinates: [...s.trail.slice(0, -1), at] } });
      if (s.destAt) features.push({ type: "Feature", properties: { t: "route" }, geometry: { type: "LineString", coordinates: [at, s.destAt] } });
      if (accuracy && accuracy > 8) features.push({ type: "Feature", properties: { t: "accuracy" }, geometry: { type: "Polygon", coordinates: [circle(at[0], at[1], Math.min(accuracy, 80))] } });
      source.setData({ type: "FeatureCollection", features } as never);
    };
    if (s.raf) cancelAnimationFrame(s.raf);
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / GLIDE_MS), k = s.reduce ? 1 : ease(t);
      const at: [number, number] = [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k];
      s.at = at; draw(at);
      if (t < 1) s.raf = requestAnimationFrame(step);
    };
    s.raf = requestAnimationFrame(step);
    if (s.follow && s.at && metersBetween(from, to) > 1) map.easeTo({ center: to, duration: s.reduce ? 0 : GLIDE_MS, easing: ease });

    if (s.destAt) {
      const meters = Math.round(metersBetween(to, s.destAt));
      setStats(meters < 15 ? `At ${s.destLabel}` : `${meters.toLocaleString()} m · about ${Math.max(1, Math.round(meters / WALK_METERS_PER_MIN))} min walk to ${s.destLabel}`);
    } else setStats(null);
  }, [ready, lat, lng, accuracy, name, stale, destId]);

  function runnerView() {
    const s = state.current;
    if (!s.map || !s.at) return;
    s.follow = true; setFollowing(true);
    s.map.flyTo({ center: s.at, zoom: 18.3, pitch: 55, bearing: s.heading ?? s.map.getBearing(), duration: s.reduce ? 0 : 2200, essential: false });
  }
  function wholeArea() {
    const s = state.current;
    if (!s.map) return;
    s.follow = false; setFollowing(false);
    s.map.flyTo({ center: [(AREA[0] + AREA[2]) / 2, (AREA[1] + AREA[3]) / 2 - 0.0008], zoom: 14.6, pitch: 0, bearing: 0, duration: s.reduce ? 0 : 1800 });
  }

  return (
    <div className="qg-map relative h-80 overflow-hidden rounded-xl border-[1.5px] border-edge sm:h-[28rem]" role="group" aria-label="Live map">
      <div ref={box} style={{ position: "absolute", inset: 0 }} />
      {stats && <p className="absolute left-3 top-3 max-w-[70%] bg-ink px-2.5 py-1.5 font-mono text-2xs uppercase tracking-[0.06em] text-paper shadow-pin-sm">{stats}</p>}
      <div className="absolute bottom-7 left-3 flex gap-2">
        {marker && (
          <button type="button" onClick={runnerView} aria-pressed={following} className="inline-flex min-h-10 items-center gap-1.5 border-[1.5px] border-edge bg-gold px-3 text-xs font-semibold text-ink shadow-pin-sm transition active:translate-y-px">
            <Crosshair className="h-4 w-4" aria-hidden /> Runner view
          </button>
        )}
        <button type="button" onClick={wholeArea} className="inline-flex min-h-10 items-center gap-1.5 border-[1.5px] border-edge bg-card px-3 text-xs font-semibold text-dark shadow-pin-sm transition active:translate-y-px">
          <Maximize2 className="h-4 w-4" aria-hidden /> Whole area
        </button>
      </div>
    </div>
  );
}
