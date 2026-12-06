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
        <div style={{ display: "flex", flexDirection: "column", width: 720, background: "#fbf8f0", border: "3px solid #161414", borderRadius: 20, padding: "48px 52px", boxShadow: "14px 14px 0 #380913", transform: "rotate(-1.5deg)" }}>
          <div style={{ display: "flex", alignSelf: "flex-start", border: "2px solid #c9a227", background: "#f6ecc8", color: "#7a5b12", fontSize: 22, fontWeight: 700, letterSpacing: 3, padding: "6px 14px", borderRadius: 8 }}>
            CIT-U CAMPUS
          </div>
          <div style={{ display: "flex", marginTop: 26, fontSize: 92, fontWeight: 800, color: "#7a1f32", letterSpacing: -3, lineHeight: 1 }}>QuestGo</div>
          <div style={{ display: "flex", marginTop: 20, fontSize: 38, color: "#161414", lineHeight: 1.25 }}>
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
