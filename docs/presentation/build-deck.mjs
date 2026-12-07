// Final presentation: every frame except the phone keynote (that one is built natively in Figma).
//   node docs/presentation/build-deck.mjs   -> deck/*.svg + deck/order.json
//
// Dark stage throughout; quest cards stay cream paper. Frames that share a layer id
// (Figma turns ids into layer names) morph into each other with Smart Animate, so
// keep ids stable. Frames ending in a letter step (01a, 03b, F1c...) auto-advance.
import { writeFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import QRCode from "qrcode";
import { figureInner } from "./build-figures.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "deck");
const W = 1920, H = 1080;
// Paper palette (quest cards) and the dark stage.
const C = { paper2: "#efe7d6", card: "#fffdf8", ink: "#1b1416", muted: "#4a4340", maroon: "#7a1f32", gold: "#e0b33a", goldInk: "#7a5a12", vellum: "#f6ecc8", green: "#1f7a4c", line: "#d9cfbb" };
const D = { bg: "#0b0809", surface: "#151012", surface2: "#1e171a", line: "#2f2528", text: "#f7f1e4", muted: "#b3a99a", dim: "#756a64", gold: "#e0b33a", maroon: "#7a1f32", wine: "#2a1117", green: "#3cc98a", red: "#ef5a5f" };
const F = { display: "Fraunces", body: "Instrument Sans", mono: "IBM Plex Mono" };
const SITE = "https://questgo.vercel.app";
const DATE = "December 10, 2026";
const COURSE = "CPEPE361 · SD_H1";
let TXT = D.text; // default text colour; quest cards switch it to ink

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function wrap(str, max) {
  const lines = []; let line = "";
  for (const word of String(str).split(" ")) {
    if ((line + " " + word).trim().length > max) { lines.push(line.trim()); line = word; } else line += " " + word;
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}
const lines = (str, max) => String(str).split("\n").flatMap((l) => (max ? wrap(l, max) : [l]));
function text(x, y, str, { size = 32, font = "body", weight = 400, fill, max = 0, lh = 1.3, anchor = "start", id, ls = 0 } = {}) {
  if (font === "display" && weight === 800) weight = 700;
  const spans = lines(str, max).map((l, i) => `<tspan x="${x}" dy="${i === 0 ? 0 : size * lh}">${esc(l)}</tspan>`).join("");
  return `<text${id ? ` id="${id}"` : ""} x="${x}" y="${y}" font-family="${F[font]}" font-size="${size}" font-weight="${weight}" fill="${fill ?? TXT}" text-anchor="${anchor}"${ls ? ` letter-spacing="${ls}"` : ""}>${spans}</text>`;
}
const g = (id, body, transform = "", opacity) => `<g id="${id}"${transform ? ` transform="${transform}"` : ""}${opacity !== undefined ? ` opacity="${opacity}"` : ""}>${body}</g>`;
const rect = (x, y, w, h, fill, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const panel = (x, y, w, h, fill = D.surface, r = 28, stroke = D.line) => rect(x, y, w, h, fill, `rx="${r}" stroke="${stroke}" stroke-width="2"`);
const DEFS = `<defs>
<radialGradient id="gm"><stop offset="0" stop-color="${D.maroon}" stop-opacity=".78"/><stop offset=".55" stop-color="${D.maroon}" stop-opacity=".22"/><stop offset="1" stop-color="${D.maroon}" stop-opacity="0"/></radialGradient>
<radialGradient id="gg"><stop offset="0" stop-color="${D.gold}" stop-opacity=".22"/><stop offset="1" stop-color="${D.gold}" stop-opacity="0"/></radialGradient>
<radialGradient id="gG"><stop offset="0" stop-color="${D.green}" stop-opacity=".45"/><stop offset="1" stop-color="${D.green}" stop-opacity="0"/></radialGradient>
</defs>`;
const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${DEFS}${body}</svg>\n`;

/** Background, maroon glow and the small header that runs through the deck. */
function stage(gx = 1400, gy = 420, op = 1, chrome = "") {
  return g("bg", rect(0, 0, W, H, D.bg)) +
    g("glow", `<ellipse cx="${gx}" cy="${gy}" rx="980" ry="820" fill="url(#gm)"/>`, "", op) +
    g("glow-gold", `<ellipse cx="${gx + 280}" cy="${gy - 320}" rx="460" ry="380" fill="url(#gg)"/>`, "", op) +
    g("chrome", text(140, 76, "QUESTGO", { size: 18, font: "mono", weight: 500, fill: D.gold, ls: 4 }) + text(W - 140, 76, chrome, { size: 18, font: "mono", fill: D.dim, ls: 3, anchor: "end" }), "", chrome ? 1 : 0);
}
function classic(title, content, { kicker = "", chrome = "", gx = 1500, gy = 260 } = {}) {
  return g("deck",
    stage(gx, gy, 1, chrome) + rect(0, 0, W, H, "none", `stroke="${D.line}" stroke-width="3"`) +
    g("kicker", text(140, 200, kicker.toUpperCase(), { size: 22, font: "mono", weight: 500, fill: D.gold, ls: 4 })) +
    g("title", text(140, 290, title, { size: 84, font: "display", weight: 800 })) +
    g("rule", rect(140, 326, 120, 6, D.gold)) +
    g("content", content) +
    g("footer", text(140, H - 56, `QUESTGO · ${COURSE} · ${DATE.toUpperCase()}`, { size: 16, font: "mono", fill: D.dim, ls: 3 })));
}
function bullets(x, y, items, { size = 34, gap = 26, max = 62 } = {}) {
  let out = "", yy = y;
  for (const item of items) {
    out += rect(x, yy - size * 0.42, 12, 12, D.gold) + text(x + 40, yy, item, { size, max, lh: 1.32 });
    yy += wrap(item, max).length * size * 1.32 + gap;
  }
  return out;
}
const fig = (id, x, y, s, { op, dy = 0 } = {}) => g(`fig-${id}`, figureInner(id), `translate(${x} ${y + dy}) scale(${s})`, op);

/* ───────────── Team ───────────── */
const TEAM = [
  { id: "cyndrick", name: "Cyndrick", role: "Project Manager · Full stack", lead: true },
  { id: "ace", name: "Ace", role: "Back-end Manager · Full stack", lead: true },
  { id: "sean", name: "Sean", role: "Front end + back end", lead: false },
  { id: "mark", name: "Mark", role: "Front end", lead: false },
];
const M = Object.fromEntries(TEAM.map((m) => [m.id, m]));
const CONTRIB = {
  cyndrick: ["Ran the board, reviews and every merge into dev and main", "Admin dashboard with accurate live data", "Student ID checker", "QR scanner for the handover step", "Navigation for accepted and requested quests", "Course field at sign-up · meet-up and pickup wording"],
  ace: ["Security: quest privacy, handover lockout, runner cap", "Resilience: expiry cron, rate limits, error boundaries", "Live campus map from real map data + runner GPS", "Post and accept flow redesign · roles kept separate", "Ratings split into runner and requester scores", "Mobile fixes, draft autosave, deployment polish"],
  sean: ["Visual system: fonts, colours", "Motion: dialogs, toasts, stamp", "Shared form kit + post rules", "Settings, profile and chat UI"],
  mark: ["Home dashboard and hero", "Navigation between pages", "In-app notifications", "Images and polish pass"],
};
const SHORT = { cyndrick: "Project Manager", ace: "Back-end Manager", sean: "Full stack", mark: "Front end" };
const OBJ = { cyndrick: ["Goal and what we shipped", "Lessons learned", "What I built"], ace: ["Live demo with Mark and Sean", "The whole quest, on a phone", "Features and tests"] };
const QUEST = { cyndrick: "The project, start to finish", ace: "Live demo + under the hood", sean: "Run the quest", mark: "Post the quest" };
const SUB = { sean: "RUNNER · ON A PHONE", mark: "REQUESTER · ON A LAPTOP" };
const MIN = { cyndrick: "3 MIN", ace: "8 MIN", sean: "WITH ACE", mark: "WITH ACE" };

/* ───────────── Quest board (cream cards on the dark stage) ───────────── */
function boardBg(heading, sub, chrome = "02 · THE BOARD") {
  let grid = "";
  for (let x = 0; x <= W; x += 60) grid += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#ffffff" stroke-opacity=".035" stroke-width="1"/>`;
  for (let y = 0; y <= H; y += 60) grid += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#ffffff" stroke-opacity=".035" stroke-width="1"/>`;
  return stage(960, 620, 0.85, chrome) + g("board", grid) +
    g("board-heading", text(140, 172, heading, { size: 64, font: "display", weight: 800 }) + text(140, 218, sub, { size: 20, font: "mono", fill: D.gold, ls: 3 }));
}
const pin = (cx, cy) => `<circle cx="${cx}" cy="${cy + 3}" r="13" fill="#000" opacity=".35"/><circle cx="${cx}" cy="${cy}" r="13" fill="${C.maroon}" stroke="${C.ink}" stroke-width="3"/>`;
function tape(x, y, label, fill = C.gold, rot = -2) {
  const w = label.length * 15 + 40;
  return `<g transform="rotate(${rot} ${x} ${y})">${rect(x, y, w, 40, fill, `opacity=".95"`)}${text(x + 20, y + 28, label, { size: 20, font: "mono", weight: 500, fill: C.ink, ls: 2 })}</g>`;
}
function stamp(x, y, { word = "COMPLETED", color = C.green, scale = 1, pre = false } = {}) {
  const w = word.length * 36 + 56, h = 84;
  const cx = x + (w * scale) / 2, cy = y + (h * scale) / 2, s = pre ? scale * 2.4 : scale;
  const inner = rect(0, 0, w, h, "none", `stroke="${color}" stroke-width="6"`) + rect(8, 8, w - 16, h - 16, "none", `stroke="${color}" stroke-width="2"`) +
    text(w / 2, 58, word, { size: 44, font: "display", weight: 900, fill: color, anchor: "middle", ls: 4 });
  return g("stamp", `<g transform="translate(${cx} ${cy}) rotate(-9) scale(${s}) translate(${-w / 2} ${-h / 2})">${inner}</g>`, "", pre ? 0 : 0.92);
}
const check = (x, y, on) => rect(x, y, 28, 28, C.card, `stroke="${C.ink}" stroke-width="3"`) + (on ? `<path d="M${x + 5} ${y + 14} l7 8 l13 -17" stroke="${C.maroon}" stroke-width="5" fill="none" stroke-linecap="square"/>` : "");

function card(member, x, y, w, h, state, { rot = 0, screen = false } = {}) {
  const prev = TXT; TXT = C.ink;
  const lead = member.lead, id = member.id, pad = 40, done = state === "done" || state === "stamping";
  let body = `<rect x="${x + 12}" y="${y + 14}" width="${w}" height="${h}" fill="#000" opacity=".6"/>` +
    rect(x, y, w, h, state === "accepted" ? C.vellum : C.card, `stroke="${C.ink}" stroke-width="4"`) + pin(x + w / 2, y + 4);
  body += tape(x + pad - 6, y + 34, lead ? "MAIN QUEST" : "SIDE QUEST", lead ? C.gold : C.paper2, lead ? -2 : 2);
  if (state === "flipped" && w > 1000) {
    body += text(x + pad, y + 170, member.name, { size: 80, font: "display", weight: 800 });
    body += text(x + pad, y + 220, member.role.toUpperCase(), { size: 24, font: "mono", fill: C.maroon, ls: 2 });
    const items = CONTRIB[id], half = Math.ceil(items.length / 2);
    items.forEach((item, i) => {
      const cx = x + pad + (i < half ? 0 : (w - pad * 2) / 2 + 20);
      const yy = y + 340 + items.slice(i < half ? 0 : half, i).reduce((a, it) => a + wrap(it, 40).length * 46 + 46, 0);
      body += rect(cx, yy - 18, 14, 14, C.maroon) + text(cx + 36, yy, item, { size: 35, max: 40, lh: 1.3 });
    });
  } else if (state === "flipped") {
    body += text(x + pad, y + 128, member.name, { size: 42, font: "display", weight: 800 });
    body += text(x + pad, y + 162, SHORT[id].toUpperCase(), { size: 18, font: "mono", fill: C.maroon, ls: 2 });
    CONTRIB[id].forEach((item, i) => { const yy = y + 214 + i * 36; body += rect(x + pad, yy - 11, 9, 9, C.maroon) + text(x + pad + 22, yy, item, { size: 21 }); });
  } else if (lead) {
    body += text(x + pad, y + 150, QUEST[id], { size: 44, font: "display", weight: 800, max: 20, lh: 1.1 });
    const afterQuest = y + 150 + wrap(QUEST[id], 20).length * 48;
    if (screen) {
      const sw = w - pad * 2;
      body += g(`screen-${id}`, rect(x + pad, afterQuest + 10, sw, sw * 9 / 16, C.ink) + text(x + w / 2, afterQuest + 10 + sw * 9 / 32 + 10, "QuestGo, live", { size: 26, font: "mono", fill: C.card, anchor: "middle" }));
    } else {
      let ob = text(x + pad, afterQuest + 40, "OBJECTIVES", { size: 18, font: "mono", fill: C.maroon, ls: 3 });
      OBJ[id].forEach((o, i) => { const yy = afterQuest + 80 + i * 54; ob += check(x + pad, yy, done) + text(x + pad + 48, yy + 23, o, { size: 26, fill: done ? C.muted : C.ink }); });
      body += g(`objectives-${id}`, ob);
    }
  } else {
    body += text(x + pad, y + 140, QUEST[id], { size: 38, font: "display", weight: 800 });
    body += text(x + pad, y + 180, SUB[id], { size: 18, font: "mono", fill: C.maroon, ls: 2 });
  }
  if (state !== "flipped") {
    body += `<line x1="${x + pad}" y1="${y + h - 110}" x2="${x + w - pad}" y2="${y + h - 110}" stroke="${C.ink}" stroke-width="2" stroke-dasharray="8 8"/>`;
    body += text(x + pad, y + h - 66, state === "open" ? "Waiting for a runner" : `Accepted by ${member.name}`, { size: lead ? 30 : 26, weight: 700, fill: state === "open" ? C.muted : C.ink });
    body += text(x + pad, y + h - 30, `${SHORT[id].toUpperCase()}  ·  ${MIN[id]}`, { size: 18, font: "mono", fill: C.maroon, ls: 2 });
    if (done) body += lead ? stamp(x + w - 400, y + h - 250, { pre: state === "stamping" }) : stamp(x + w - 262, y + 206, { scale: 0.58, pre: state === "stamping" });
  }
  TXT = prev;
  return g(`card-${id}`, body, rot ? `rotate(${rot} ${x + w / 2} ${y + h / 2})` : "");
}
const POS = { cyndrick: [140, 260, 560, 740, -1.2], ace: [760, 260, 560, 740, 0.8], mark: [1380, 260, 400, 355, 1.5], sean: [1380, 645, 400, 355, -1.2] };
function board(states, heading, sub, extra = "", opts = {}) {
  let out = boardBg(heading, sub, opts.chrome);
  for (const id of ["cyndrick", "ace", "mark", "sean"]) {
    const [x0, y0, w, h, rot] = POS[id], [dx, dy] = opts.offset?.[id] ?? [0, 0];
    out += card(M[id], x0 + dx, y0 + dy, w, h, states[id], { rot, screen: id === "ace" && opts.screen });
  }
  return out + extra;
}

/* ───────────── Feature section ───────────── */
function feature(kicker, headline, sub, visual) {
  return stage(1300, 520, 1, "04 · FEATURES") +
    g("f-kicker", text(140, 380, kicker, { size: 22, font: "mono", weight: 500, fill: D.gold, ls: 4 })) +
    g("f-headline", text(140, 470, headline, { size: 92, font: "display", weight: 900, lh: 1.02 })) +
    g("f-sub", text(140, 470 + lines(headline).length * 94 + 30, sub, { size: 28, fill: D.muted, max: 36, lh: 1.42 })) +
    g("f-card", panel(820, 140, 960, 800, D.surface, 40)) +
    `<clipPath id="clip-card"><rect x="820" y="140" width="960" height="800" rx="40"/></clipPath>` +
    `<g clip-path="url(#clip-card)"><g transform="translate(820 140)">${visual}</g></g>`;
}
// Live map: a stylised campus block map with the runner moving from the Library to GLE.
const ROUTE = [[280, 570], [280, 440], [600, 440], [600, 230], [740, 230]];
const MAPSTATE = [
  { at: [280, 570], seg: 0, head: -90, status: "Runner is at the Library" },
  { at: [440, 440], seg: 1, head: 0, status: "Picked up · heading to GLE" },
  { at: [600, 300], seg: 2, head: -90, status: "Almost there" },
  { at: [740, 230], seg: 3, head: 0, status: "Arrived at GLE Building", arrived: true },
];
function mapVisual(i) {
  const st = MAPSTATE[i];
  const roads = [[0, 230, 960, 230], [0, 440, 960, 440], [0, 650, 700, 650], [280, 0, 280, 800], [600, 0, 600, 800]]
    .map(([a, b, c, d]) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="#2a2023" stroke-width="34" stroke-linecap="round"/>`).join("");
  const cells = [[20, 20, 243, 193], [297, 20, 286, 193], [617, 20, 323, 193, "gle"], [20, 247, 243, 176], [297, 247, 286, 176, "park"], [617, 247, 323, 176], [20, 457, 243, 176, "lib"], [297, 457, 286, 176], [617, 457, 323, 320], [20, 667, 243, 113], [297, 667, 286, 113]];
  const blocks = cells.map(([x, y, w, h, k]) => rect(x, y, w, h, k === "park" ? "#15241b" : k ? "#2c1d22" : "#211a1c", `rx="16"`)).join("") +
    text(141, 552, "LIBRARY", { size: 18, font: "mono", fill: D.muted, anchor: "middle", ls: 3 }) + text(778, 122, "GLE BUILDING", { size: 18, font: "mono", fill: D.muted, anchor: "middle", ls: 3 });
  const pts = (arr) => arr.map((p) => p.join(",")).join(" ");
  const trail = [...ROUTE.slice(0, st.seg + 1), st.at];
  const [px, py] = st.at;
  const cone = `<path d="M0 0 L${70 * Math.cos(((st.head - 22) * Math.PI) / 180)} ${70 * Math.sin(((st.head - 22) * Math.PI) / 180)} A70 70 0 0 1 ${70 * Math.cos(((st.head + 22) * Math.PI) / 180)} ${70 * Math.sin(((st.head + 22) * Math.PI) / 180)} Z" fill="${D.gold}" opacity=".32"/>`;
  return rect(0, 0, 960, 800, "#1a1315") +
    g("map-blocks", blocks) + g("map-roads", roads) +
    g("route", `<polyline points="${pts(ROUTE)}" fill="none" stroke="${D.dim}" stroke-width="6" stroke-dasharray="4 14" stroke-linecap="round" stroke-linejoin="round"/>`) +
    g("trail", `<polyline points="${pts(trail)}" fill="none" stroke="${D.gold}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`) +
    g("dest", (st.arrived ? `<circle cx="740" cy="196" r="62" fill="url(#gG)"/><circle cx="740" cy="196" r="38" fill="none" stroke="${D.green}" stroke-width="4"/>` : "") +
      `<circle cx="740" cy="196" r="22" fill="${st.arrived ? D.green : D.maroon}" stroke="#fff" stroke-width="4"/><circle cx="740" cy="196" r="7" fill="#fff"/>`) +
    g("runner", `<circle cx="0" cy="0" r="52" fill="${D.gold}" opacity=".14"/>${cone}<circle cx="0" cy="0" r="16" fill="${D.gold}" stroke="#fff" stroke-width="5"/>`, `translate(${px} ${py})`) +
    g("chip-view", rect(744, 30, 186, 46, D.bg, `rx="23" stroke="${D.line}" stroke-width="2" opacity=".9"`) + text(837, 60, "RUNNER VIEW", { size: 16, font: "mono", fill: D.text, anchor: "middle", ls: 2 })) +
    g("status", rect(30, 716, 620, 60, D.bg, `rx="30" stroke="${D.line}" stroke-width="2" opacity=".92"`) +
      `<circle cx="62" cy="746" r="7" fill="${D.red}"/><circle cx="62" cy="746" r="14" fill="none" stroke="${D.red}" stroke-opacity=".4" stroke-width="3"/>` +
      text(84, 752, "LIVE", { size: 16, font: "mono", weight: 500, fill: D.red, ls: 3 }) + text(146, 755, st.status, { size: 24, weight: 600 }));
}
// Notifications: banners stack in, newest on top.
const NOTES = [["New quest nearby", "Print CPE module · ₱30 · Library → GLE"], ["Quest accepted", "Sean is on the way."], ["Delivered", "Check the proof photo, then get your code."]];
function notifVisual(n) {
  let out = text(480, 150, "9:41", { size: 120, font: "display", weight: 700, fill: D.text, anchor: "middle" }) + text(480, 196, "THURSDAY · DECEMBER 10", { size: 18, font: "mono", fill: D.dim, anchor: "middle", ls: 3 });
  NOTES.forEach(([title, body], i) => {
    const order = n - 1 - i; // newest (highest i) sits on top
    const shown = i < n, y = shown ? 260 + order * 160 : 120;
    const b = rect(70, y, 820, 136, "#251c1f", `rx="34" stroke="${D.line}" stroke-width="2"`) + rect(96, y + 28, 56, 56, D.gold, `rx="14"`) +
      `<circle cx="121" cy="${y + 53}" r="12" fill="none" stroke="${C.ink}" stroke-width="5"/><line x1="130" y1="${y + 62}" x2="140" y2="${y + 72}" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>` +
      text(176, y + 48, "QUESTGO", { size: 16, font: "mono", fill: D.dim, ls: 3 }) + text(864, y + 48, "now", { size: 18, fill: D.dim, anchor: "end" }) +
      text(176, y + 86, title, { size: 28, weight: 700 }) + text(176, y + 118, body, { size: 22, fill: D.muted });
    out += g(`notif-${i + 1}`, b, "", shown ? 1 : 0);
  });
  return out;
}
// Handover lockout.
function lockVisual(state) {
  const digits = state === 0 ? ["4", "8", "2", "9", "1", ""] : state === 1 ? ["1", "1", "1", "1", "1", "1"] : ["", "", "", "", "", ""];
  const colour = state === 1 ? D.red : D.gold;
  let boxes = "";
  digits.forEach((d, i) => {
    const x = 120 + i * 124;
    boxes += rect(x, 200, 100, 130, D.surface2, `rx="18" stroke="${d || (state === 0 && i === 5) ? colour : D.line}" stroke-width="3"`) +
      (d ? text(x + 50, 290, d, { size: 64, font: "display", weight: 700, anchor: "middle" }) : state === 0 && i === 5 ? rect(x + 47, 236, 6, 58, D.gold) : "");
  });
  return text(480, 160, "ENTER THE 6-DIGIT CODE", { size: 18, font: "mono", fill: D.dim, anchor: "middle", ls: 3 }) +
    g("code-boxes", boxes, state === 1 ? "translate(22 0)" : "", state === 2 ? 0.3 : 1) +
    g("lock-msg", text(480, 400, state === 1 ? "Wrong code · 4 tries left" : "", { size: 26, font: "mono", fill: D.red, anchor: "middle", ls: 1 }), "", state === 1 ? 1 : 0) +
    g("lock", `<circle cx="480" cy="560" r="150" fill="url(#gg)"/><path d="M420 ${state === 2 ? 540 : 500} v-50 a60 60 0 0 1 120 0 v50" fill="none" stroke="${D.gold}" stroke-width="22" stroke-linecap="round"/>` +
      rect(390, 530, 180, 140, D.gold, `rx="26"`) + `<circle cx="480" cy="588" r="16" fill="${C.ink}"/>` + rect(473, 594, 14, 40, C.ink, `rx="7"`), state === 2 ? "" : "translate(0 40)", state === 2 ? 1 : 0) +
    g("lock-caption", text(480, 740, "Locked after 5 wrong codes.", { size: 30, weight: 600, anchor: "middle" }), "", state === 2 ? 1 : 0);
}
const starPath = (cx, cy, r) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; d += `${i ? "L" : "M"}${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)} `; } return d + "Z"; };
function ratingVisual(on) {
  const side = (id, x, label, value, count, filled) => {
    let stars = "";
    for (let i = 0; i < 5; i++) stars += `<path d="${starPath(x + 70 + i * 66, 470, 26)}" fill="${on && i < filled ? D.gold : "none"}" ${on && i === 4 && filled === 4 ? `fill-opacity="1"` : ""} stroke="${D.gold}" stroke-width="3" stroke-linejoin="round"/>`;
    return g(id, panel(x, 150, 400, 480, D.surface2, 32) + text(x + 40, 220, label, { size: 18, font: "mono", fill: D.dim, ls: 3 }) +
      text(x + 40, 380, on ? value : "–", { size: 120, font: "display", weight: 900 }) + g(`${id}-stars`, stars) + text(x + 40, 570, on ? count : "", { size: 20, font: "mono", fill: D.muted, ls: 2 }));
  };
  return side("rate-runner", 60, "AS A RUNNER", "4.8", "12 RATINGS", 5) + side("rate-requester", 500, "AS A REQUESTER", "New", "NO RATINGS YET", 0) +
    text(480, 720, "EXAMPLE VALUES FROM OUR TEST SUITE", { size: 16, font: "mono", fill: D.dim, anchor: "middle", ls: 3 });
}
// Admin student ID check.
function idVisual(state) {
  const prev = TXT; TXT = C.ink;
  const id = `<g transform="rotate(-4 480 390)">` + rect(200, 220, 560, 340, C.card, `rx="22" stroke="${C.ink}" stroke-width="3"`) +
    `<path d="M200 242 a22 22 0 0 1 22 -22 h516 a22 22 0 0 1 22 22 v50 h-560 z" fill="${C.maroon}"/>` +
    text(232, 268, "CIT-U · STUDENT ID", { size: 20, font: "mono", fill: C.card, ls: 3 }) +
    rect(232, 320, 130, 170, C.paper2, `rx="10"`) + `<circle cx="297" cy="385" r="34" fill="#cdbfa8"/><path d="M247 490 a50 46 0 0 1 100 0 z" fill="#cdbfa8"/>` +
    text(392, 360, "SAMPLE STUDENT", { size: 30, font: "display", weight: 700 }) + text(392, 398, "BS COMPUTER ENGINEERING", { size: 16, font: "mono", fill: C.muted, ls: 2 }) +
    text(392, 432, "ID 00-0000-000", { size: 16, font: "mono", fill: C.muted, ls: 2 }) +
    Array.from({ length: 34 }, (_, i) => rect(392 + i * 10, 470, i % 3 ? 4 : 7, 50, C.ink)).join("") + `</g>`;
  TXT = prev;
  return text(60, 80, "ADMIN · ID CHECKER", { size: 18, font: "mono", fill: D.dim, ls: 3 }) + g("id-card", id) +
    g("scan", `<ellipse cx="480" cy="${state === 0 ? 210 : 570}" rx="380" ry="40" fill="url(#gg)"/>` + rect(150, state === 0 ? 207 : 567, 660, 6, D.gold, `rx="3"`), "", state === 2 ? 0 : 1) +
    g("verified", `<g transform="translate(600 640) rotate(-8) scale(${state === 2 ? 1 : 2.4}) translate(-170 -48)">` + rect(0, 0, 340, 96, D.bg, `rx="12" stroke="${D.green}" stroke-width="6"`) +
      `<path d="M30 50 l16 18 l30 -38" stroke="${D.green}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
      text(196, 66, "VERIFIED", { size: 44, font: "display", weight: 900, fill: D.green, anchor: "middle", ls: 3 }) + `</g>`, "", state === 2 ? 1 : 0);
}

/* ───────────── Testing ───────────── */
const TEST_LINES = [["$ npm test", D.gold], ["", D.text], ["✔ quest stages only move forward", D.text], ["✔ two runners cannot accept one quest", D.text], ["✔ handover locks after wrong codes", D.text], ["✔ ratings are kept per role as well as overall", D.text], ["✔ post form rejects incomplete quests", D.text], ["  … 133 more", D.dim], ["", D.text], ["ℹ tests 138", D.text], ["ℹ pass 138", D.green], ["ℹ fail 0", D.text]];
function terminal(shown, zoomed = false, badge = false) {
  let out = stage(1300, 300, 1, "05 · EVIDENCE") + g("heading", text(140, 172, "How we tested it", { size: 64, font: "display", weight: 800 }) + text(140, 218, "EVIDENCE · RUN LIVE ON THE PRESENTING LAPTOP", { size: 20, font: "mono", fill: D.gold, ls: 3 }));
  const [x, y, w, h] = zoomed ? [140, 270, 820, 700] : [140, 270, 1640, 700];
  let term = rect(x, y, w, h, "#120d0f", `rx="24" stroke="${D.line}" stroke-width="2"`) + `<path d="M${x} ${y + 24} a24 24 0 0 1 24 -24 h${w - 48} a24 24 0 0 1 24 24 v26 h-${w} z" fill="#1d1518"/>`;
  term += [0, 1, 2].map((i) => `<circle cx="${x + 34 + i * 28}" cy="${y + 25}" r="8" fill="${["#ef5a5f", D.gold, D.green][i]}"/>`).join("");
  term += text(x + w / 2, y + 32, "questgo — npm test", { size: 17, font: "mono", fill: D.dim, anchor: "middle" });
  TEST_LINES.slice(0, shown).forEach(([line, fill], i) => { term += text(x + 44, y + 112 + i * 46, line, { size: zoomed ? 23 : 29, font: "mono", fill }); });
  if (shown < TEST_LINES.length) term += rect(x + 44, y + 92 + shown * 46, 16, 30, D.gold);
  out += g("terminal", term);
  if (!zoomed) out += g("pass-badge", `<ellipse cx="1560" cy="380" rx="300" ry="120" fill="url(#gG)"/>` + rect(1360, 340, 380, 84, D.bg, `rx="42" stroke="${D.green}" stroke-width="4"`) + text(1550, 395, "138 / 138 PASSING", { size: 28, font: "mono", weight: 500, fill: D.green, anchor: "middle", ls: 2 }), badge ? "" : "translate(0 30)", badge ? 1 : 0);
  if (zoomed) {
    const cx = 1010, cy = 270, cw = 770, ch = 700;
    let code = rect(cx, cy, cw, ch, D.surface, `rx="24" stroke="${D.line}" stroke-width="2"`) + text(cx + 36, cy + 56, "tests/backend-hardening.test.mjs", { size: 19, font: "mono", fill: D.gold });
    ['test("ratings are kept per role", () => {', '  const first = nextAggregate(undefined, 5, "runner");', "  assert.equal(first.runnerAverageRating, 5);", "  assert.equal(first.requesterRatingCount, undefined);", "", '  const second = nextAggregate(first, 3, "requester");', "  assert.equal(second.averageRating, 4);", "  assert.equal(second.requesterAverageRating, 3);", "", '  assert.equal(formatRating(4.75, 12), "4.8 (12)");', '  assert.equal(formatRating(null, 0), "New");', "});"]
      .forEach((line, i) => { code += text(cx + 36, cy + 116 + i * 40, line, { size: 18, font: "mono", fill: line.startsWith("  assert") ? D.muted : D.text }); });
    code += rect(cx + 24, cy + ch - 128, cw - 48, 104, D.wine, `rx="18"`) + text(cx + 56, cy + ch - 82, "Also: an emulator test runs a whole quest", { size: 23, weight: 700 }) + text(cx + 56, cy + ch - 48, "post → accept → hand over → rate, on a local Firebase", { size: 20, fill: D.muted });
    out += g("code", code);
  }
  return out;
}

/* ───────────── Frames ───────────── */
async function main() {
  mkdirSync(OUT, { recursive: true });
  for (const f of readdirSync(OUT)) rmSync(join(OUT, f));
  const qr = await QRCode.toString(SITE, { type: "svg", margin: 0, color: { dark: C.ink, light: "#0000" } });
  const qrInner = qr.replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
  const qrSize = Number(/viewBox="0 0 (\d+)/.exec(qr)[1]);
  const fr = {};

  // ── Part 1 · Cyndrick ──
  const title = (step) => {
    const show = (n) => (step >= n ? 1 : 0), up = (n, d) => (step >= n ? "" : `translate(0 ${d})`);
    const mark = `<circle cx="196" cy="300" r="46" fill="none" stroke="${D.gold}" stroke-width="16"/><circle cx="196" cy="300" r="12" fill="${D.gold}"/><line x1="230" y1="334" x2="270" y2="374" stroke="${D.gold}" stroke-width="18" stroke-linecap="round"/>`;
    return svg(g("deck", stage(1300, 380, show(1), "") +
      g("logo-mark", mark, up(1, 30), show(1)) +
      g("kicker", text(330, 316, `FINAL PRESENTATION · ${COURSE}`, { size: 24, font: "mono", weight: 500, fill: D.gold, ls: 5 }), up(2, 20), show(2)) +
      g("title", text(140, 590, "QuestGo", { size: 240, font: "display", weight: 900 }), up(1, 80), show(1)) +
      g("rule", rect(146, 636, step >= 2 ? 300 : 1, 10, D.gold), "", show(1)) +
      g("subtitle", text(140, 730, "Campus errands, run by students for students.", { size: 46, fill: D.muted }), up(2, 40), show(2)) +
      g("footer", text(140, H - 56, `CYNDRICK · ACE · SEAN · MARK  —  ${DATE.toUpperCase()}`, { size: 18, font: "mono", fill: D.dim, ls: 3 }), "", show(2))));
  };
  fr["00-intro"] = title(0); fr["01a-title"] = title(1); fr["01-title"] = title(2);

  const team = (pre) => {
    let out = "";
    TEAM.forEach((m, i) => {
      const x = 140 + i * 420, y = 380, lead = m.lead;
      out += g(`member-${m.id}`, rect(x, y, 380, 560, lead ? D.wine : D.surface, `rx="30" stroke="${lead ? D.gold : D.line}" stroke-width="${lead ? 3 : 2}"`) +
        `<ellipse cx="${x + 190}" cy="${y + 200}" rx="170" ry="150" fill="url(#gm)"/>` +
        fig(m.id, x + 90, y + 20, 0.625, { op: pre ? 0 : 1, dy: pre ? 50 : 0 }) +
        text(x + 36, y + 368, m.name, { size: 52, font: "display", weight: 800 }) + text(x + 36, y + 410, m.role, { size: 23, max: 28, fill: D.muted }) +
        text(x + 36, y + 520, lead ? "LEAD" : "SUPPORT", { size: 18, font: "mono", fill: lead ? D.gold : D.dim, ls: 4 }));
    });
    return svg(classic("The team", out, { kicker: "Who built QuestGo", chrome: "01 · THE PROJECT" }));
  };
  fr["02a-team"] = team(true); fr["02-team"] = team(false);

  const CHIPS = ["Post", "Accept", "Live map", "Hand over", "Rate"];
  const goal = (lit) => {
    let chips = rect(140, 638, 1640, 4, D.line) + rect(140, 636, lit ? (lit === 5 ? 1640 : 336 * (lit - 1) + 296) : 1, 8, D.gold, `rx="4"`);
    CHIPS.forEach((c, i) => {
      const x = 140 + i * 336, on = i < lit;
      chips += g(`chip-${i + 1}`, rect(x, 598, 296, 84, on ? D.wine : D.surface, `rx="42" stroke="${on ? D.gold : D.line}" stroke-width="${on ? 3 : 2}"`) +
        text(x + 36, 648, String(i + 1).padStart(2, "0"), { size: 18, font: "mono", fill: on ? D.gold : D.dim }) + text(x + 84, 650, c, { size: 30, weight: 700, fill: on ? D.text : D.dim }));
    });
    return svg(classic("What we set out to build", g("goal", panel(140, 380, 1640, 160, D.surface, 28) + text(190, 450, "One quest, start to finish, on a build real students can use:", { size: 38, weight: 700 }) + text(190, 500, "post it, accept it, track it, hand it over, rate it.", { size: 34, fill: D.muted })) +
      g("chips", chips) + g("goal-points", bullets(140, 790, ["QR and code handover so a quest really closes", "Admin tools: student ID checker and live admin data", "Safe and fast enough to put in front of real students"], { size: 30, gap: 16 })), { kicker: "The goal", chrome: "01 · THE PROJECT" }));
  };
  fr["03a-goal"] = goal(0); fr["03b-goal"] = goal(3); fr["03-goal"] = goal(5);

  const boardShot = (scale, tx, ty) => g("sprint-board", `<g transform="translate(${tx} ${ty}) scale(${scale})">` + rect(0, 0, 1640, 600, D.surface2, `stroke="${D.line}" stroke-width="3"`) +
    ["To do", "In progress", "Review", "Done"].map((col, i) => text(40 + i * 410, 60, col.toUpperCase(), { size: 24, font: "mono", fill: D.gold, ls: 2 }) + Array.from({ length: [0, 0, 0, 6][i] }, (_, j) => rect(40 + i * 410, 90 + j * 80, 360, 64, D.surface, `stroke="${D.line}" stroke-width="2"`)).join("")).join("") +
    text(820, 570, "PASTE YOUR PROJECT BOARD SCREENSHOT INTO THE 'Screenshot' LAYER", { size: 20, font: "mono", fill: D.dim, anchor: "middle", ls: 1 }) + "</g>");
  const clip = (w) => `<clipPath id="clip-board"><rect x="140" y="370" width="${w}" height="600" rx="24"/></clipPath>`;
  fr["04a-board"] = svg(classic("Everything we shipped", `${clip(1640)}<g clip-path="url(#clip-board)">${boardShot(1, 140, 370)}</g>`, { kicker: "The project board", chrome: "01 · THE PROJECT" }));
  fr["04b-board-done"] = svg(classic("All done", `${clip(1640)}<g clip-path="url(#clip-board)">${boardShot(2.1, 140 - 1230 * 2.1 + 1640 / 2 - 180 * 2.1 + 400, 370 - 40)}</g>` +
    g("done-badge", rect(1460, 200, 320, 84, D.bg, `rx="42" stroke="${D.green}" stroke-width="3"`) + text(1620, 254, "✔ EVERY TICKET CLOSED", { size: 20, font: "mono", fill: D.green, anchor: "middle", ls: 2 })), { kicker: "Zoom: the Done column", chrome: "01 · THE PROJECT" }));

  fr["05-lessons"] = svg(classic("What we learned",
    g("before", panel(140, 380, 780, 520, D.surface, 28) + text(184, 446, "WHAT SLOWED US DOWN EARLY", { size: 20, font: "mono", fill: D.gold, ls: 3 }) +
      rect(184, 480, 692, 380, D.surface2, `rx="18" stroke="${D.gold}" stroke-opacity=".5" stroke-width="2" stroke-dasharray="12 10"`) + text(220, 546, "Write your retrospective item here.", { size: 30, max: 40, fill: D.muted })) +
    g("retro-arrow", `<path d="M948 640 h78 m-24 -24 l24 24 l-24 24" stroke="${D.gold}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`) +
    g("after", panel(1060, 380, 720, 520, D.wine, 28, D.gold) + text(1104, 446, "WHAT WE CHANGED", { size: 20, font: "mono", fill: D.gold, ls: 3 }) +
      rect(1104, 480, 632, 380, "#22101a", `rx="18" stroke="${D.gold}" stroke-opacity=".5" stroke-width="2" stroke-dasharray="12 10"`) + text(1140, 546, "What you did differently, and the result.", { size: 30, max: 36, fill: D.muted })),
    { kicker: "One lesson from the retrospective", chrome: "01 · THE PROJECT" }));

  const cyn = (pre) => svg(classic("Cyndrick · what I built", g("cyndrick-points", bullets(140, 450, CONTRIB.cyndrick, { size: 36, max: 70, gap: 22 }), pre ? "translate(60 0)" : "", pre ? 0 : 1) +
    fig("cyndrick", 1430, 450, 0.95, { op: pre ? 0 : 1, dy: pre ? 60 : 0 }), { kicker: "Main quest 1 · Project Manager, full stack", chrome: "01 · THE PROJECT" }));
  fr["05b-pre"] = cyn(true); fr["05b-cyndrick"] = cyn(false);

  // ── Part 2 · the twist: the deck becomes Cyndrick's card on the quest board ──
  const [cx, cy, cw] = POS.cyndrick;
  fr["06a-twist"] = svg(boardBg("Quest board", "FINAL PRESENTATION · FOUR QUESTS, FOUR PEOPLE") +
    `<g id="deck" transform="translate(${cx} ${cy + 140}) scale(${cw / W})">` + /<g id="deck">([\s\S]*)<\/g><\/svg>/.exec(fr["05b-cyndrick"])[1] + "</g>");
  const QB = ["Quest board", "FINAL PRESENTATION · FOUR QUESTS, FOUR PEOPLE"];
  fr["06b-pre"] = svg(board({ cyndrick: "stamping", ace: "open", mark: "open", sean: "open" }, ...QB));
  fr["06b-quest-board"] = svg(board({ cyndrick: "done", ace: "open", mark: "open", sean: "open" }, ...QB));
  fr["06c-side-quests"] = svg(board({ cyndrick: "done", ace: "open", mark: "flipped", sean: "flipped" }, "Side quests", "SEAN AND MARK · WHAT WE BUILT"));
  fr["06d-accepted"] = svg(board({ cyndrick: "done", ace: "accepted", mark: "accepted", sean: "accepted" }, "Live demo", "ACE NARRATES · MARK POSTS · SEAN RUNS", "", { screen: true }));
  const away = { cyndrick: [-1000, 0], mark: [700, 0], sean: [700, 0] };
  fr["06e-handoff"] = svg(boardBg("Live demo", "ACE NARRATES · MARK POSTS · SEAN RUNS") +
    ["cyndrick", "mark", "sean"].map((id) => { const [x, y, w, h, rot] = POS[id]; return card(M[id], x + away[id][0], y, w, h, id === "cyndrick" ? "done" : "accepted", { rot }); }).join("") +
    g("card-ace", g("screen-ace", rect(0, 0, W, H, C.ink))));
  const BACK = ["Quest board", "THE DEMO QUEST IS DONE · NOW, HOW IT WORKS"];
  fr["07a-pre"] = svg(board({ cyndrick: "done", ace: "accepted", mark: "stamping", sean: "stamping" }, ...BACK, "", { screen: true }));
  fr["07a-back"] = svg(board({ cyndrick: "done", ace: "accepted", mark: "done", sean: "done" }, ...BACK, "", { screen: true }));
  fr["07b-ace"] = svg(boardBg("Ace · what I built", "MAIN QUEST 2 · BACK-END MANAGER, FULL STACK") + card(M.ace, 140, 260, 1640, 740, "flipped"));

  // ── Part 4 · features (after the phone keynote) ──
  const FEAT = [["01", "Live map"], ["02", "Notifications"], ["03", "Handover lock"], ["04", "Two-way ratings"], ["05", "Student ID check"]];
  fr["F0-features"] = svg(stage(960, 560, 1, "04 · FEATURES") + g("f-headline", text(960, 470, "Five things\nthat make it work.", { size: 120, font: "display", weight: 900, anchor: "middle", lh: 1.0 })) +
    g("f-list", FEAT.map(([n, t], i) => text(260 + i * 350, 820, `${n}  ${t.toUpperCase()}`, { size: 20, font: "mono", fill: i === 0 ? D.gold : D.dim, anchor: "middle", ls: 3 })).join("")));
  MAPSTATE.forEach((_, i) => { fr[`F1${"abcd"[i]}-map`] = svg(feature("FEATURE 01 · LIVE MAP", "Watch it\nhappen.", "The requester sees the runner move in real time, with a heading cone, a trail and a runner view.", mapVisual(i))); });
  [1, 2, 3].forEach((n) => { fr[`F2${"abc"[n - 1]}-notify`] = svg(feature("FEATURE 02 · NOTIFICATIONS", "Never miss\na quest.", "Alerts for new quests, accepts and handovers. Each one can be switched off in Settings.", notifVisual(n))); });
  [0, 1, 2].forEach((s) => { fr[`F3${"abc"[s]}-lock`] = svg(feature("FEATURE 03 · HANDOVER LOCK", "Guessing\ndoesn’t work.", "The server keeps a one-time code. Five wrong tries and the handover locks.", lockVisual(s))); });
  [false, true].forEach((on, i) => { fr[`F4${"ab"[i]}-ratings`] = svg(feature("FEATURE 04 · RATINGS", "Trust,\nboth ways.", "Each side rates the other. Runner and requester scores are kept apart.", ratingVisual(on))); });
  [0, 1, 2].forEach((s) => { fr[`F5${"abc"[s]}-id`] = svg(feature("FEATURE 05 · STUDENT ID", "Only real\nstudents.", "New accounts upload a student ID, and admins review it in the ID checker.", idVisual(s))); });
  const tile = (x, y, w, h, n, t, line, art) => panel(x, y, w, h, D.surface, 32) + text(x + 40, y + 64, `FEATURE ${n}`, { size: 16, font: "mono", fill: D.gold, ls: 3 }) +
    text(x + 40, y + h - 84, t, { size: 44, font: "display", weight: 800 }) + text(x + 40, y + h - 40, line, { size: 22, fill: D.muted }) + art;
  fr["F6-bento"] = svg(stage(960, 540, 1, "04 · FEATURES") + g("f-headline", text(140, 172, "All of it, in one app.", { size: 64, font: "display", weight: 800 })) +
    g("bento",
      tile(140, 240, 700, 760, "01", "Live map", "Follow the runner in real time.", `<circle cx="490" cy="520" r="120" fill="url(#gg)"/><polyline points="260,700 260,560 420,560 420,420 560,420" fill="none" stroke="${D.gold}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><circle cx="560" cy="420" r="18" fill="${D.gold}" stroke="#fff" stroke-width="5"/><circle cx="260" cy="700" r="12" fill="${D.maroon}" stroke="#fff" stroke-width="4"/>`) +
      tile(880, 240, 440, 360, "02", "Notifications", "New quests, instantly.", rect(920, 330, 360, 64, "#251c1f", `rx="20"`) + rect(940, 344, 36, 36, D.gold, `rx="9"`) + rect(990, 352, 200, 10, D.dim, `rx="5"`) + rect(990, 370, 140, 8, D.line, `rx="4"`)) +
      tile(1360, 240, 420, 360, "03", "Handover lock", "Five tries, then locked.", [0, 1, 2, 3, 4, 5].map((i) => rect(1400 + i * 56, 330, 44, 60, D.surface2, `rx="10" stroke="${i < 4 ? D.gold : D.line}" stroke-width="2"`)).join("")) +
      tile(880, 640, 440, 360, "04", "Ratings", "Runner and requester, apart.", [0, 1, 2, 3, 4].map((i) => `<path d="${starPath(944 + i * 56, 740, 22)}" fill="${D.gold}"/>`).join("")) +
      tile(1360, 640, 420, 360, "05", "ID check", "Only verified students.", rect(1400, 710, 170, 100, C.card, `rx="12"`) + rect(1400, 710, 170, 24, C.maroon, `rx="12"`) + `<circle cx="1660" cy="760" r="30" fill="none" stroke="${D.green}" stroke-width="5"/><path d="M1646 760 l10 11 l18 -22" stroke="${D.green}" stroke-width="6" fill="none" stroke-linecap="round"/>`)));

  // ── Part 5 · evidence + close ──
  fr["09a0-typing"] = svg(terminal(1)); fr["09a1-typing"] = svg(terminal(8)); fr["09a-testing"] = svg(terminal(12, false, true));
  fr["09b-testing-zoom"] = svg(terminal(12, true));
  const ai = (pre) => svg(classic("How we used AI",
    g("ai-where", panel(140, 380, 790, 560, D.surface, 28) + text(184, 446, "WHERE AI HELPED (CLAUDE)", { size: 20, font: "mono", fill: D.gold, ls: 3 }) + bullets(184, 520, ["UI/UX redesign: wording, post form, role banner", "Live campus map and GPS sharing", "Runner / requester ratings", "Security and performance passes, docs"], { size: 29, max: 38, gap: 20 }), pre ? "translate(0 60)" : "", pre ? 0 : 1) +
    g("ai-verify", panel(990, 380, 790, 560, D.wine, 28, D.gold) + text(1034, 446, "HOW WE CHECKED IT", { size: 20, font: "mono", fill: D.gold, ls: 3 }) + bullets(1034, 520, ["Read and reviewed every change before merging", "Typecheck, lint, production build", "138 automated tests + emulator quest flow", "Tested on real phones over HTTPS"], { size: 29, max: 38, gap: 20 }), pre ? "translate(0 90)" : "", pre ? 0 : 1),
    { kicker: "Technical integrity · declared", chrome: "05 · EVIDENCE" }));
  fr["10a-ai"] = ai(true); fr["10-ai"] = ai(false);

  const q = 440, hw = q + 120, hh = q + 250, hx = (W - hw) / 2;
  const handover = (dy, ring = 0) => g("handover", `<rect x="${hx + 12}" y="${260 + dy + 14}" width="${hw}" height="${hh}" fill="#000" opacity=".6"/>` + rect(hx, 260 + dy, hw, hh, C.card, `stroke="${C.ink}" stroke-width="4"`) + pin(W / 2, 264 + dy) +
    `<g transform="translate(${hx + 60} ${320 + dy}) scale(${q / qrSize})">${qrInner}</g>` +
    text(W / 2, 320 + dy + q + 80, "SCAN TO TRY QUESTGO LIVE", { size: 24, font: "mono", fill: C.maroon, anchor: "middle", ls: 3 }) +
    text(W / 2, 320 + dy + q + 128, SITE.replace("https://", ""), { size: 30, weight: 700, anchor: "middle", fill: C.ink })) +
    g("pulse", rect(hx - 20 - ring, 240 + dy - ring, hw + 40 + ring * 2, hh + 40 + ring * 2, "none", `rx="${16 + ring / 3}" stroke="${D.gold}" stroke-width="4"`), "", dy ? 0 : ring ? 0 : 0.8);
  const allDone = { cyndrick: "done", ace: "done", mark: "done", sean: "done" };
  fr["11-pre"] = svg(board({ ...allDone, ace: "stamping" }, "Quest complete", "ALL FOUR QUESTS DONE", "", { chrome: "05 · CLOSE" }) + handover(1000));
  fr["11-complete"] = svg(board(allDone, "Quest complete", "ALL FOUR QUESTS DONE", "", { chrome: "05 · CLOSE" }) + handover(1000));
  const away2 = { offset: { cyndrick: [0, 1100], ace: [0, 1150], mark: [0, 1200], sean: [0, 1250] }, chrome: "05 · CLOSE" };
  fr["12-handover"] = svg(board(allDone, "Thank you", "QUESTIONS? TRY IT, ONE SCAN AWAY", "", away2) + handover(0, 0));
  fr["12b-pulse"] = svg(board(allDone, "Thank you", "QUESTIONS? TRY IT, ONE SCAN AWAY", "", away2) + handover(0, 70));

  /* ───────────── Encore: the Christmas twist ─────────────
     After "Thank you": a karaoke buildup (one click per lyric, the lights come on bulb by bulb),
     then the drop. The presenter starts the song on the laptop at X0 and clicks the drop on the beat. */
  const RED = "#e23b46", PINE = "#1f8f5a", SNOW = "#fffaf0";
  const BULB_C = [RED, D.gold, PINE, "#7fb4ff"];
  const NB = 14;
  const lights = (on, twinkle = 0) => g("lights",
    `<path d="M-20 34 ${Array.from({ length: NB + 1 }, (_, i) => `Q ${i * 130 + 50} ${i % 2 ? 92 : 70} ${i * 130 + 115} 40`).join(" ")}" fill="none" stroke="#3a3234" stroke-width="4"/>` +
    Array.from({ length: NB }, (_, i) => {
      const x = i * 130 + 115, y = 76, c = BULB_C[i % 4], lit = i < on;
      const bright = lit ? ((i + twinkle) % 3 === 0 ? 0.55 : 1) : 0;
      return g(`bulb-${i}`,
        `<circle cx="${x}" cy="${y + 12}" r="60" fill="${c}" opacity="${0.14 * bright}"/>` +
        `<circle cx="${x}" cy="${y + 12}" r="30" fill="${c}" opacity="${0.28 * bright}"/>` +
        rect(x - 8, y - 14, 16, 12, "#4a4244", `rx="3"`) +
        `<ellipse cx="${x}" cy="${y + 12}" rx="13" ry="19" fill="${lit ? c : "#2a2224"}"/>` +
        (lit ? `<ellipse cx="${x - 4}" cy="${y + 4}" rx="4" ry="6" fill="#fff" opacity=".55"/>` : ""));
    }).join(""));
  // Snow tiles every 540px so the loop X→Y→X is seamless.
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const flakes = Array.from({ length: 70 }, () => [rnd() * W, rnd() * 540, 2 + rnd() * 5, 0.35 + rnd() * 0.6]);
  const snow = (dy, op = 1) => g("snow", [-540, 0, 540].map((o) => flakes.map(([x, y, r, a]) => `<circle cx="${x.toFixed(0)}" cy="${(y + o).toFixed(0)}" r="${r.toFixed(1)}" fill="${SNOW}" opacity="${a.toFixed(2)}"/>`).join("")).join(""), `translate(0 ${dy})`, op);
  const hat = `<g id="santa-hat" transform="rotate(-8 160 100)"><path d="M66 102 C80 30 150 -30 230 -24 C270 -20 296 6 300 34 C276 18 252 34 254 102 Z" fill="${RED}"/><path d="M120 40 C160 6 210 -10 244 -6" stroke="#fff" stroke-opacity=".18" stroke-width="10" fill="none" stroke-linecap="round"/><rect x="50" y="84" width="220" height="42" rx="21" fill="${SNOW}"/><circle cx="300" cy="36" r="24" fill="${SNOW}"/></g>`;
  const elf = (id, x, y, s, { cheer = false, op } = {}) => {
    let inner = figureInner(id) + hat;
    if (cheer) inner = inner.replace('<g id="arm-l">', '<g id="arm-l" transform="rotate(150 104 288)">').replace('<g id="arm-r">', '<g id="arm-r" transform="rotate(-150 216 288)">');
    return g(`fig-${id}`, inner, `translate(${x} ${y}) scale(${s})`, op);
  };
  const CREW = ["cyndrick", "ace", "mark", "sean"];
  const crew = (mode) => CREW.map((id, i) => {
    if (mode === "hidden") return elf(id, 150 + i * 250, 1180, 0.78);
    if (mode === "peek") return elf(id, 150 + i * 250, 905 + (i % 2) * 18, 0.78);
    return elf(id, 120 + i * 270, 600 - (i % 2) * 26, 0.92, { cheer: true });
  }).join("");
  const LYRICS = [
    "We don't want a lot for Christmas.",
    "There is just one thing we need.",
    "We don't care about the bugs\nunderneath the deployment tree.",
    "We just want it for our own…",
    "More than you could ever know.",
    "Make our wish come true…",
    "All we want for Christmas is…",
  ];
  const lyricStack = (k) => LYRICS.map((l, i) => {
    const n = l.split("\n").length, d = i - k;
    const y = d === 0 ? 560 - (n - 1) * 56 : d < 0 ? 330 - (n - 1) * 40 : 760;
    const op = d === 0 ? 1 : d === -1 ? 0.22 : 0;
    const dy = d < -1 ? -200 : 0;
    return g(`lyric-${i}`, text(W / 2, y + dy, l, { size: d === 0 ? 92 : 56, font: "display", weight: 700, anchor: "middle", lh: 1.2, fill: i === 6 && d === 0 ? D.gold : D.text }), "", op);
  }).join("");
  const encoreStage = (on, glowOp) => g("bg", rect(0, 0, W, H, D.bg)) +
    g("glow", `<ellipse cx="${W / 2}" cy="620" rx="1100" ry="760" fill="url(#gm)"/>`, "", glowOp) +
    g("glow-gold", `<ellipse cx="${W / 2}" cy="180" rx="900" ry="360" fill="url(#gg)"/>`, "", Math.min(1, on / NB));
  const cue = (s) => g("cue", text(W / 2, H - 60, s, { size: 18, font: "mono", fill: D.dim, anchor: "middle", ls: 4 }));

  fr["X0-wait"] = svg(encoreStage(0, 0) + lights(0) + crew("hidden") +
    g("wait", text(W / 2, 520, "Wait.", { size: 150, font: "display", weight: 800, anchor: "middle" }) +
      text(W / 2, 610, "ONE MORE THING", { size: 24, font: "mono", fill: D.gold, anchor: "middle", ls: 6 })) + cue("♪ CUE THE MUSIC"));
  LYRICS.forEach((_, k) => {
    const on = Math.round(((k + 1) / LYRICS.length) * NB);
    fr[`X${k + 1}-lyric`] = svg(encoreStage(on, 0.2 + k * 0.1) + lights(on) + (k >= 5 ? snow(0, k === 5 ? 0.35 : 0.6) : "") +
      crew(k === 6 ? "peek" : "hidden") + g("wait", text(W / 2, 520, "", { size: 10 }), "", 0) + lyricStack(k));
  });
  const questCard = g("xmas-card",
    `<g transform="rotate(4 1500 470)">` +
    `<rect x="1268" y="214" width="480" height="520" fill="#000" opacity=".5"/>` +
    rect(1256, 200, 480, 520, C.card, `stroke="${C.ink}" stroke-width="4"`) +
    Array.from({ length: 12 }, (_, i) => `<path d="M${1256 + i * 40} 200 l20 0 l-20 34 l-20 0 Z" fill="${RED}"/>`).join("") +
    rect(1256, 200, 480, 34, "none", `stroke="${C.ink}" stroke-width="4"`) +
    rect(1292, 266, 300, 40, D.gold) + text(1306, 294, "HOLIDAY SIDE QUEST", { size: 20, font: "mono", weight: 500, fill: C.ink, ls: 3 }) +
    text(1292, 370, "Survive the\nfinal defense", { size: 50, font: "display", weight: 700, fill: C.ink, lh: 1.08 }) +
    text(1292, 480, "REWARD", { size: 18, font: "mono", fill: C.muted, ls: 4 }) +
    text(1292, 522, "Christmas break", { size: 34, weight: 700, fill: C.ink }) +
    `<path d="M1292 572 H1700" stroke="${C.line}" stroke-width="3" stroke-dasharray="10 8"/>` +
    text(1292, 610, "Accepted by all four of us", { size: 24, weight: 600, fill: C.ink }) +
    `<g transform="rotate(-8 1594 676)">` + rect(1462, 640, 264, 72, "none", `rx="8" stroke="${C.green}" stroke-width="6"`) + text(1594, 688, "COMPLETED", { size: 30, font: "display", weight: 900, fill: C.green, anchor: "middle", ls: 4 }) + `</g>` +
    `</g>`);
  const nowPlaying = (p) => g("now-playing",
    panel(1256, 830, 480, 112, D.surface, 24) +
    `<rect x="1280" y="852" width="68" height="68" rx="12" fill="${RED}"/><text x="1314" y="898" font-size="34" text-anchor="middle" fill="#fff">♪</text>` +
    text(1370, 874, "NOW PLAYING", { size: 15, font: "mono", fill: D.gold, ls: 4 }) +
    text(1370, 906, "All I Want for Christmas Is You", { size: 24, weight: 700 }) +
    rect(1370, 922, 340, 6, D.line, `rx="3"`) + rect(1370, 922, 340 * p, 6, D.gold, `rx="3"`));
  const drop = (snowY, tw, p) => svg(encoreStage(NB, 1) + lights(NB, tw) + snow(snowY, 0.9) +
    g("lyric-6", text(140, 250, "All we want for Christmas is", { size: 56, font: "display", weight: 700, fill: D.muted }), "", 1) +
    g("punchline", text(140, 410, "a passing grade.", { size: 124, font: "display", weight: 800, fill: D.gold })) +
    crew("cheer") + questCard + nowPlaying(p) +
    g("merry", text(140, H - 56, "MERRY CHRISTMAS FROM TEAM QUESTGO · CYNDRICK · ACE · MARK · SEAN", { size: 18, font: "mono", fill: D.dim, ls: 4 })));
  fr["X8-drop"] = drop(0, 0, 0.32);
  fr["X9-snow"] = drop(540, 1, 0.38);

  for (const [name, content] of Object.entries(fr)) writeFileSync(join(OUT, `${name}.svg`), content);
  writeFileSync(join(OUT, "order.json"), JSON.stringify(Object.keys(fr)));
  console.log(`${Object.keys(fr).length} frames -> ${OUT}`);
}
await main();
