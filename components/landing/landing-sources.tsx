import { LandingContainer } from "./landing-container";

const SOURCES = [
  "Semantic Scholar",
  "GARUDA",
  "DOAJ",
  "CrossRef",
  "arXiv",
];

/**
 * Strip sumber paper legal: mengisi ruang antara hero dan fitur sekaligus
 * membangun kredibilitas (trust). Nama sumber dalam mono, dipisah titik tengah.
 */
export function LandingSources() {
  return (
    <section aria-label="Sumber tepercaya" className="pb-4 pt-2 sm:pb-6">
      <LandingContainer>
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:justify-between sm:text-left">
          <p className="shrink-0 font-mono text-xs uppercase tracking-widest text-[var(--lj-accent)]">
            Sumber tepercaya
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 sm:justify-end">
            {SOURCES.map((source, i) => (
              <div key={source} className="flex items-center gap-3">
                {i > 0 && (
                  <span className="text-[var(--lj-dim)]" aria-hidden>
                    ·
                  </span>
                )}
                <span className="font-mono text-sm text-[var(--lj-muted)]">
                  {source}
                </span>
              </div>
            ))}
          </div>
        </div>
      </LandingContainer>
    </section>
  );
}
