import { LandingContainer } from "./landing-container";
import { ScrollReveal } from "./scroll-reveal";

const FEATURES = [
  {
    num: "01",
    label: "Research Memory",
    title: "Riset tidak mulai dari nol",
    body: "Workspace menyimpan percakapan, paper tersimpan, dan riwayat pencarian. Tutup tab malam ini, buka lagi minggu depan, konteksnya masih utuh.",
    note: "10 pertanyaan AI gratis tiap hari, reset tengah malam.",
  },
  {
    num: "02",
    label: "Sumber dulu",
    title: "Jawaban yang menyebut sumbernya",
    body: "Tiap klaim ditanam pada abstrak paper. Kalau sumbernya tidak ada, sistem bilang apa adanya, bukan mengarang sitasi yang tidak bisa Anda temukan.",
    note: null,
  },
  {
    num: "03",
    label: "Bahasa Indonesia",
    title: "Ditulis untuk mahasiswa di sini",
    body: "Antarmuka dan jawaban dalam Bahasa Indonesia yang akademis tapi tidak kaku. Pas untuk skripsi, tesis, dan tugas akhir.",
    note: null,
  },
] as const;

export function LandingFeatures() {
  return (
    <section id="fitur" className="lj-section">
      <LandingContainer>
        <ScrollReveal>
          <div className="mb-10 max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--lj-accent)]">
              Fitur inti
            </p>
            <h2 className="mt-3 text-3xl font-bold leading-[1.1] tracking-[-0.02em] text-[var(--lj-text)] sm:text-4xl">
              Apa yang AI biasa tidak bisa berikan?
            </h2>
          </div>
        </ScrollReveal>

        <div className="grid gap-5 md:grid-cols-3">
          {FEATURES.map((feature, i) => (
            <ScrollReveal key={feature.num} delayMs={i * 80}>
              <article className="lj-surface-raised lj-feature-card group flex h-full flex-col rounded-2xl border border-[var(--lj-border)] p-6 sm:p-7">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm tabular-nums text-[var(--lj-accent)]">
                    {feature.num}
                  </span>
                  <span className="font-mono text-xs uppercase tracking-widest text-[var(--lj-dim)]">
                    {feature.label}
                  </span>
                </div>
                <h3 className="mt-4 text-xl font-semibold tracking-tight text-[var(--lj-text)]">
                  {feature.title}
                </h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-[var(--lj-muted)]">
                  {feature.body}
                </p>
                {feature.note && (
                  <p className="mt-5 border-t border-[var(--lj-border)] pt-4 font-mono text-xs text-[var(--lj-dim)]">
                    {feature.note}
                  </p>
                )}
              </article>
            </ScrollReveal>
          ))}
        </div>
      </LandingContainer>
    </section>
  );
}
