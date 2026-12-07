import { ImageResponse } from "next/og";

// Home-screen icon for iPhones: the QuestGo pin on maroon.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#7a1f32" }}>
        <svg viewBox="0 0 120 120" width="132" height="132">
          <g transform="translate(6 6)" opacity="0.55" stroke="#2a0a13" strokeLinecap="round" fill="none" strokeWidth="13">
            <circle cx="50" cy="50" r="30" />
            <polygon points="72,79 79,72 102,102" fill="#2a0a13" strokeWidth="4" strokeLinejoin="round" />
          </g>
          <circle cx="50" cy="50" r="30" fill="none" stroke="#f7f1e4" strokeWidth="13" />
          <polygon points="72,79 79,72 102,102" fill="#e0b33a" stroke="#e0b33a" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="50" cy="50" r="7" fill="#e0b33a" />
        </svg>
      </div>
    ),
    size,
  );
}
