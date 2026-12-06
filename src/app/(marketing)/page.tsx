import { HeroSection } from "@/components/landing/HeroSection";
import { TrustSection } from "@/components/landing/TrustSection";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { SafetyChecklist } from "@/components/landing/SafetyChecklist";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";
import { FinalCta } from "@/components/landing/FinalCta";
import { RunnerCta } from "@/components/landing/RunnerCta";
import { ScrollProgress } from "@/components/landing/ScrollProgress";

export default function Home() {
  return (
    <>
      <ScrollProgress />
      <HeroSection />
      <HowItWorks />
      <TrustSection />
      <SafetyChecklist />
      <RunnerCta />
      <TestimonialsSection />
      <FinalCta />
    </>
  );
}