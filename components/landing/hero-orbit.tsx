"use client";

import { useCallback, useEffect, useRef, type CSSProperties } from "react";

type Glyph = {
  id: string;
  char: string;
  /** Bila ada → hover menukar Latin ke Yunani; bila tidak → simbol statis. */
  greek?: string;
  x: number;
  y: number;
  size: number;
  rotate: number;
};

const LATIN_PAIRS: Array<[string, string]> = [
  ["A", "Δ"],
  ["B", "Β"],
  ["C", "Χ"],
  ["D", "Δ"],
  ["E", "Ε"],
  ["F", "Φ"],
  ["G", "Γ"],
  ["H", "Η"],
  ["I", "Ι"],
  ["K", "Κ"],
  ["L", "Λ"],
  ["M", "Μ"],
  ["N", "Ν"],
  ["O", "Θ"],
  ["P", "Ψ"],
  ["R", "Ρ"],
  ["S", "Σ"],
  ["T", "Τ"],
  ["U", "Υ"],
  ["W", "Ω"],
];

const SYMBOLS = [
  "π",
  "∞",
  "Σ",
  "∫",
  "α",
  "λ",
  "θ",
  "µ",
  "φ",
  "√",
  "≈",
  "42",
  "137",
  "95%",
  "2026",
  "∂",
];

// Zona aman: jangan letakkan glyph di belakang kartu kutipan (lihat ORBIT_QUOTES).
const CARD_ZONES = [
  { x0: 0, y0: 0, x1: 36, y1: 20 },
  { x0: 64, y0: 20, x1: 100, y1: 40 },
  { x0: 0, y0: 68, x1: 38, y1: 88 },
  { x0: 62, y0: 82, x1: 100, y1: 100 },
];

function inCardZone(x: number, y: number): boolean {
  return CARD_ZONES.some(
    (z) => x >= z.x0 && x <= z.x1 && y >= z.y0 && y <= z.y1
  );
}

/**
 * Sebaran glyph TERKURASI: grid longgar + jitter kecil deterministik (bukan
 * acak murni), dengan zona aman di sekitar inti & kartu. Deterministik → sama
 * di server & client (tidak ada hydration mismatch) dan selalu seimbang.
 */
function buildGlyphField(): Glyph[] {
  const cols = 9;
  const rows = 8;
  let seed = 1337;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };

  const out: Glyph[] = [];
  let li = 0;
  let si = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = ((c + 0.5) / cols) * 100 + (rand() - 0.5) * 7;
      const y = ((r + 0.5) / rows) * 100 + (rand() - 0.5) * 7;
      const dist = Math.hypot(x - 50, y - 50);

      // Zona aman inti + jaga tetap di dalam lingkaran (radius ~50).
      if (dist < 16 || dist > 48) continue;
      if (inCardZone(x, y)) continue;

      const size = 11 + Math.round(rand() * 6);
      const rotate = Math.round((rand() - 0.5) * 22);

      if (rand() < 0.66) {
        const [latin, greek] = LATIN_PAIRS[li % LATIN_PAIRS.length];
        li++;
        out.push({ id: `g${r}-${c}`, char: latin, greek, x, y, size, rotate });
      } else {
        const char = SYMBOLS[si % SYMBOLS.length];
        si++;
        out.push({ id: `g${r}-${c}`, char, x, y, size, rotate });
      }
    }
  }

  return out.slice(0, 46);
}

const GLYPHS = buildGlyphField();

const ORBIT_QUOTES = [
  {
    text: "Cogito, ergo sum.",
    author: "Descartes",
    pos: "left-0 top-[2%]",
    floatDelay: "0s",
    floatClass: "lj-orbit-float",
  },
  {
    text: "γνῶθι σεαυτόν",
    author: "Socrates",
    pos: "right-0 top-[22%]",
    floatDelay: "-2s",
    floatClass: "lj-orbit-float-b",
  },
  {
    text: "…life would be a mistake.",
    author: "Nietzsche",
    pos: "left-[3%] bottom-[16%]",
    floatDelay: "-4s",
    floatClass: "lj-orbit-float-b",
  },
  {
    text: "Hell is other people.",
    author: "Sartre",
    pos: "right-[2%] bottom-[4%]",
    floatDelay: "-1s",
    floatClass: "lj-orbit-float",
  },
] as const;

/**
 * Satu glyph di field. Hover → menyala emas + sedikit membesar; bila punya
 * pasangan Yunani, teks ditukar ke Yunani lalu balik ke Latin setelah ~400ms.
 * Mutasi via ref (tanpa re-render). Dekoratif → tidak fokusabel keyboard.
 */
function FieldGlyph({ char, greek, x, y, size, rotate }: Glyph) {
  const ref = useRef<HTMLSpanElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleEnter = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    const el = ref.current;
    if (!el) return;
    if (greek) el.textContent = greek;
    el.classList.add("lj-glyph-active");
  }, [greek]);

  const handleLeave = useCallback(() => {
    timeoutRef.current = setTimeout(() => {
      const el = ref.current;
      if (!el) return;
      if (greek) el.textContent = char;
      el.classList.remove("lj-glyph-active");
    }, 400);
  }, [greek, char]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <span
      ref={ref}
      role="presentation"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      className="lj-glyph absolute cursor-default select-none font-serif transition-all duration-300"
      style={
        {
          left: `${x}%`,
          top: `${y}%`,
          fontSize: size,
          "--r": `${rotate}deg`,
        } as CSSProperties
      }
    >
      {char}
    </span>
  );
}

function QuoteCard({
  text,
  author,
  floatDelay,
  floatClass,
}: {
  text: string;
  author: string;
  floatDelay: string;
  floatClass: string;
}) {
  return (
    <div
      className={`${floatClass} lj-surface-raised w-[140px] rounded-xl border border-[var(--lj-border)] px-3 py-2.5 sm:w-[150px]`}
      style={{ animationDelay: floatDelay }}
    >
      <p className="font-serif text-[11px] italic leading-snug text-[var(--lj-text)]">
        {text}
      </p>
      <p className="mt-1.5 font-mono text-[10px] text-[var(--lj-accent)]">
        <span className="text-[var(--lj-accent-light)]">[</span>
        <span>◆</span>
        <span className="text-[var(--lj-accent-light)]">]</span> {author}
      </p>
    </div>
  );
}

export function HeroOrbit({ className = "" }: { className?: string }) {
  return (
    <div
      className={`lj-orbit-root relative mx-auto aspect-square w-full max-w-[440px] ${className}`}
      aria-hidden
    >
      {/* Field huruf (tanpa lingkaran, tanpa dot grid). */}
      <div className="absolute inset-0">
        {GLYPHS.map((g) => (
          <FieldGlyph key={g.id} {...g} />
        ))}
      </div>

      {/* Cahaya emas lembut di belakang logo (radial, bukan garis lingkaran). */}
      <div className="lj-orbit-glow absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full" />

      {ORBIT_QUOTES.map((quote) => (
        <div key={quote.author} className={`absolute z-10 ${quote.pos}`}>
          <QuoteCard {...quote} />
        </div>
      ))}

      {/* Inti: logo TanyaJurnal menggantikan dot/◆. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- aset lokal statis */}
      <img
        src="/tanyajurnal.png"
        alt=""
        aria-hidden
        className="absolute left-1/2 top-1/2 z-10 h-24 w-24 -translate-x-1/2 -translate-y-1/2 select-none drop-shadow-[0_0_24px_var(--lj-accent-glow)] sm:h-28 sm:w-28"
      />
    </div>
  );
}
