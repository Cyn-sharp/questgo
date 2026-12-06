// Builds public/map/campus.json from an OpenStreetMap Overpass export (`out geom`).
// Map data © OpenStreetMap contributors, ODbL (https://www.openstreetmap.org/copyright).
//
// Usage: node scripts/build-campus-map.mjs <overpass.json>
//
// Overpass query used (bbox south,west,north,east):
//   way[highway|building|waterway|leisure], way[natural=water], way[amenity=parking|university],
//   node[name][amenity|shop|tourism]   in (10.2900,123.8700,10.3040,123.8880)
import fs from "node:fs";
import { BUILDINGS, centroid, ORIGIN } from "../src/lib/campus/map.ts";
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

// Snap each labelled CIT-U building to the nearest real footprint (within 45 m, one-to-one).
const taken = new Set();
const report = [];
const pairs = [];
for (const b of BUILDINGS.filter((b) => (b.kind ?? "building") === "building")) {
  const bc = centroid(b.points);
  for (const fp of campusFootprints) pairs.push({ b, fp, d: Math.hypot(fp.at[0] - bc[0], fp.at[1] - bc[1]) });
}
pairs.sort((a, b) => a.d - b.d);
const placed = new Map();
const assign = (b, fp, d) => {
  placed.set(b.id, fp); taken.add(fp);
  fp.f.properties.id = b.id; fp.f.properties.label = b.label; fp.f.properties.name = b.name;
  report.push(`${b.id} -> footprint ${d.toFixed(0)} m away (${fp.osmName ? "name match" : "nearest"})`);
};
// 1) OpenStreetMap already names some campus buildings: trust those first.
for (const b of BUILDINGS.filter((b) => (b.kind ?? "building") === "building")) {
  const named = campusFootprints.filter((fp) => fp.osmName && !taken.has(fp) && (fp.osmName === b.label.toLowerCase() || b.aliases.includes(fp.osmName)));
  const bc = centroid(b.points);
  named.sort((x, y) => Math.hypot(x.at[0] - bc[0], x.at[1] - bc[1]) - Math.hypot(y.at[0] - bc[0], y.at[1] - bc[1]));
  if (named[0]) assign(b, named[0], Math.hypot(named[0].at[0] - bc[0], named[0].at[1] - bc[1]));
}
for (const { b, fp, d } of pairs) {
  if (d > 45 || placed.has(b.id) || taken.has(fp)) continue;
  assign(b, fp, d);
}
// Places with no real footprint (open areas, gates, canteens, unmatched buildings) keep our own outline.
const labels = [];
for (const b of BUILDINGS) {
  const fp = placed.get(b.id);
  const at = fp ? fp.at : centroid(b.points);
  labels.push({ type: "Feature", properties: { k: "place", id: b.id, label: b.label, name: b.name, kind: b.kind ?? "building", snapped: fp ? 1 : 0 }, geometry: { type: "Point", coordinates: local(at).map(r5) } });
  if (!fp) {
    const c = b.points.map(local).map((p) => p.map(r5)); c.push(c[0]);
    features.push({ type: "Feature", properties: { k: "place-area", id: b.id, kind: b.kind ?? "building" }, geometry: { type: "Polygon", coordinates: [c] } });
    report.push(`${b.id} -> no footprint, kept our outline`);
  }
}
features.push(...labels);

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
