// Builds the four chibi team figures as layered SVGs for Figma.
//   node docs/presentation/build-figures.mjs  -> figures/*.svg
// Layer ids become Figma layer names. arm-l / arm-r hang from shoulder pivots
// (104,288) and (216,288) so Figma can rotate them into poses.
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "figures");

const HAIR = "#17110f", HAIR_HI = "#3d302a", PANTS = "#1b1b20", SHOE = "#0d0d10", SHIRT = "#fbf8f2";

const PEOPLE = {
  ace: {
    skin: "#f1caa6", jacket: "#1f2c4c", lapel: "#172240", tie: "#2a3a63", tieClip: true,
    hair: `<path d="M54 178 C34 88 92 12 168 12 C248 12 292 86 268 178 C262 146 252 124 236 112 C214 96 182 98 150 96 C118 94 94 108 78 126 C66 140 58 158 54 178 Z"/>`,
    hi: `<path d="M98 66 C132 34 184 28 224 46"/><path d="M226 64 C246 76 258 96 262 120"/>`,
  },
  cyndrick: {
    skin: "#d8a27b", jacket: "#2d2d34", lapel: "#222228", tie: "#121215",
    hair: `<path d="M46 200 C26 96 86 22 166 22 C248 22 300 98 274 200 C270 168 262 146 246 130 C236 146 214 140 200 124 C184 142 156 140 142 124 C124 142 100 146 86 134 C70 150 54 172 46 200 Z"/>`,
    hi: `<path d="M90 82 C110 60 140 52 170 56"/><path d="M186 58 C214 62 238 76 252 98"/>`,
    face: `<path d="M140 207 C150 202 157 204 160 207 C163 204 170 202 180 207 C170 210 164 209 160 209 C156 209 150 210 140 207 Z" fill="${HAIR}"/>
           <ellipse cx="160" cy="238" rx="6" ry="4" fill="${HAIR}" opacity=".7"/>`,
    mouthY: 222,
  },
  mark: {
    skin: "#eac09a", jacket: "#2d2d34", lapel: "#222228", tie: "#121215",
    hair: `<path d="M54 168 C44 88 100 38 164 38 C230 38 280 88 266 168 C260 138 246 120 226 112 C196 100 158 112 124 110 C98 108 78 120 66 138 C60 148 56 158 54 168 Z"/>`,
    hi: `<path d="M124 50 C118 70 114 90 112 108"/><path d="M180 48 C214 52 244 70 258 100"/>`,
    face: `<path d="M138 206 C150 199 158 203 160 206 C162 203 170 199 182 206 C170 211 164 209 160 208 C156 209 150 211 138 206 Z" fill="${HAIR}" opacity=".3"/>
           <ellipse cx="160" cy="232" rx="36" ry="18" fill="${HAIR}" opacity=".05"/>`,
    mouthY: 220,
  },
  sean: {
    skin: "#d9a17c", jacket: "#2d2d34", lapel: "#222228", tie: "#15151a",
    hair: `<path d="M50 172 C40 100 66 56 96 46 L88 20 L122 38 L134 10 L158 34 L184 8 L194 38 L228 16 L228 50 C262 62 286 110 270 172 C264 146 252 128 236 120 L230 148 L210 120 L190 152 L172 120 L152 148 L138 116 L116 142 L104 120 C84 128 64 144 50 172 Z"/>`,
    hi: `<path d="M120 52 L138 30"/><path d="M176 48 L190 24"/><path d="M226 66 C244 80 256 100 262 122"/>`,
    brow: 8,
  },
};

/** The figure's layers without the outer <svg>, for embedding in slides. */
export function figureInner(id) { return figure(PEOPLE[id]).replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, ""); }

