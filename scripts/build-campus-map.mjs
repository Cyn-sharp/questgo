// Builds public/map/campus.json from an OpenStreetMap Overpass export (`out geom`).
// Map data © OpenStreetMap contributors, ODbL (https://www.openstreetmap.org/copyright).
//
// Usage: node scripts/build-campus-map.mjs <overpass.json>
//
// Overpass query used (bbox south,west,north,east):
//   way[highway|building|waterway|leisure], way[natural=water], way[amenity=parking|university],
//   node[name][amenity|shop|tourism]   in (10.2900,123.8700,10.3040,123.8880)
import fs from "node:fs";
import { BUILDINGS, centroid, insidePolygon as insidePoly, ORIGIN } from "../src/lib/campus/map.ts";
import { NEAR_CAMPUS } from "../src/lib/campus/near-campus.ts";

const src = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const MLAT = 110574, MLNG = 111320 * Math.cos((ORIGIN.lat * Math.PI) / 180);
const r5 = (n) => Math.round(n * 1e5) / 1e5;
const ll = (g) => [r5(g.lon), r5(g.lat)];
const local = ([x, y]) => [ORIGIN.lng + x / MLNG, ORIGIN.lat - y / MLAT]; // map metres -> [lng, lat]
const toLocal = ([lng, lat]) => [(lng - ORIGIN.lng) * MLNG, (ORIGIN.lat - lat) * MLAT];
const ring = (e) => { const c = e.geometry.map(ll); const [a, b] = [c[0], c[c.length - 1]]; if (a[0] !== b[0] || a[1] !== b[1]) c.push(a); return c; };
const cen = (c) => { const p = c.slice(0, -1).map(toLocal); return centroid(p); };
const inside = ([x, y], poly) => { let o = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) o = !o; } return o; };

const features = [];
const campusWay = src.elements.find((e) => e.id === 155643436);
const campusRing = ring(campusWay);
const campusLocal = campusRing.map(toLocal);
const campusFootprints = [];

for (const e of src.elements) {
  const t = e.tags || {};
  if (e.type === "node") {
    const kind = t.amenity || t.shop || t.tourism;
    if (!t.name || !kind) continue;
    features.push({ type: "Feature", properties: { k: "poi", name: t.name, c: kind }, geometry: { type: "Point", coordinates: ll(e) } });
  } else if (t.highway) {
    const major = ["primary", "secondary", "trunk", "tertiary"].includes(t.highway);
    const path = ["footway", "path", "pedestrian", "steps", "cycleway", "track"].includes(t.highway);
    features.push({ type: "Feature", properties: { k: "road", c: major ? "major" : path ? "path" : "minor", ...(t.name ? { name: t.name } : {}) }, geometry: { type: "LineString", coordinates: e.geometry.map(ll) } });
  } else if (t.waterway) {
    features.push({ type: "Feature", properties: { k: "water", ...(t.name ? { name: t.name } : {}) }, geometry: { type: "LineString", coordinates: e.geometry.map(ll) } });
  } else if (t.natural === "water") {
    features.push({ type: "Feature", properties: { k: "water" }, geometry: { type: "Polygon", coordinates: [ring(e)] } });
  } else if (t.building) {
    const c = ring(e);
    const inCampus = inside(cen(c), campusLocal);
    const f = { type: "Feature", properties: { k: "building", ...(t.name ? { name: t.name } : {}), ...(inCampus ? { campus: 1 } : {}) }, geometry: { type: "Polygon", coordinates: [c] } };
    features.push(f);
    if (inCampus && !["roof"].includes(t.building)) campusFootprints.push({ f, at: cen(c), osmName: (t.name || "").toLowerCase() });
  } else if (t.leisure || t.amenity === "parking") {
    features.push({ type: "Feature", properties: { k: t.amenity === "parking" ? "parking" : "park" }, geometry: { type: "Polygon", coordinates: [ring(e)] } });
  }
}

