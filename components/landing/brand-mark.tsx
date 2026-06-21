/**
 * Lockup logo TanyaJurnal (ikon dokumen + orbit emas, app/tanyajurnal.png →
 * public/tanyajurnal.png). Plain <img> agar tidak butuh konfigurasi next/image.
 */
export function BrandMark({ className = "" }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- aset lokal statis kecil
    <img
      src="/tanyajurnal.png"
      alt=""
      aria-hidden
      className={`h-7 w-7 shrink-0 select-none ${className}`}
    />
  );
}
