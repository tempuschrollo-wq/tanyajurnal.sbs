import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { PATHNAME_HEADER } from "@/lib/http";

/**
 * Route protection middleware (V0).
 *
 * Konteks penting: app memakai Auth.js v4 dengan `session.strategy: "database"`
 * (lihat app/api/auth/[...nextauth]/route.ts). Pada mode ini, cookie sesi
 * berisi TOKEN OPAK yang menunjuk ke baris session di DB ,  bukan JWT. Middleware
 * berjalan di Edge runtime dan TIDAK bisa membuka koneksi DB untuk memverifikasi
 * sesi. Karena itu di sini kita pakai pengecekan OPTIMISTIC: cukup cek
 * keberadaan cookie sesi untuk memblokir akses anonim.
 *
 * Verifikasi sesungguhnya (sesi valid, belum expired, milik user yang benar)
 * WAJIB tetap dilakukan di page / Server Action via getServerSession(authOptions).
 * Middleware ini hanya filter cepat, bukan otorisasi final.
 */

// Nama cookie sesi Auth.js: dev = "next-auth.session-token",
// production (HTTPS) = "__Secure-next-auth.session-token".
const SESSION_COOKIE_NAMES = [
  "next-auth.session-token",
  "__Secure-next-auth.session-token",
];

export function middleware(request: NextRequest) {
  const hasSession = SESSION_COOKIE_NAMES.some(
    (name) => request.cookies.get(name)?.value
  );

  const pathWithQuery = request.nextUrl.pathname + request.nextUrl.search;

  if (!hasSession) {
    const loginUrl = new URL("/login", request.url);
    // Simpan tujuan awal agar bisa redirect balik setelah login.
    loginUrl.searchParams.set("callbackUrl", pathWithQuery);
    return NextResponse.redirect(loginUrl);
  }

  // Cookie ada → lolos optimistic. Tapi sesi bisa saja sudah invalid/expired
  // (hanya ketahuan saat getServerSession di layout). Teruskan path aktif lewat
  // header agar layout bisa membangun callbackUrl dan user tidak kehilangan
  // konteks setelah login ulang.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(PATHNAME_HEADER, pathWithQuery);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  /**
   * Matcher hanya menargetkan route yang butuh proteksi, sehingga middleware
   * tidak berjalan di halaman publik, asset statis, maupun route Auth.js.
   * Tambahkan prefix baru di sini saat ada area privat baru.
   */
  matcher: ["/workspaces/:path*", "/profile/:path*"],
};