// Campus boundary.
features.push({ type: "Feature", properties: { k: "campus" }, geometry: { type: "Polygon", coordinates: [campusRing] } });

// Which real footprints are which CIT-U building. Pinned by hand against the official
// "Vicinity Map" and "Building Locator" posters: each point is the centre (map metres,
// see src/lib/campus/map.ts) of an OpenStreetMap footprint. A building may cover several
// footprints (ALLIED, ELEM). Run with --plan to draw the numbered footprints for checking.
const PINNED = {
  gym: [[55, 173]],
  elem: [[144, 158], [179, 148], [196, 153]],
  sal: [[87, 251]],
  allied: [[59, 225], [72, 277], [100, 354]],
  pe: [[116, 201]], // OSM "Covered Court"
  "elem-canteen": [[167, 184]], // OSM "Canteen", just south of ELEM
  // G-LECROOM, G-SMART and G-PHYSLAB are rooms in one building just north of LRAC.
  gbldg: [[129, 258], [122, 267], [155, 278]],
  lrac: [[167, 291]], // OSM "College Library"
  gle: [[232, 269]],
  acad: [[222, 222]],
  nge: [[230, 388]],
};
// Where a label sits when the footprint centre is not the right spot (SAL is the north half of its wing).
const LABEL_AT = { sal: [82, 214], elem: [170, 152], gbldg: [146, 262] };
// Keep our own outline: LINK is the south half of the SAL wing; RTL's ring is mostly missing from OSM.
const OWN_OUTLINE = new Set(["link", "rtl", "rtl-smart"]);

const report = [];
const placed = new Map(); // id -> footprints
const taken = new Set();
const original = new Map(campusFootprints.map((fp) => [fp, fp.osmName]));
const assign = (b, fp, how) => {
  placed.set(b.id, [...(placed.get(b.id) ?? []), fp]); taken.add(fp);
  fp.f.properties.id = b.id; fp.f.properties.label = b.label; fp.f.properties.name = b.name;
  report.push(`${b.id} -> footprint at ${fp.at.map((n) => n.toFixed(0)).join(",")} (${how}${original.get(fp) ? `, OSM "${original.get(fp)}"` : ""})`);
};
for (const b of BUILDINGS) {
  for (const point of PINNED[b.id] ?? []) {
    const fp = campusFootprints.find((item) => !taken.has(item) && Math.hypot(item.at[0] - point[0], item.at[1] - point[1]) < 4);
    if (fp) assign(b, fp, "pinned"); else report.push(`!! ${b.id}: no footprint at ${point}`);
  }
}
// Anything not pinned: nearest free footprint within 30 m (G-SMART and future additions).
for (const b of BUILDINGS.filter((b) => (b.kind ?? "building") === "building" && !placed.has(b.id) && !OWN_OUTLINE.has(b.id))) {
  const bc = centroid(b.points);
  const best = campusFootprints.filter((fp) => !taken.has(fp)).map((fp) => ({ fp, d: Math.hypot(fp.at[0] - bc[0], fp.at[1] - bc[1]) })).sort((x, y) => x.d - y.d)[0];
  if (best && best.d < 30) assign(b, best.fp, `nearest, ${best.d.toFixed(0)} m`);
}
// Unnamed OSM pieces that sit inside a building we draw ourselves (part of RTL's south wing) would overlap it: drop them.
for (const fp of campusFootprints) {
  if (taken.has(fp)) continue;
  const inside = BUILDINGS.some((b) => OWN_OUTLINE.has(b.id) && (b.kind ?? "building") === "building" && insidePoly(fp.at, b.points));
  if (inside) { features.splice(features.indexOf(fp.f), 1); report.push(`dropped footprint at ${fp.at.map((n) => n.toFixed(0))} (inside our outline)`); }
}
// Places with no real footprint (open areas, gates, canteens, parts of a building) keep our own outline.
const labels = [];
for (const b of BUILDINGS) {
  const fps = placed.get(b.id);
  const at = LABEL_AT[b.id] ?? (fps ? fps[0].at : centroid(b.points));
  labels.push({ type: "Feature", properties: { k: "place", id: b.id, label: b.label, name: b.name, kind: b.kind ?? "building", snapped: fps ? 1 : 0 }, geometry: { type: "Point", coordinates: local(at).map(r5) } });
  if (!fps) {
    const c = b.points.map(local).map((p) => p.map(r5)); c.push(c[0]);
    // A courtyard is cut out as a hole, so RTL draws as a hollow box.
    const hole = b.courtyard ? [...b.courtyard].reverse().map(local).map((p) => p.map(r5)) : null;
    if (hole) hole.push(hole[0]);
    features.push({ type: "Feature", properties: { k: "place-area", id: b.id, kind: b.kind ?? "building" }, geometry: { type: "Polygon", coordinates: hole ? [c, hole] : [c] } });
    report.push(`${b.id} -> no footprint, kept our outline`);
  }
}
features.push(...labels);

