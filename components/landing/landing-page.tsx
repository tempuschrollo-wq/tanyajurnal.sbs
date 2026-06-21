import { LandingBackground } from "@/components/landing/landing-background";
import { LandingDonate } from "@/components/landing/landing-donate";
import { LandingFeatures } from "@/components/landing/landing-features";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingHeader } from "@/components/landing/landing-header";
import { LandingHero } from "@/components/landing/landing-hero";
import { LandingSources } from "@/components/landing/landing-sources";

function SectionDivider() {
  return (
    <div className="mx-auto w-full max-w-[1280px] px-6" aria-hidden>
      <div className="lj-hairline" />
    </div>
  );
}

export function LandingPage() {
  return (
    <div className="lj-page min-h-screen bg-[var(--lj-bg)] text-[var(--lj-text)] transition-colors duration-300">
      <LandingBackground />
      <LandingHeader />
      <main>
        <LandingHero />
        <LandingSources />
        <SectionDivider />
        <LandingFeatures />
        <SectionDivider />
        <LandingDonate />
      </main>
      <LandingFooter />
    </div>
  );
}
