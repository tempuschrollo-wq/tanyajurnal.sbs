/**
 * Penanganan error terpusat untuk Server Actions.
 *
 * Tujuan: jangan pernah membocorkan pesan exception mentah (error DB, error
 * jaringan, stack trace) ke user. Hanya pesan yang sudah kita kontrol yang
 * boleh sampai ke UI.
 */

/**
 * Sentinel error untuk KONTROL ALUR (token internal, bukan teks display).
 *
 * - UNAUTHORIZED → halaman redirect ke /login.
 * - NOT_FOUND → not-found/not-owned semantics (AD-1): JANGAN bocorkan apakah
 *   resource itu ada tapi milik orang lain. Dilempar oleh guard turunan.
 * - QUOTA_EXCEEDED → batas kuota harian tercapai (AD-2).
 * - WORKSPACE_NOT_FOUND / CONVERSATION_NOT_FOUND → legacy, masih dipakai
 *   requireOwnedWorkspace dan beberapa page yang bercabang ke notFound().
 */
export const ActionError = {
  UNAUTHORIZED: "Unauthorized",
  NOT_FOUND: "NotFound",
  QUOTA_EXCEEDED: "QuotaExceeded",
  PROVIDER_BUSY: "ProviderBusy",
  WORKSPACE_NOT_FOUND: "Workspace not found",
  CONVERSATION_NOT_FOUND: "Conversation not found",
} as const;

/**
 * Sentinel yang boleh DITERUSKAN apa adanya sebagai `result.error`, karena
 * halaman bercabang berdasarkan nilainya (redirect/notFound). Sisanya (mis.
 * NOT_FOUND, QUOTA_EXCEEDED) TIDAK diteruskan mentah ,  diubah jadi pesan
 * fallback ramah supaya tidak ada token teknis yang bocor ke UI tulisan.
 */
const CONTROL_FLOW_SENTINELS: ReadonlySet<string> = new Set([
  ActionError.UNAUTHORIZED,
  ActionError.WORKSPACE_NOT_FOUND,
  ActionError.CONVERSATION_NOT_FOUND,
]);

/**
 * Mengubah exception yang tertangkap menjadi pesan error yang aman ditampilkan.
 *
 * - Sentinel kontrol-alur (Unauthorized, *not found legacy) diteruskan apa
 *   adanya agar halaman tetap bisa bercabang (redirect / notFound).
 * - Error lain (tak terduga) → `fallback` ramah user. Pesan mentah TIDAK PERNAH
 *   diteruskan ke client. Pemanggil tetap mencatat detail via console.error.
 */
export function toSafeErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && CONTROL_FLOW_SENTINELS.has(error.message)) {
    return error.message;
  }
  return fallback;
}

// ---------------------------------------------------------------------------
// Pesan ramah Bahasa Indonesia (DITAMPILKAN ke user)
// ---------------------------------------------------------------------------

export const QUOTA_EXCEEDED_MESSAGE =
  "Anda telah mencapai batas pertanyaan AI harian. Kuota akan diperbarui otomatis tengah malam (WIB).";

export const NOT_FOUND_MESSAGE = "Data yang Anda cari tidak ditemukan.";

/**
 * Provider LLM gratis menolak (429 / kuota app habis untuk SEMUA user).
 * Bukan kesalahan user; pesan mengarah ke coba-lagi atau upgrade.
 */
export const PROVIDER_BUSY_MESSAGE =
  "Kuota gratis hari ini sedang penuh. Coba lagi beberapa saat lagi, atau upgrade untuk akses prioritas.";

export const SESSION_EXPIRED_MESSAGE =
  "Sesi Anda telah berakhir. Silakan masuk kembali.";

const USER_FACING_MESSAGES: Record<string, string> = {
  [ActionError.UNAUTHORIZED]: SESSION_EXPIRED_MESSAGE,
  [ActionError.NOT_FOUND]: NOT_FOUND_MESSAGE,
  [ActionError.WORKSPACE_NOT_FOUND]: NOT_FOUND_MESSAGE,
  [ActionError.CONVERSATION_NOT_FOUND]: NOT_FOUND_MESSAGE,
  [ActionError.QUOTA_EXCEEDED]: QUOTA_EXCEEDED_MESSAGE,
  [ActionError.PROVIDER_BUSY]: PROVIDER_BUSY_MESSAGE,
};

/**
 * Untuk lapisan yang MENAMPILKAN error ke user. Sentinel kontrol-alur diubah
 * jadi kalimat Bahasa Indonesia; string yang sudah ramah diteruskan apa adanya.
 */
export function toUserMessage(
  errorMessage: string,
  fallback = "Terjadi kesalahan. Silakan coba lagi."
): string {
  return USER_FACING_MESSAGES[errorMessage] ?? errorMessage ?? fallback;
}
