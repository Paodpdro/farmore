import { Hero } from "@/components/hero/Hero";
import { DemoSection, DemoStoreProvider } from "@/components/demo";
import { NumbersSection } from "@/components/numbers/NumbersSection";
import { WhatSection } from "@/components/why";
import { RoadmapSection } from "@/components/phases/RoadmapSection";
import { TeamSection, ContactSection, Footer } from "@/components/more";

export default function Home() {
  return (
    <DemoStoreProvider>
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <DemoSection />
        <NumbersSection />
        <WhatSection />
        <RoadmapSection />
        <TeamSection />
        <ContactSection />
      </main>
      <Footer />
    </DemoStoreProvider>
  );
}
