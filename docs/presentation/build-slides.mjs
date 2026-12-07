// Builds the Sprint 3 presentation frames as SVG files for Figma, plus PNG previews.
//
//   node docs/presentation/build-slides.mjs            -> frames/*.svg
//   node docs/presentation/build-slides.mjs --preview  -> also previews/*.png (needs Microsoft Edge)
//
// Every group carries an id. Figma turns ids into layer names, and Smart Animate
// morphs layers that have the same name in two frames. So keep ids stable.
import { writeFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import QRCode from "qrcode";

const HERE = dirname(fileURLToPath(import.meta.url));
// --figma swaps the brand fonts for the closest ones Figma ships (Zodiak/Ronzino/Compagnon aren't there).
const FIG = process.argv.includes("--figma");
const OUT = join(HERE, FIG ? "frames-figma" : "frames");
const W = 1920, H = 1080;
const C = { paper: "#f7f1e4", paper2: "#efe7d6", card: "#fffdf8", ink: "#1b1416", muted: "#4a4340", maroon: "#7a1f32", maroonDeep: "#380913", maroonWash: "#fdf0f2", gold: "#e0b33a", goldInk: "#7a5a12", vellum: "#f6ecc8", green: "#1f7a4c", line: "#d9cfbb" };
const F = FIG
  ? { display: "Fraunces", body: "Instrument Sans", mono: "IBM Plex Mono" }
  : { display: "Zodiak, Georgia, serif", body: "Ronzino, Arial, sans-serif", mono: "Compagnon, 'Courier New', monospace" };

const REPO = "https://github.com/Cyn-sharp/questgo";
const DATE = "December 10, 2026";
const COURSE = "CPEPE361 · SD_H1";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function wrap(str, max) {
  const lines = [];
  let line = "";
  for (const word of String(str).split(" ")) {
    if ((line + " " + word).trim().length > max) { lines.push(line.trim()); line = word; } else line += " " + word;
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}
/** Text with simple word wrap. */
function text(x, y, str, { size = 32, font = F.body, weight = 400, fill = C.ink, max = 0, lh = 1.3, anchor = "start", id, ls = 0, italic = false } = {}) {
  const lines = max ? wrap(str, max) : [str];
  if (FIG && font === "display" && weight === 800) weight = 700; // Fraunces has no ExtraBold
  const spans = lines.map((l, i) => `<tspan x="${x}" dy="${i === 0 ? 0 : size * lh}">${esc(l)}</tspan>`).join("");
  return `<text${id ? ` id="${id}"` : ""} x="${x}" y="${y}" font-family="${F[font] ?? font}" font-size="${size}" font-weight="${weight}"${italic ? ' font-style="italic"' : ""} fill="${fill}" text-anchor="${anchor}"${ls ? ` letter-spacing="${ls}"` : ""}>${spans}</text>`;
}
const g = (id, body, transform = "", opacity) => `<g id="${id}"${transform ? ` transform="${transform}"` : ""}${opacity !== undefined ? ` opacity="${opacity}"` : ""}>${body}</g>`;
const rect = (x, y, w, h, fill, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;

function svg(body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>\n`;
}

/* ───────────── Act 1: a classic slide layout, in QuestGo colours ───────────── */
function classic(n, title, content, { kicker = "Sprint 3 Review" } = {}) {
  const body =
    rect(0, 0, W, H, C.card) +
    g("topbar", rect(0, 0, W, 14, C.maroon)) +
    g("kicker", text(140, 150, kicker.toUpperCase(), { size: 22, font: "mono", fill: C.maroon, ls: 3 })) +
    g("title", text(140, 235, title, { size: 76, font: "display", weight: 800 })) +
    g("rule", rect(140, 275, 120, 8, C.gold)) +
    g("content", content) +
    g("footer", rect(0, H - 70, W, 1.5, C.line) + text(140, H - 28, `QUESTGO · ${COURSE} · ${DATE.toUpperCase()}`, { size: 18, font: "mono", fill: C.muted, ls: 2 }) + text(W - 140, H - 28, String(n).padStart(2, "0"), { size: 18, font: "mono", fill: C.muted, anchor: "end" }));
  return g("deck", body);
}
function bullets(x, y, items, { size = 36, gap = 30, max = 62, width } = {}) {
  let out = "", yy = y;
  for (const item of items) {
    const lines = wrap(item, max).length;
    out += rect(x, yy - size * 0.42, 14, 14, C.maroon) + text(x + 44, yy, item, { size, max, lh: 1.32 });
    yy += lines * size * 1.32 + gap;
  }
  return out;
}
/** A dashed box the team fills in Figma. */
function editBox(x, y, w, h, label, hint) {
  return rect(x, y, w, h, C.vellum, `stroke="${C.goldInk}" stroke-width="3" stroke-dasharray="14 10"`) +
    text(x + 32, y + 56, label, { size: 22, font: "mono", fill: C.goldInk, ls: 2 }) +
    text(x + 32, y + 110, hint, { size: 32, max: Math.floor(w / 17), fill: C.ink });
}

const TEAM = [
  { id: "cyndrick", name: "Cyndrick", role: "Project Manager · Full stack", lead: true },
  { id: "ace", name: "Ace", role: "Back-end Manager · Full stack", lead: true },
  { id: "sean", name: "Sean", role: "Front end + back end", lead: false },
  { id: "mark", name: "Mark", role: "Front end", lead: false },
];

const CONTRIB = {
  cyndrick: ["Ran the sprint board, reviews and every merge into dev and main", "Admin dashboard with accurate live data", "Student ID checker (S3-07)", "QR scanner for the handover step", "Navigation for accepted and requested quests", "Course field at sign-up · meet-up and pickup wording"],
  ace: ["Security: quest privacy, handover lockout, runner cap", "Resilience: expiry cron, rate limits, error boundaries, security headers", "Live campus map from real map data + runner GPS sharing", "Post and accept flow redesign · roles kept separate", "Ratings split into runner and requester scores", "Mobile fixes, draft autosave, deployment polish"],
  sean: ["Visual system: fonts, colours", "Motion: dialogs, toasts, stamp", "Shared form kit + post rules", "Settings, profile and chat UI"],
  mark: ["Home dashboard and hero", "Navigation between pages", "In-app notifications (S3-05)", "Images and polish pass"],
};
const SHORT = { cyndrick: "Project Manager", ace: "Back-end Manager", sean: "Full stack", mark: "Front end" };
const OBJ = { cyndrick: ["Sprint goal and board", "Retro action item", "What I built"], ace: ["Live demo with Mark and Sean", "Six stages, checked on the server", "Tests and how we used AI"] };

/* ───────────── Act 2: the quest board ───────────── */
function boardBg(heading, sub) {
  let grid = "";
  for (let x = 0; x <= W; x += 60) grid += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="${C.line}" stroke-width="1" opacity=".45"/>`;
  for (let y = 0; y <= H; y += 60) grid += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${C.line}" stroke-width="1" opacity=".45"/>`;
  return g("board", rect(0, 0, W, H, C.paper) + grid) +
    g("board-heading", text(140, 140, heading, { size: 64, font: "display", weight: 800 }) + text(140, 190, sub, { size: 24, font: "mono", fill: C.maroon, ls: 2 }));
}
const pin = (cx, cy) => `<circle cx="${cx}" cy="${cy + 3}" r="13" fill="${C.ink}" opacity=".25"/><circle cx="${cx}" cy="${cy}" r="13" fill="${C.maroon}" stroke="${C.ink}" stroke-width="3"/>`;
function tape(x, y, label, fill = C.gold, rot = -2) {
  const w = label.length * 15 + 40;
  return `<g transform="rotate(${rot} ${x} ${y})">${rect(x, y, w, 40, fill, `opacity=".95"`)}${text(x + 20, y + 28, label, { size: 20, font: "mono", weight: 500, fill: C.ink, ls: 2 })}</g>`;
}
/**
 * The COMPLETED stamp. `pre` draws it big and invisible: the frame before a stamp lands,
 * so Smart Animate slams it down.
 */
function stamp(x, y, { word = "COMPLETED", color = C.green, scale = 1, pre = false } = {}) {
  const w = word.length * 36 + 56, h = 84;
  const cx = x + (w * scale) / 2, cy = y + (h * scale) / 2;
  const s = pre ? scale * 2.4 : scale;
  const inner = rect(0, 0, w, h, "none", `stroke="${color}" stroke-width="6"`) + rect(8, 8, w - 16, h - 16, "none", `stroke="${color}" stroke-width="2"`) +
    text(w / 2, 58, word, { size: 44, font: "display", weight: 900, fill: color, anchor: "middle", ls: 4 });
  return g("stamp", `<g transform="translate(${cx} ${cy}) rotate(-9) scale(${s}) translate(${-w / 2} ${-h / 2})">${inner}</g>`, "", pre ? 0 : 0.92);
}
const check = (x, y, on) => rect(x, y, 28, 28, C.card, `stroke="${C.ink}" stroke-width="3"`) +
  (on ? `<path d="M${x + 5} ${y + 14} l7 8 l13 -17" stroke="${C.maroon}" stroke-width="5" fill="none" stroke-linecap="square"/>` : "");

/**
 * A quest card. state: open | accepted | stamping (done, stamp still in the air) | done | flipped (shows contributions).
 * Main quests are the two leads; side quests support them.
 */
function card(member, x, y, w, h, state, { rot = 0, screen = false } = {}) {
  const lead = member.lead, id = member.id;
  const pad = 40;
  const done = state === "done" || state === "stamping";
  let body = `<rect x="${x + 10}" y="${y + 10}" width="${w}" height="${h}" fill="${C.ink}"/>` +
    rect(x, y, w, h, state === "accepted" ? C.vellum : C.card, `stroke="${C.ink}" stroke-width="4"`) + pin(x + w / 2, y + 4);
  body += tape(x + pad - 6, y + 34, lead ? "MAIN QUEST" : "SIDE QUEST", lead ? C.gold : C.paper2, lead ? -2 : 2);
  if (state === "flipped" && w > 1000) {
    // Full-width card: two columns.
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
    CONTRIB[id].forEach((item, i) => {
      const yy = y + 214 + i * 36;
      body += rect(x + pad, yy - 11, 9, 9, C.maroon) + text(x + pad + 22, yy, item, { size: 21 });
    });
  } else if (lead) {
    body += text(x + pad, y + 150, QUEST[id], { size: 44, font: "display", weight: 800, max: 20, lh: 1.1 });
    const afterQuest = y + 150 + Math.ceil(QUEST[id].length / 20) * 48;
    if (screen) {
      const sw = w - pad * 2;
      body += g(`screen-${id}`, rect(x + pad, afterQuest + 10, sw, sw * 9 / 16, C.ink) + text(x + w / 2, afterQuest + 10 + sw * 9 / 32 + 10, "QuestGo, live", { size: 26, font: "mono", fill: C.paper, anchor: "middle" }));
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
    const runnerLine = state === "open" ? "Waiting for a runner" : `Accepted by ${member.name}`;
    body += `<line x1="${x + pad}" y1="${y + h - 110}" x2="${x + w - pad}" y2="${y + h - 110}" stroke="${C.ink}" stroke-width="2" stroke-dasharray="8 8"/>`;
    body += text(x + pad, y + h - 66, runnerLine, { size: lead ? 30 : 26, weight: 700, fill: state === "open" ? C.muted : C.ink });
    body += text(x + pad, y + h - 30, `${SHORT[id].toUpperCase()}  ·  ${MIN[id]}`, { size: 18, font: "mono", fill: C.maroon, ls: 2 });
    if (done) body += lead ? stamp(x + w - 400, y + h - 250, { pre: state === "stamping" }) : stamp(x + w - 262, y + 206, { scale: 0.58, pre: state === "stamping" });
  }
  return g(`card-${id}`, body, rot ? `rotate(${rot} ${x + w / 2} ${y + h / 2})` : "");
}

const M = Object.fromEntries(TEAM.map((m) => [m.id, m]));
const QUEST = { cyndrick: "Sprint 3 outcomes", ace: "Live demo + under the hood", sean: "Run the quest", mark: "Post the quest" };
const SUB = { sean: "RUNNER · ON A PHONE", mark: "REQUESTER · ON A LAPTOP" };
const MIN = { cyndrick: "3 MIN", ace: "8 MIN", sean: "WITH ACE", mark: "WITH ACE" };
// Board positions: [x, y, w, h, rotation].
const POS = { cyndrick: [140, 250, 560, 740, -1.2], ace: [760, 250, 560, 740, 0.8], mark: [1380, 250, 400, 355, 1.5], sean: [1380, 635, 400, 355, -1.2] };
function board(states, heading, sub, extra = "", opts = {}) {
  let out = boardBg(heading, sub);
  for (const id of ["cyndrick", "ace", "mark", "sean"]) {
    const [x0, y0, w, h, rot] = POS[id];
    const [dx, dy] = opts.offset?.[id] ?? [0, 0];
    out += card(M[id], x0 + dx, y0 + dy, w, h, states[id], { rot, screen: id === "ace" && opts.screen });
  }
  return out + extra;
}

/* ───────────── Ace: under the hood ───────────── */
const STAGES = [
  ["posted", "Posted", "One active quest per requester. A lock document stops double posting."],
  ["accepted", "Accepted", "A transaction: two runners can't take the same quest. Runner cap of 3 at once."],
  ["progress", "In progress", "Live location must be on before the runner can start."],
  ["handover", "Ready for handover", "Server keeps a one-time QR token + 6-digit backup code. Wrong codes lock out."],
  ["completed", "Completed", "QR scanned, quest closes, cash changes hands in person."],
  ["rated", "Rated", "Each side rates the other. Runner and requester scores kept apart."],
];
function flow(active) {
  let out = boardBg("Under the hood", "ONE QUEST, SIX STAGES, ALL CHECKED ON THE SERVER");
  const x0 = 140, y = 330, bw = 250, gap = 24;
  STAGES.forEach(([id, label], i) => {
    const x = x0 + i * (bw + gap), on = i <= active, now = i === active;
    let node = `<rect x="${x + 8}" y="${y + 8}" width="${bw}" height="130" fill="${C.ink}"/>` + rect(x, y, bw, 130, now ? C.maroon : on ? C.vellum : C.card, `stroke="${C.ink}" stroke-width="4"`);
    node += text(x + 22, y + 44, String(i + 1).padStart(2, "0"), { size: 22, font: "mono", fill: now ? C.gold : C.maroon });
    const long = label.length > 12;
    node += text(x + 22, y + (long ? 80 : 98), label, { size: long ? 28 : 34, font: "display", weight: 800, fill: now ? C.card : C.ink, max: 12, lh: 1.05 });
    out += g(`node-${id}`, node);
    if (i < STAGES.length - 1) out += g(`arrow-${i}`, `<path d="M${x + bw + 4} ${y + 65} h${gap - 8}" stroke="${on && i < active ? C.maroon : C.line}" stroke-width="5"/>`);
  });
  const [, label, note] = STAGES[active];
  const cx = x0 + active * (bw + gap);
  out += g("callout", `<path d="M${cx + 60} ${y + 150} l30 50 l30 -50 z" fill="${C.ink}"/>` + rect(140, y + 196, W - 280, 220, C.ink) +
    text(190, y + 268, label.toUpperCase(), { size: 24, font: "mono", fill: C.gold, ls: 3 }) +
    text(190, y + 330, note, { size: 40, fill: C.card, max: 70, lh: 1.25 }));
  out += g("ace-tag", text(W - 140, H - 60, "ACE · BACK END", { size: 20, font: "mono", fill: C.maroon, anchor: "end", ls: 2 }));
  return out;
}

/* ───────────── Testing ───────────── */
const TEST_LINES = [
  ["$ npm test", C.gold],
  ["", C.card],
  ["✔ quest stages only move forward", C.card],
  ["✔ two runners cannot accept one quest", C.card],
  ["✔ handover locks after wrong codes", C.card],
  ["✔ ratings are kept per role as well as overall", C.card],
  ["✔ post form rejects incomplete quests", C.card],
  ["  … 133 more", "#a99f8f"],
  ["", C.card],
  ["ℹ tests 138", C.card],
  ["ℹ pass 138", "#7fd3a3"],
  ["ℹ fail 0", C.card],
];
function terminal(zoomed) {
  let out = boardBg("How we tested it", "EVIDENCE · RUN LIVE DURING THE PRESENTATION");
  const [x, y, w, h] = zoomed ? [140, 250, 820, 700] : [140, 250, 1640, 700];
  let term = `<rect x="${x + 10}" y="${y + 10}" width="${w}" height="${h}" fill="${C.maroon}"/>` + rect(x, y, w, h, C.ink, `stroke="${C.ink}" stroke-width="4"`) + rect(x, y, w, 50, "#2c2326");
  term += [0, 1, 2].map((i) => `<circle cx="${x + 34 + i * 30}" cy="${y + 25}" r="9" fill="${["#c0504d", C.gold, "#5aa36f"][i]}"/>`).join("");
  term += text(x + w / 2, y + 33, "questgo — npm test", { size: 18, font: "mono", fill: "#a99f8f", anchor: "middle" });
  TEST_LINES.forEach(([line, fill], i) => { term += text(x + 40, y + 110 + i * 46, line, { size: zoomed ? 24 : 30, font: "mono", fill }); });
  out += g("terminal", term);
  if (zoomed) {
    const cx = 1010, cy = 250, cw = 770, ch = 700;
    let code = `<rect x="${cx + 10}" y="${cy + 10}" width="${cw}" height="${ch}" fill="${C.ink}"/>` + rect(cx, cy, cw, ch, C.card, `stroke="${C.ink}" stroke-width="4"`);
    code += text(cx + 36, cy + 56, "tests/backend-hardening.test.mjs", { size: 20, font: "mono", fill: C.maroon });
    const src = [
      'test("ratings are kept per role", () => {',
      '  const first = nextAggregate(undefined, 5, "runner");',
      "  assert.equal(first.runnerAverageRating, 5);",
      "  assert.equal(first.requesterRatingCount, undefined);",
      "",
      '  const second = nextAggregate(first, 3, "requester");',
      "  assert.equal(second.averageRating, 4);",
      "  assert.equal(second.requesterAverageRating, 3);",
      "",
      '  assert.equal(formatRating(4.75, 12), "4.8 (12)");',
      '  assert.equal(formatRating(null, 0), "New");',
      "});",
    ];
    src.forEach((line, i) => { code += text(cx + 36, cy + 120 + i * 44, line, { size: 19, font: "mono", fill: C.ink }); });
    code += rect(cx, cy + ch - 120, cw, 120, C.vellum, `stroke="${C.ink}" stroke-width="4"`) + text(cx + 36, cy + ch - 70, "Also: an emulator test runs a whole quest", { size: 24, weight: 700 }) + text(cx + 36, cy + ch - 34, "post → accept → hand over → rate, on a local Firebase", { size: 22, fill: C.muted });
    out += g("code", code);
  }
  return out;
}

/* ───────────── Frames ───────────── */
async function main() {
  mkdirSync(OUT, { recursive: true });
  for (const f of readdirSync(OUT)) rmSync(join(OUT, f));
  const qr = await QRCode.toString(REPO, { type: "svg", margin: 0, color: { dark: C.ink, light: "#0000" } });
  const qrInner = qr.replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
  const qrSize = Number(/viewBox="0 0 (\d+)/.exec(qr)[1]);

  const frames = {};
  // Part 1 · Cyndrick
  // 00 is the title with everything lowered and invisible; it auto-advances so the deck opens with a reveal.
  const title = (hidden) => {
    const o = hidden ? 0 : undefined, d = (n) => (hidden ? `translate(0 ${n})` : "");
    return svg(g("deck",
      rect(0, 0, W, H, C.card) + g("topbar", rect(0, 0, W, 14, C.maroon)) +
      g("kicker", text(140, 330, `SPRINT 3 REVIEW · ${COURSE}`, { size: 26, font: "mono", fill: C.maroon, ls: 4 }), d(30), o) +
      g("title", text(140, 500, "QuestGo", { size: 190, font: "display", weight: 900 }), d(70), o) +
      g("rule", rect(140, 560, 160, 10, C.gold), d(0), o) +
      g("subtitle", text(140, 650, "Campus errands, run by students for students.", { size: 46, fill: C.muted }), d(50), o) +
      g("footer", rect(0, H - 70, W, 1.5, C.line) + text(140, H - 28, `CYNDRICK · ACE · SEAN · MARK  —  ${DATE.toUpperCase()}`, { size: 20, font: "mono", fill: C.muted, ls: 2 }), "", o)));
  };
  frames["00-intro"] = title(true);
  frames["01-title"] = title(false);

  let team = "";
  TEAM.forEach((m, i) => {
    const x = 140 + i * 420, y = 360, lead = m.lead;
    team += g(`member-${m.id}`, `<rect x="${x + 8}" y="${y + 8}" width="380" height="440" fill="${lead ? C.maroon : C.line}"/>` + rect(x, y, 380, 440, lead ? C.vellum : C.card, `stroke="${C.ink}" stroke-width="${lead ? 4 : 2}"`) +
      `<circle cx="${x + 80}" cy="${y + 100}" r="50" fill="${lead ? C.maroon : C.paper2}" stroke="${C.ink}" stroke-width="3"/>` + text(x + 80, y + 118, m.name[0], { size: 48, font: "display", weight: 800, fill: lead ? C.card : C.ink, anchor: "middle" }) +
      text(x + 36, y + 230, m.name, { size: 56, font: "display", weight: 800 }) + text(x + 36, y + 280, m.role, { size: 24, max: 26, fill: C.muted }) +
      text(x + 36, y + 400, lead ? "LEAD" : "SUPPORT", { size: 20, font: "mono", fill: lead ? C.maroon : C.muted, ls: 3 }));
  });
  frames["02-team"] = svg(classic(2, "The team", team, { kicker: "Who built QuestGo" }));

  frames["03-sprint-goal"] = svg(classic(3, "Sprint 3 goal",
    g("goal", rect(140, 340, 1640, 210, C.maroonWash, `stroke="${C.maroon}" stroke-width="3"`) + text(190, 425, "One quest, start to finish, on a build we can deploy:", { size: 40, weight: 700 }) + text(190, 490, "post → accept → live map → hand over → rate.", { size: 40, fill: C.maroon, weight: 700 })) +
    g("goal-points", bullets(140, 640, ["Finish the QR handover and rating so a quest can really close", "Admin tools: ID checker and accurate admin data", "Make it safe and fast enough to put in front of real students"], { size: 34 })), { kicker: "What we set out to do · edit if needed" }));

  const boardShot = (scale, tx, ty) => g("sprint-board", `<g transform="translate(${tx} ${ty}) scale(${scale})">` + rect(0, 0, 1640, 640, C.paper2, `stroke="${C.ink}" stroke-width="3"`) +
    ["To do", "In progress", "Review", "Done"].map((col, i) => text(40 + i * 410, 60, col.toUpperCase(), { size: 24, font: "mono", fill: C.maroon, ls: 2 }) + Array.from({ length: [2, 1, 1, 6][i] }, (_, j) => rect(40 + i * 410, 90 + j * 88, 360, 70, C.card, `stroke="${C.line}" stroke-width="2"`)).join("")).join("") +
    text(820, 610, "REPLACE THIS GROUP'S FILL WITH YOUR SPRINT BOARD SCREENSHOT", { size: 22, font: "mono", fill: C.goldInk, anchor: "middle", ls: 1 }) + "</g>");
  frames["04a-sprint-board"] = svg(classic(4, "Sprint 3 board", `<clipPath id="clip-board"><rect x="140" y="320" width="1640" height="640"/></clipPath><g clip-path="url(#clip-board)">${boardShot(1, 140, 320)}</g>`, { kicker: "What we delivered" }));
  frames["04b-board-done"] = svg(classic(4, "Done in Sprint 3", `<clipPath id="clip-board"><rect x="140" y="320" width="1640" height="640"/></clipPath><g clip-path="url(#clip-board)">${boardShot(2.1, 140 - 1230 * 2.1 + 1640 / 2 - 180 * 2.1 + 400, 320 - 40)}</g>` , { kicker: "Zoom: the Done column" }));
  frames["04c-board-unfinished"] = svg(classic(4, "Still unfinished",
    `<clipPath id="clip-board"><rect x="140" y="320" width="800" height="640"/></clipPath><g clip-path="url(#clip-board)">${boardShot(2.1, 140 - 40 * 2.1 + 60, 320 - 40)}</g>` +
    g("unfinished", bullets(1010, 400, ["Campus map labels still being checked against the official map", "Start isn't blocked by the server yet when location is off (only in the app)", "Admin screens: final check with a real admin account", "Dark mode on the quest page, chat and dialogs"], { size: 30, max: 40, gap: 26 })), { kicker: "Honest about what's left" }));
  frames["05-retro"] = svg(classic(5, "Sprint 2 retro → Sprint 3",
    g("before", rect(140, 340, 780, 480, C.card, `stroke="${C.ink}" stroke-width="3"`) + text(180, 410, "SPRINT 2 ACTION ITEM", { size: 22, font: "mono", fill: C.maroon, ls: 2 }) + editBox(180, 450, 700, 330, "EDIT IN FIGMA", "Write your Sprint 2 retrospective action item here.")) +
    g("retro-arrow", `<path d="M950 580 h80 m-26 -26 l26 26 l-26 26" stroke="${C.maroon}" stroke-width="8" fill="none"/>`) +
    g("after", rect(1060, 340, 720, 480, C.vellum, `stroke="${C.ink}" stroke-width="3"`) + text(1100, 410, "WHAT CHANGED IN SPRINT 3", { size: 22, font: "mono", fill: C.maroon, ls: 2 }) + editBox(1100, 450, 640, 330, "EDIT IN FIGMA", "What you did differently, and the result.")),
    { kicker: "One retrospective action item" }));
  frames["05b-cyndrick"] = svg(classic(6, "Cyndrick · what I built",
    g("cyndrick-points", bullets(140, 380, CONTRIB.cyndrick, { size: 34, max: 70, gap: 22 })), { kicker: "Main quest 1 · Project Manager, full stack" }));

  // The twist: the slide deck becomes Cyndrick's finished quest card on a quest board.
  const [cx, cy, cw] = POS.cyndrick;
  const s = cw / W;
  frames["06a-twist"] = svg(boardBg("Quest board", "SPRINT 3 REVIEW · FOUR QUESTS, FOUR PEOPLE") +
    `<g id="deck" transform="translate(${cx} ${cy + 140}) scale(${s})">` + /<g id="deck">([\s\S]*)<\/g><\/svg>/.exec(frames["05b-cyndrick"])[1] + "</g>");
  frames["06b-pre"] = svg(board({ cyndrick: "stamping", ace: "open", mark: "open", sean: "open" }, "Quest board", "SPRINT 3 REVIEW · FOUR QUESTS, FOUR PEOPLE"));
  frames["06b-quest-board"] = svg(board({ cyndrick: "done", ace: "open", mark: "open", sean: "open" }, "Quest board", "SPRINT 3 REVIEW · FOUR QUESTS, FOUR PEOPLE"));
  frames["06c-side-quests"] = svg(board({ cyndrick: "done", ace: "open", mark: "flipped", sean: "flipped" }, "Side quests", "SEAN AND MARK · WHAT WE BUILT"));
  frames["06d-accepted"] = svg(board({ cyndrick: "done", ace: "accepted", mark: "accepted", sean: "accepted" }, "Live demo", "ACE NARRATES · MARK POSTS · SEAN RUNS", "", { screen: true }));
  // Ace's card grows to fill the screen; paste the app screenshot into "screen-ace".
  // The other cards fly off the board while Ace's screen fills it.
  const away = { cyndrick: [-1000, 0], mark: [700, 0], sean: [700, 0] };
  frames["06e-handoff"] = svg(boardBg("Live demo", "ACE NARRATES · MARK POSTS · SEAN RUNS") +
    ["cyndrick", "mark", "sean"].map((id) => { const [x, y, w, h, rot] = POS[id]; return card(M[id], x + away[id][0], y, w, h, id === "cyndrick" ? "done" : "accepted", { rot }); }).join("") +
    g("card-ace", g("screen-ace", rect(0, 0, W, H, C.ink) + text(W / 2, H / 2 - 20, "PASTE A SCREENSHOT OF THE LIVE DASHBOARD HERE", { size: 34, font: "mono", fill: C.paper, anchor: "middle", ls: 2 }) + text(W / 2, H / 2 + 40, "Same browser, same window size, taken on the presenting laptop", { size: 26, fill: "#a99f8f", anchor: "middle" }))));

  // Part 4 · Ace (back from the live demo)
  frames["07a-pre"] = svg(board({ cyndrick: "done", ace: "accepted", mark: "stamping", sean: "stamping" }, "Quest board", "THE DEMO QUEST IS DONE · NOW, HOW IT WORKS", "", { screen: true }));
  frames["07a-back"] = svg(board({ cyndrick: "done", ace: "accepted", mark: "done", sean: "done" }, "Quest board", "THE DEMO QUEST IS DONE · NOW, HOW IT WORKS", "", { screen: true }));
  frames["07b-ace"] = svg(boardBg("Ace · what I built", "MAIN QUEST 2 · BACK-END MANAGER, FULL STACK") + card(M.ace, 140, 250, 1640, 740, "flipped"));
  STAGES.forEach((_, i) => { frames[`08${"abcdef"[i]}-flow-${STAGES[i][0]}`] = svg(flow(i)); });
  frames["09a-testing"] = svg(terminal(false));
  frames["09b-testing-zoom"] = svg(terminal(true));
  frames["10-ai"] = svg(classic(10, "How we used AI",
    g("ai-where", rect(140, 330, 790, 600, C.card, `stroke="${C.ink}" stroke-width="3"`) + text(180, 395, "WHERE AI HELPED (CLAUDE)", { size: 22, font: "mono", fill: C.maroon, ls: 2 }) + bullets(180, 470, ["UI/UX redesign: wording, post form, role banner", "Live campus map and GPS sharing", "Runner / requester ratings", "Security and performance passes, docs"], { size: 30, max: 38, gap: 22 })) +
    g("ai-verify", rect(990, 330, 790, 600, C.vellum, `stroke="${C.ink}" stroke-width="3"`) + text(1030, 395, "HOW WE CHECKED IT", { size: 22, font: "mono", fill: C.maroon, ls: 2 }) + bullets(1030, 470, ["Read and reviewed every change before merging", "Typecheck, lint, production build", "138 automated tests + emulator quest flow", "Tested on real phones over HTTPS"], { size: 30, max: 38, gap: 22 })),
    { kicker: "Technical integrity · declared" }));
  // Closing: the last stamp lands, then the board clears for a QR handover card, like the app's own handover.
  const q = 460, hw = q + 120, hh = q + 250, hx = (W - hw) / 2;
  const handover = (dy) => g("handover", `<rect x="${hx + 12}" y="${250 + dy + 12}" width="${hw}" height="${hh}" fill="${C.ink}"/>` + rect(hx, 250 + dy, hw, hh, C.card, `stroke="${C.ink}" stroke-width="4"`) + pin(W / 2, 254 + dy) +
    `<g transform="translate(${hx + 60} ${310 + dy}) scale(${q / qrSize})">${qrInner}</g>` +
    text(W / 2, 310 + dy + q + 80, "SCAN TO COMPLETE THE HANDOVER", { size: 24, font: "mono", fill: C.maroon, anchor: "middle", ls: 3 }) +
    text(W / 2, 310 + dy + q + 130, REPO.replace("https://", ""), { size: 30, weight: 700, anchor: "middle" }));
  const allDone = { cyndrick: "done", ace: "done", mark: "done", sean: "done" };
  frames["11-pre"] = svg(board({ ...allDone, ace: "stamping" }, "Quest complete", "ALL FOUR QUESTS DONE") + handover(1000));
  frames["11-complete"] = svg(board(allDone, "Quest complete", "ALL FOUR QUESTS DONE") + handover(1000));
  frames["12-handover"] = svg(board(allDone, "Thank you", "QUESTIONS? THE CODE IS ONE SCAN AWAY", "", { offset: { cyndrick: [0, 1100], ace: [0, 1150], mark: [0, 1200], sean: [0, 1250] } }) + handover(0));

  for (const [name, content] of Object.entries(frames)) writeFileSync(join(OUT, `${name}.svg`), content);
  writeFileSync(join(OUT, "order.json"), JSON.stringify(Object.keys(frames)));
  console.log(`${Object.keys(frames).length} frames -> ${OUT}`);
  if (process.argv.includes("--preview")) await preview(Object.keys(frames));
}

/* ───────────── PNG previews through headless Edge ───────────── */
async function preview(names) {
  const { spawn } = await import("node:child_process");
  const prevDir = join(HERE, "previews");
  mkdirSync(prevDir, { recursive: true });
  const fonts = resolve(HERE, "../../src/app/fonts").replace(/\\/g, "/");
  const face = (fam, file, weight, style = "normal") => `@font-face{font-family:${fam};src:url("file:///${fonts}/${file}");font-weight:${weight};font-style:${style}}`;
  const css = [face("Zodiak", "Zodiak-Regular.woff2", 400), face("Zodiak", "Zodiak-Bold.woff2", 700), face("Zodiak", "Zodiak-ExtraBold.woff2", 800), face("Zodiak", "Zodiak-Black.woff2", 900),
    face("Ronzino", "Ronzino-Regular.woff2", 400), face("Ronzino", "Ronzino-Medium.woff2", 500), face("Ronzino", "Ronzino-Bold.woff2", 700),
    face("Compagnon", "Compagnon-Roman.otf", 400), face("Compagnon", "Compagnon-Medium.otf", 500)].join("");
  const PORT = 9363, EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
  const profile = join(process.env.TEMP || HERE, "qg-slides-profile");
  const edge = spawn(EDGE, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "--allow-file-access-from-files", `--window-size=${W},${H}`, "--no-first-run", "about:blank"], { stdio: "ignore" });
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let target;
  for (let i = 0; i < 480 && !target; i++) { await sleep(250); try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === "page"); } catch { /* not up yet */ } }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r));
  let id = 0; const pending = new Map();
  ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  for (const name of names) {
    const page = join(prevDir, "_page.html");
    writeFileSync(page, `<!doctype html><style>${css}html,body{margin:0}</style>${(await import("node:fs")).readFileSync(join(OUT, `${name}.svg`), "utf8")}`);
    await send("Page.navigate", { url: "file:///" + page.replace(/\\/g, "/") });
    await sleep(900);
    const shot = await send("Page.captureScreenshot", { format: "png" });
    writeFileSync(join(prevDir, `${name}.png`), Buffer.from(shot.result.data, "base64"));
  }
  rmSync(join(prevDir, "_page.html"));
  ws.close(); edge.kill();
  console.log(`previews -> ${prevDir}`);
}

await main();
process.exit(0);
