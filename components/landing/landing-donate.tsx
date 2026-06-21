"use client";

import Link from "next/link";
import { useState } from "react";
import { LandingContainer } from "./landing-container";
import { ScrollReveal } from "./scroll-reveal";

// TODO(owner): ganti dengan alamat wallet asli sebelum rilis.
const WALLETS = [
  {
    chain: "Solana",
    symbol: "SOL",
    address: "So1anaWa11etGant1DenganA1amatAs1iAndaXXXXXXXXXX",
  },
  {
    chain: "Ethereum",
    symbol: "ETH",
    address: "0xEthGantiDenganAlamatAsliAnda000000000000",
  },
  {
    chain: "Base",
    symbol: "BASE",
    address: "0xBaseGantiDenganAlamatAsliAnda00000000000",
  },
] as const;

export function LandingDonate() {
  const [copied, setCopied] = useState<string | null>(null);

  async function copyAddress(chain: string, address: string) {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(chain);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      setCopied(null);
    }
  }

  return (
    <section id="harga" className="lj-section">
      <LandingContainer>
        <ScrollReveal>
          <div className="lj-surface-raised rounded-2xl border border-[var(--lj-border)] p-6 sm:p-8 lg:p-10">
            <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
              {/* Kiri: ajakan + platform lokal + link harga */}
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-[var(--lj-accent)]">
                  Donation Space
                </p>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-[var(--lj-text)] sm:text-3xl">
                  Bantu TanyaJurnal tetap independen
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[var(--lj-muted)] sm:text-base">
                  Produk ini dibuat untuk mahasiswa dan peneliti Indonesia.
                  Donasi Anda menutup biaya server dan API yang menjaga jawaban
                  tetap ber-sumber. Sekecil apa pun, sangat berarti.
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href="https://saweria.co/tanyajurnal"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lj-cta inline-flex items-center rounded-xl px-5 py-3 text-sm font-semibold transition-transform hover:scale-[1.02] active:scale-[0.98]"
                  >
                    Saweria
                  </a>
                  <a
                    href="https://trakteer.id/tanyajurnal"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center rounded-xl border border-[var(--lj-border-strong)] bg-[var(--lj-surface2)] px-5 py-3 text-sm font-semibold text-[var(--lj-text)] transition-colors hover:border-[var(--lj-accent)]/40"
                  >
                    Trakteer
                  </a>
                </div>

                <p className="mt-5 text-sm text-[var(--lj-muted)]">
                  Butuh lebih dari kuota gratis?{" "}
                  <Link
                    href="/pricing"
                    className="font-medium text-[var(--lj-accent)] underline-offset-4 hover:underline"
                  >
                    Lihat harga →
                  </Link>
                </p>
              </div>

              {/* Kanan: 3 wallet crypto (mengisi ruang yang dulu melompong) */}
              <div className="space-y-3">
                <p className="font-mono text-xs uppercase tracking-wider text-[var(--lj-dim)]">
                  Donasi kripto
                </p>
                {WALLETS.map((wallet) => (
                  <div
                    key={wallet.chain}
                    className="rounded-xl border border-[var(--lj-border)] bg-[var(--lj-surface2)] p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-sm font-medium text-[var(--lj-text)]">
                        {wallet.chain}
                        <span className="ml-2 text-[var(--lj-dim)]">
                          {wallet.symbol}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => copyAddress(wallet.chain, wallet.address)}
                        className="shrink-0 rounded-lg border border-[var(--lj-border)] px-3 py-1.5 font-mono text-xs text-[var(--lj-muted)] transition-colors hover:border-[var(--lj-accent)]/50 hover:text-[var(--lj-text)]"
                      >
                        {copied === wallet.chain ? "Tersalin" : "Salin"}
                      </button>
                    </div>
                    <code className="mt-2 block break-all font-mono text-xs leading-relaxed text-[var(--lj-muted)]">
                      {wallet.address}
                    </code>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ScrollReveal>
      </LandingContainer>
    </section>
  );
}
