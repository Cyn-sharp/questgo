import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// The card shown when a QuestGo link is shared (Messenger, LinkedIn, X):
// a paper notice pinned to the maroon board, with Kit waving beside it.
export const alt = "QuestGo: campus tasks, posted and done by CIT-U students";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const mascot = await readFile(join(process.cwd(), "public/mascot/pose-wave.png"));
  const mascotSrc = `data:image/png;base64,${mascot.toString("base64")}`;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", background: "#7a1f32", padding: "64px 72px", position: "relative" }}>
        {/* The notice */}
        <div style={{ display: "flex", flexDirection: "column", width: 720, background: "#f7f1e4", border: "3px solid #1b1416", borderRadius: 20, padding: "48px 52px", boxShadow: "14px 14px 0 #1b1416", transform: "rotate(-1.5deg)" }}>
          <div style={{ display: "flex", alignSelf: "flex-start", border: "2px solid #1b1416", background: "#e0b33a", color: "#1b1416", fontSize: 22, fontWeight: 700, letterSpacing: 3, padding: "6px 14px", borderRadius: 8 }}>
            CIT-U CAMPUS
          </div>
          <div style={{ display: "flex", alignItems: "center", marginTop: 26 }}>
            <svg viewBox="0 0 120 120" width="112" height="112">
              <g transform="translate(6 6)" stroke="#1b1416" strokeLinecap="round" fill="none" strokeWidth="18"><circle cx="50" cy="50" r="30" /><polygon points="72,79 79,72 102,102" strokeWidth="11" strokeLinejoin="round" /></g>
              <g stroke="#1b1416" strokeLinecap="round" fill="none" strokeWidth="18"><circle cx="50" cy="50" r="30" /><polygon points="72,79 79,72 102,102" strokeWidth="11" strokeLinejoin="round" /></g>
              <circle cx="50" cy="50" r="30" fill="none" stroke="#7a1f32" strokeWidth="13" />
              <polygon points="72,79 79,72 102,102" fill="#e0b33a" stroke="#e0b33a" strokeWidth="4" strokeLinejoin="round" />
              <circle cx="50" cy="50" r="10" fill="#1b1416" />
              <circle cx="50" cy="50" r="7" fill="#e0b33a" />
            </svg>
            <div style={{ display: "flex", marginLeft: 18, fontSize: 92, fontWeight: 800, color: "#1b1416", letterSpacing: -4, lineHeight: 1 }}>questgo</div>
          </div>
          <div style={{ display: "flex", marginTop: 20, fontSize: 38, color: "#1b1416", lineHeight: 1.25 }}>
            Post a campus task. A fellow Wildcat picks it up.
          </div>
          <div style={{ display: "flex", marginTop: 30, paddingTop: 24, borderTop: "3px dashed rgba(22,20,20,0.25)", fontSize: 28, color: "#4a4340" }}>
            Printing · Pickup · Delivery · Shopping
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain <img>. */}
        <img src={mascotSrc} alt="" width={300} height={420} style={{ position: "absolute", right: 70, bottom: 40 }} />
      </div>
    ),
    size,
  );
}
