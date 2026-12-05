import { Hero } from "@/components/hero/Hero";
import { DemoSection } from "@/components/demo/DemoSection";
import { WhySection } from "@/components/why";
import { PhasesSection } from "@/components/phases/PhasesSection";
import {
  SensorSection,
  ImpactSection,
  PrinciplesSection,
  WhoSection,
  TeamSection,
  FaqSection,
  ContactSection,
  Footer,
} from "@/components/more";

export default function Home() {
  return (
    <>
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <DemoSection />
        <WhySection />
        <PhasesSection />
        <SensorSection />
        <ImpactSection />
        <PrinciplesSection />
        <WhoSection />
        <TeamSection />
        <FaqSection />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