// The pinned outlines in map metres, so "the runner is near NGE" uses real shapes too.
const outlines = Object.fromEntries([...placed].map(([id, fps]) => [id, fps.map((fp) => fp.f.geometry.coordinates[0].slice(0, -1).map(toLocal).map(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10]))]));
fs.writeFileSync(new URL("../src/lib/campus/footprints.generated.ts", import.meta.url), `// Generated by scripts/build-campus-map.mjs from OpenStreetMap (© OpenStreetMap contributors, ODbL). Do not edit.
import type { Point } from "./map.ts";

export const FOOTPRINTS: Record<string, Point[][]> = ${JSON.stringify(outlines)};
`);

// Near-campus pickup places.
for (const p of NEAR_CAMPUS) features.push({ type: "Feature", properties: { k: "near", id: p.id, label: p.label }, geometry: { type: "Point", coordinates: [r5(p.lng), r5(p.lat)] } });

// One label per named street: the middle of its longest piece, turned to run along it (kept upright).
const byName = new Map();
for (const e of src.elements) {
  const t = e.tags || {};
  if (e.type !== "way" || !t.highway || !t.name || ["footway", "path", "steps", "cycleway", "track"].includes(t.highway)) continue;
  const pts = e.geometry.map((g) => toLocal([g.lon, g.lat]));
  let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const entry = byName.get(t.name) ?? { total: 0, best: null, major: false };
  entry.total += len; entry.major ||= ["primary", "secondary", "trunk", "tertiary"].includes(t.highway);
  if (!entry.best || len > entry.best.len) entry.best = { len, pts, geom: e.geometry };
  byName.set(t.name, entry);
}
for (const [name, { total, best, major }] of byName) {
  if (total < 90) continue;
  const mid = best.geom[Math.floor(best.geom.length / 2)], a = best.pts[Math.max(0, Math.floor(best.pts.length / 2) - 1)], b = best.pts[Math.min(best.pts.length - 1, Math.floor(best.pts.length / 2) + 1)];
  let angle = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  if (angle > 90) angle -= 180; if (angle < -90) angle += 180;
  features.push({ type: "Feature", properties: { k: "road-label", name, angle: Math.round(angle), major: major ? 1 : 0 }, geometry: { type: "Point", coordinates: ll(mid) } });
}

fs.writeFileSync(new URL("../public/map/campus.json", import.meta.url), JSON.stringify({ type: "FeatureCollection", features }));
console.log(report.join("\n"));
console.log("features:", features.length, "bytes:", fs.statSync(new URL("../public/map/campus.json", import.meta.url)).size);

// The map library's background worker is served from /map so it loads the same under any bundler.
fs.copyFileSync(new URL("../node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url), new URL("../public/map/maplibre-gl-worker.mjs", import.meta.url));
