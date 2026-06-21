import { LandingContainer } from "./landing-container";
import { BrandMark } from "./brand-mark";

export function LandingFooter() {
  return (
    <footer className="border-t border-[var(--lj-border)]/60 py-10">
      <LandingContainer className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="flex items-center gap-2 text-[var(--lj-muted)]">
          <BrandMark />
          <span className="font-mono text-xs">
            TanyaJurnal · Research OS untuk Anak Bangsa
          </span>
        </div>
        <p className="font-mono text-xs text-[var(--lj-dim)]">
          © {new Date().getFullYear()} TanyaJurnal · built by mowensolutions
        </p>
      </LandingContainer>
    </footer>
  );
}
