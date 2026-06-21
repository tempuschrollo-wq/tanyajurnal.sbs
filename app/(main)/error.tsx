"use client";

import { useEffect } from "react";

/**
 * Error boundary untuk seluruh area privat `(main)`.
 *
 * Menangkap error tak terduga dari render maupun Server Action yang melempar
 * (mis. createConversationAndRedirect / removeSavedPaperAction). `redirect()`
 * dan `notFound()` TIDAK ditangkap di sini ,  Next.js meneruskannya sebagai
 * sinyal navigasi, bukan error, sehingga alur ke /login & 404 tetap berjalan.
 *
 * User hanya melihat pesan ramah + tombol coba lagi; detail teknis cukup
 * dicatat ke console (server log / monitoring), tidak ditampilkan.
 */
export default function MainError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[main/error-boundary]", error);
  }, [error]);

  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div
        role="alert"
        className="max-w-md w-full rounded-lg border border-red-200 bg-red-50 p-8 text-center"
      >
        <h2 className="text-lg font-semibold text-red-900">
          Terjadi kesalahan
        </h2>
        <p className="mt-2 text-sm text-red-800">
          Maaf, terjadi kesalahan saat memproses permintaan Anda. Silakan coba
          lagi beberapa saat lagi.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 inline-flex px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          Coba lagi
        </button>
      </div>
    </div>
  );
}
