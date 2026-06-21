"use client";

import Link from "next/link";
import { LandingContainer } from "./landing-container";
import { BrandMark } from "./brand-mark";
import { ThemeToggle } from "@/components/theme/theme-toggle";

export function LandingHeader() {
  return (
    <header className="relative z-20 bg-[var(--lj-bg)]/80 backdrop-blur-md">
      <LandingContainer className="flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="group flex items-center gap-2.5 text-[var(--lj-text)] transition-opacity hover:opacity-90"
        >
          <BrandMark />
          <span className="text-lg font-semibold tracking-tight">TanyaJurnal</span>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-4">
          <ThemeToggle />
          <Link
            href="/login"
            className="rounded-lg border border-[var(--lj-border)] bg-[var(--lj-surface)] px-4 py-2 text-sm font-medium text-[var(--lj-text)] transition-colors hover:border-[var(--lj-border-strong)]"
          >
            Masuk
          </Link>
        </nav>
      </LandingContainer>
    </header>
  );
}
