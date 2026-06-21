/**
 * Helper format tanggal/waktu terpusat (Bahasa Indonesia).
 *
 * - `formatRelativeTime` ,  waktu relatif ("5 menit lalu") untuk list & card.
 *   Bersifat timezone-independent, jadi aman dipanggil di server component.
 * - `formatDateTime` / `formatDate` ,  timestamp absolut. Default memakai zona
 *   waktu WIB (Asia/Jakarta) agar tidak menampilkan UTC server. Untuk mengikuti
 *   zona waktu viewer, gunakan komponen <LocalTime> (client) yang mengoper
 *   `timeZone` dari browser.
 */

/** Zona waktu default tampilan ,  produk berfokus ke audiens Indonesia. */
export const DEFAULT_TIME_ZONE = "Asia/Jakarta";

type FormatOptions = {
  /** Override zona waktu. Default: WIB (Asia/Jakarta). */
  timeZone?: string;
};

function toDate(input: Date | string): Date {
  return input instanceof Date ? input : new Date(input);
}

/**
 * Waktu relatif singkat dalam Bahasa Indonesia, mis. "Baru saja",
 * "5 menit lalu", "2 jam lalu", "3 hari lalu", "2 minggu lalu", "1 tahun lalu".
 */
export function formatRelativeTime(input: Date | string): string {
  const date = toDate(input);
  const diffMs = Date.now() - date.getTime();

  // Tanggal di masa depan / clock skew → anggap baru saja.
  if (diffMs < 0) return "Baru saja";

  const minutes = Math.floor(diffMs / 60_000);
  const hours = Math.floor(diffMs / 3_600_000);
  const days = Math.floor(diffMs / 86_400_000);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);

  if (minutes < 1) return "Baru saja";
  if (minutes < 60) return `${minutes} menit lalu`;
  if (hours < 24) return `${hours} jam lalu`;
  if (days < 7) return `${days} hari lalu`;
  if (weeks < 5) return `${weeks} minggu lalu`;
  if (months < 12) return `${months} bulan lalu`;
  return `${years} tahun lalu`;
}

/** Tanggal + waktu absolut, mis. "20 Jun 2026, 14.30". Default WIB. */
export function formatDateTime(
  input: Date | string,
  options: FormatOptions = {}
): string {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: options.timeZone ?? DEFAULT_TIME_ZONE,
  }).format(toDate(input));
}

/** Tanggal absolut saja, mis. "20 Jun 2026". Default WIB. */
export function formatDate(
  input: Date | string,
  options: FormatOptions = {}
): string {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeZone: options.timeZone ?? DEFAULT_TIME_ZONE,
  }).format(toDate(input));
}
