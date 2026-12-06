import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { FeedbackProvider } from "@/components/providers/FeedbackProvider";

// Campus-noticeboard type: Bricolage Grotesque (expressive, poster-like) for
// headings and the brand, Inter for body text and interface labels, and
// JetBrains Mono for every peso amount, countdown and handover code.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter-face",
  display: "swap",
});

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage-face",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-jetbrains-face",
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
  themeColor: "#4f101d",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${bricolage.variable} ${jetbrains.variable}`}>
      <body className="min-h-dvh font-sans antialiased">
        <MotionProvider><FeedbackProvider>{children}</FeedbackProvider></MotionProvider>
      </body>
    </html>
  );
}
