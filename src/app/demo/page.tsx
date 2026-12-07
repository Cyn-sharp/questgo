import type { Metadata } from "next";
import { DemoStage } from "@/components/demo/DemoStage";

export const metadata: Metadata = {
  title: "Demo",
  description: "A scripted walkthrough of a QuestGo quest, from posting to handover. Uses sample data only.",
  robots: { index: false },
};

export default function DemoPage() {
  return <DemoStage />;
}