function figure(p) {
  const arm = (id, x) => `<g id="${id}"><rect x="${x - 15}" y="282" width="30" height="88" rx="15" fill="${p.jacket}" stroke="#fff" stroke-opacity=".14" stroke-width="2"/><rect x="${x - 13}" y="356" width="26" height="9" rx="3" fill="${SHIRT}"/><circle cx="${x}" cy="378" r="14" fill="${p.skin}"/></g>`;
  const brow = p.brow ?? 7, mouthY = p.mouthY ?? 214;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="440" viewBox="0 0 320 440">
<g id="shadow"><ellipse cx="160" cy="428" rx="86" ry="11" fill="#000" opacity=".4"/></g>
<g id="legs"><rect x="124" y="360" width="30" height="60" rx="10" fill="${PANTS}"/><rect x="166" y="360" width="30" height="60" rx="10" fill="${PANTS}"/><ellipse cx="137" cy="421" rx="22" ry="10" fill="${SHOE}"/><ellipse cx="183" cy="421" rx="22" ry="10" fill="${SHOE}"/></g>
<g id="body">
  <rect x="146" y="246" width="28" height="30" fill="${p.skin}"/>
  <path d="M98 302 Q100 272 130 268 L190 268 Q220 272 222 302 L226 370 Q226 384 212 384 L108 384 Q94 384 94 370 Z" fill="${p.jacket}" stroke="#fff" stroke-opacity=".14" stroke-width="2"/>
  <path d="M136 268 L184 268 L160 322 Z" fill="${SHIRT}"/>
  <path d="M155 280 L165 280 L171 332 L160 346 L149 332 Z" fill="${p.tie}"/>
  <path d="M152 272 L168 272 L165 282 L155 282 Z" fill="${p.tie}"/>
  ${p.tieClip ? `<rect x="148" y="306" width="24" height="4" rx="2" fill="#c9ccd3"/>` : ""}
  <path d="M136 268 L160 334 L126 292 L132 270 Z" fill="${p.lapel}"/><path d="M184 268 L160 334 L194 292 L188 270 Z" fill="${p.lapel}"/>
  <circle cx="160" cy="356" r="3.5" fill="${p.lapel}"/>
</g>
<g id="head">
  <ellipse cx="58" cy="180" rx="16" ry="21" fill="${p.skin}"/><ellipse cx="262" cy="180" rx="16" ry="21" fill="${p.skin}"/>
  <ellipse cx="160" cy="166" rx="104" ry="98" fill="${p.skin}"/>
  <ellipse cx="102" cy="210" rx="17" ry="9" fill="#ff7f7f" opacity=".28"/><ellipse cx="218" cy="210" rx="17" ry="9" fill="#ff7f7f" opacity=".28"/>
  <ellipse cx="124" cy="184" rx="12.5" ry="16.5" fill="#211915"/><ellipse cx="196" cy="184" rx="12.5" ry="16.5" fill="#211915"/>
  <circle cx="129" cy="178" r="5" fill="#fff"/><circle cx="201" cy="178" r="5" fill="#fff"/><circle cx="120" cy="191" r="2.4" fill="#fff" opacity=".8"/><circle cx="192" cy="191" r="2.4" fill="#fff" opacity=".8"/>
  <path d="M104 152 Q124 142 142 150" stroke="${HAIR}" stroke-width="${brow}" stroke-linecap="round" fill="none"/><path d="M178 150 Q196 142 216 152" stroke="${HAIR}" stroke-width="${brow}" stroke-linecap="round" fill="none"/>
  <path d="M157 196 Q163 201 158 204" stroke="#000" stroke-opacity=".22" stroke-width="3" stroke-linecap="round" fill="none"/>
  ${p.face ?? ""}
  <path d="M146 ${mouthY} Q160 ${mouthY + 12} 174 ${mouthY}" stroke="#7a2b2b" stroke-width="5" stroke-linecap="round" fill="none"/>
  <g fill="${HAIR}" stroke="#4a3a33" stroke-width="3" stroke-linejoin="round">${p.hair}</g>
  <g stroke="${HAIR_HI}" stroke-width="5" stroke-linecap="round" fill="none" opacity=".55">${p.hi}</g>
</g>
${arm("arm-l", 104)}
${arm("arm-r", 216)}
</svg>
`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  mkdirSync(OUT, { recursive: true });
  for (const [id, p] of Object.entries(PEOPLE)) writeFileSync(join(OUT, `fig-${id}.svg`), figure(p));
  console.log("figures ->", OUT);
}
