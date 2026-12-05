import { Hero } from "@/components/hero/Hero";
import { DemoSection, DemoStoreProvider } from "@/components/demo";
import { WhatSection } from "@/components/why";
import { WhySection } from "@/components/why/WhySection";
import { RoadmapSection } from "@/components/phases/RoadmapSection";
import { PrinciplesSection, WhoSection, TeamSection, Footer } from "@/components/more";

export default function Home() {
  return (
    <DemoStoreProvider>
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <DemoSection />
        <WhySection />
        <WhatSection />
        <PrinciplesSection />
        <WhoSection />
        <RoadmapSection />
        <TeamSection />
      </main>
      <Footer />
    </DemoStoreProvider>
  );
}
