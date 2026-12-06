import Image from "next/image";
import type { ReactNode } from "react";

type Pose = "wave" | "think" | "thumbs-up" | "tip" | "point" | "cheer" | "excited";

// Molecule: an empty list with Kit, the QuestGo mascot, saying what to do next.
// "light" sits on white paper; "dark" sits on the dark header panels.
export function MascotEmpty({ pose, title, description, action, tone = "light", size = 112 }: {
  pose: Pose;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  tone?: "light" | "dark";
  size?: number;
}) {
  const dark = tone === "dark";
  return (
    <div className="flex flex-col items-center px-4 py-6 text-center">
      <Image
        src={`/mascot/pose-${pose}.png`}
        alt=""
        width={364}
        height={510}
        style={{ height: size, width: "auto" }}
        className="mascot-bob"
      />
      <p className={`mt-3 font-display text-h3 font-bold ${dark ? "text-white" : "text-dark"}`}>{title}</p>
      {description && <p className={`mt-1 max-w-xs text-sm ${dark ? "text-white/60" : "text-muted"}`}>{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
