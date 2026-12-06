import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { FeedbackProvider } from "@/components/providers/FeedbackProvider";
import { THEME_SCRIPT } from "@/lib/theme";

// Campus-noticeboard type, one voice per kind of text, like things pinned to a board:
//   Printed   Zodiak (Fontshare, ITF Free Font License)  headlines and prices
//   Plain     Ronzino (Collletttivo, OFL)                body text and interface
//   Typed     Compagnon (Velvetyne, OFL)                 labels, tickets, timers
// Compagnon's "Bold" file is its cursive script. It is loaded as its own family
// (--font-hand-face) so a stray font-bold on typed text can never turn cursive.
const zodiak = localFont({
  src: [
    { path: "./fonts/Zodiak-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Zodiak-Bold.woff2", weight: "700", style: "normal" },
    { path: "./fonts/Zodiak-ExtraBold.woff2", weight: "800", style: "normal" },
    { path: "./fonts/Zodiak-Black.woff2", weight: "900", style: "normal" },
    { path: "./fonts/Zodiak-BlackItalic.woff2", weight: "900", style: "italic" },
  ],
  variable: "--font-zodiak-face",
  display: "swap",
});

const ronzino = localFont({
  src: [
    { path: "./fonts/Ronzino-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Ronzino-Oblique.woff2", weight: "400", style: "italic" },
    { path: "./fonts/Ronzino-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/Ronzino-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-ronzino-face",
  display: "swap",
});

const compagnon = localFont({
  src: [
    { path: "./fonts/Compagnon-Light.otf", weight: "300", style: "normal" },
    { path: "./fonts/Compagnon-LightItalic.otf", weight: "300", style: "italic" },
    { path: "./fonts/Compagnon-Roman.otf", weight: "400", style: "normal" },
    { path: "./fonts/Compagnon-Medium.otf", weight: "500", style: "normal" },
  ],
  variable: "--font-compagnon-face",
  display: "swap",
});

const hand = localFont({
  src: [{ path: "./fonts/Compagnon-Bold.otf", weight: "400", style: "normal" }],
  variable: "--font-hand-face",
  display: "swap",
});

// Absolute links for share cards: APP_URL if set (also used by the cron job),
// else Vercel's production domain, else local development.
const siteUrl = process.env.APP_URL
  ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "QuestGo | CIT-U Campus", template: "%s · QuestGo" },
  description: "Post a campus task. A fellow CIT-U student picks it up. Printing, pickups, deliveries and shopping around CIT-U.",
  applicationName: "QuestGo",
  openGraph: { type: "website", siteName: "QuestGo", locale: "en_PH" },
  twitter: { card: "summary_large_image" },
};

// viewport-fit=cover makes env(safe-area-inset-*) real on notched phones.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: "#7a1f32",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${zodiak.variable} ${ronzino.variable} ${compagnon.variable} ${hand.variable}`}>
      <head>
        {/* Sets data-theme before first paint so Maroon Night never flashes paper. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {/* Warm the connections the signed-in app needs first, so the first quest list is not waiting on a handshake. */}
        <link rel="preconnect" href="https://firestore.googleapis.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://identitytoolkit.googleapis.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-dvh font-sans antialiased">
        <MotionProvider><FeedbackProvider>{children}</FeedbackProvider></MotionProvider>
      </body>
    </html>
  );
}
