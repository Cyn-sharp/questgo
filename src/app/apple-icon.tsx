import { ImageResponse } from "next/og";

// Home-screen icon for iPhones: a gold "Q" stamped on maroon.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#7a1f32" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 124, height: 124, borderRadius: 28, border: "6px solid #c9a227", color: "#f6ecc8", fontSize: 96, fontWeight: 800, lineHeight: 1 }}>
          Q
        </div>
      </div>
    ),
    size,
  );
}
