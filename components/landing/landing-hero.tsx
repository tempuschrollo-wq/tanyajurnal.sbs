"use client";

import { useEffect, useRef, useState } from "react";
import { LandingContainer } from "./landing-container";
import { HeroOrbit } from "./hero-orbit";

const EXAMPLE_PROMPTS = [
  "Apa perbedaan metode kualitatif dan kuantitatif?",
  "Ringkas paper tentang machine learning di kesehatan",
  "Saran referensi untuk skripsi manajemen SDM",
];

const TARGET_COUNT = 12847;

function useAnimatedCounter(target: number, durationMs = 2200) {
  const [value, setValue] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    const prefersReduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setValue(target);
      return;
    }

    if (started.current) return;
    started.current = true;

    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const progress = Math.min((now - start) / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.floor(target * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, durationMs]);

  return value;
}

export function LandingHero() {
  const [query, setQuery] = useState("");
  const counter = useAnimatedCounter(TARGET_COUNT);

  function goToLogin(prefill?: string) {
    const url = prefill
      ? `/login?callbackUrl=${encodeURIComponent("/workspaces")}`
      : "/login";
    window.location.href = url;
    void prefill;
  }

  return (
    <section className="pt-12 pb-16 sm:pt-14 lg:pt-20 lg:pb-28">
      <LandingContainer>
        <div className="grid items-center gap-10 lg:grid-cols-[55fr_45fr] lg:gap-14">
          <div className="text-left">
            <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[var(--lj-border)] bg-[var(--lj-surface)] px-4 py-2 font-mono text-xs text-[var(--lj-muted)]">
              <span className="lj-pulse-dot h-2 w-2 rounded-full bg-[var(--lj-accent)]" />
              <span>
                <span className="tabular-nums text-[var(--lj-text)]">
                  {counter.toLocaleString("id-ID")}
                </span>{" "}
                pertanyaan dijawab
              </span>
            </div>

            <h1 className="text-balance text-[2.5rem] font-bold leading-[1.04] tracking-[-0.03em] text-[var(--lj-text)] sm:text-[3rem] lg:text-[3.5rem]">
              Skripsi butuh jawaban yang{" "}
              <span className="lj-text-gradient font-serif font-normal italic">
                bisa Anda sitasi
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-pretty text-lg leading-relaxed text-[var(--lj-muted)] lg:text-xl">
              Setiap jawaban ditanam pada abstrak paper dari Semantic Scholar,
              bukan tebakan model. Workspace menyimpan percakapan, paper, dan
              pencarian Anda, jadi riset kemarin tidak hilang besok.
            </p>

            <form
              className="mt-8 w-full"
              onSubmit={(e) => {
                e.preventDefault();
                goToLogin(query.trim() || undefined);
              }}
            >
              <div className="group flex w-full items-center gap-3 rounded-2xl border border-[var(--lj-border-strong)] bg-[var(--lj-surface)] px-4 py-3 shadow-[0_0_0_1px_rgba(212,176,106,0.08)] transition-all focus-within:border-[var(--lj-accent)]/50 focus-within:shadow-[0_0_48px_-10px_var(--lj-accent-glow)] sm:px-5 sm:py-4 lg:min-h-[68px]">
                <span
                  className="shrink-0 font-mono text-xl text-[var(--lj-accent)]"
                  aria-hidden
                >
                  ›
                </span>
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tanya apa saja tentang paper akademik..."
                  className="min-w-0 flex-1 bg-transparent text-base text-[var(--lj-text)] placeholder:text-[var(--lj-dim)] focus:outline-none sm:text-lg lg:text-xl"
                  aria-label="Pertanyaan riset"
                />
                <span className="lj-caret hidden h-6 w-0.5 shrink-0 bg-[var(--lj-accent)] sm:inline-block" />
                <button
                  type="submit"
                  className="lj-cta shrink-0 rounded-xl px-5 py-3 text-sm font-semibold transition-transform hover:scale-[1.02] active:scale-[0.98] sm:px-6 sm:text-base"
                >
                  Mulai
                </button>
              </div>
            </form>

            <div className="mt-4 flex flex-wrap gap-2">
              {EXAMPLE_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => goToLogin(prompt)}
                  className="rounded-full border border-[var(--lj-border)] bg-[var(--lj-surface2)] px-3 py-1.5 text-left text-xs text-[var(--lj-muted)] transition-colors hover:border-[var(--lj-accent)]/40 hover:text-[var(--lj-text)] sm:text-sm"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <p className="mt-5 font-mono text-xs text-[var(--lj-dim)]">
              Gratis 10 pertanyaan AI per hari. Tanpa kartu kredit.
            </p>
          </div>

          <div className="hidden max-w-md justify-center sm:mx-auto sm:flex lg:mx-0 lg:max-w-none">
            <HeroOrbit className="w-full" />
          </div>
        </div>
      </LandingContainer>
    </section>
  );
}
