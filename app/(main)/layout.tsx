import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { UserMenu } from "@/components/layout/user-menu";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { PATHNAME_HEADER } from "@/lib/http";

/**
 * Membangun URL /login dengan callbackUrl dari path yang sedang dibuka
 * (diteruskan middleware lewat header). Dipakai saat sesi invalid/expired agar
 * user kembali ke halaman semula setelah login, bukan ke /workspaces default.
 */
async function buildLoginRedirectUrl(): Promise<string> {
  const pathname = (await headers()).get(PATHNAME_HEADER);

  // Hanya terima path relatif yang aman (cegah open-redirect / injeksi header).
  if (pathname && pathname.startsWith("/") && !pathname.startsWith("//")) {
    return `/login?callbackUrl=${encodeURIComponent(pathname)}`;
  }

  return "/login";
}

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Gerbang autentikasi untuk seluruh area privat (group route `(main)`).
  // Middleware hanya melakukan cek optimistic (keberadaan cookie); verifikasi
  // sesungguhnya dilakukan di sini agar sesi yang expired/invalid tetap
  // diarahkan ke /login, bukan lolos ke halaman.
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect(await buildLoginRedirectUrl());
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[var(--lj-bg)]">
      <header className="border-b border-gray-200 bg-white dark:border-[var(--lj-border)] dark:bg-[var(--lj-surface)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
          <Link
            href="/workspaces"
            className="text-2xl font-bold text-gray-900 dark:text-[var(--lj-text)]"
          >
            TanyaJurnal
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <UserMenu
              name={session.user?.name}
              email={session.user?.email}
              image={session.user?.image}
            />
          </div>
          {/* TODO: Notifikasi */}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
