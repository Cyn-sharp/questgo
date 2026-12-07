import type { MetadataRoute } from "next";

// Lets phones add QuestGo to the home screen with the right name and colours.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "QuestGo | CIT-U Campus",
    short_name: "QuestGo",
    description: "Post a campus task. A fellow CIT-U student picks it up.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#7a1f32",
    theme_color: "#7a1f32",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
