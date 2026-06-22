"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

const ERROR_MESSAGES: Record<string, string> = {
  OAuthSignin: "Gagal memulai login Google. Silakan coba lagi.",
  OAuthCallback: "Gagal menyelesaikan login Google. Silakan coba lagi.",
  OAuthAccountNotLinked:
    "Email sudah terdaftar dengan metode login lain. Gunakan provider yang sama.",
  AccessDenied: "Akses ditolak. Akun Anda mungkin tidak diizinkan.",
  Configuration: "Konfigurasi auth belum lengkap. Hubungi administrator.",
  Default: "Login gagal. Silakan coba lagi.",
};

function GoogleIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function LoginForm() {
  const searchParams = useSearchParams();
  const errorCode = searchParams.get("error");
  const callbackUrl = searchParams.get("callbackUrl") ?? "/workspaces";
  const [isLoading, setIsLoading] = useState(false);

  const errorMessage = errorCode
    ? (ERROR_MESSAGES[errorCode] ?? ERROR_MESSAGES.Default)
    : null;

  async function handleGoogleLogin() {
    setIsLoading(true);
    try {
      await signIn("google", { callbackUrl });
    } catch {
      setIsLoading(false);
    }
  }

  return (
    <div className="w-full max-w-sm">
      <div className="mb-6 text-center">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
        >
          <span aria-hidden>←</span>
          Kembali ke beranda
        </Link>
      </div>

      <div className="text-center mb-8">
        <Link href="/" className="inline-block">
          <h1 className="text-2xl font-bold text-gray-900 transition-colors hover:text-blue-700">
            TanyaJurnal
          </h1>
        </Link>
        <p className="mt-2 text-sm text-gray-600">
          Asisten riset akademik berbasis AI
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-1">Masuk</h2>
        <p className="text-sm text-gray-500 mb-6">
          Login untuk mengakses workspace riset Anda
        </p>

        {errorMessage && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {errorMessage}
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={isLoading}
          className="w-full inline-flex items-center justify-center gap-3 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? (
            <>
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600" />
              Memproses login...
            </>
          ) : (
            <>
              <GoogleIcon />
              Login dengan Google
            </>
          )}
        </button>

        {/* TODO: Login dengan email / magic link */}
        {/* TODO: Remember me / persistent session option */}
        {/* TODO: Terms of service & privacy policy links */}
        {/* TODO: Redirect user yang sudah login ke /workspaces */}
      </div>
    </div>
  );
}

function LoginSkeleton() {
  return (
    <div className="w-full max-w-sm animate-pulse">
      <div className="text-center mb-8">
        <div className="h-8 bg-gray-200 rounded w-40 mx-auto mb-2" />
        <div className="h-4 bg-gray-100 rounded w-56 mx-auto" />
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <div className="h-6 bg-gray-200 rounded w-16 mb-2" />
        <div className="h-4 bg-gray-100 rounded w-full mb-6" />
        <div className="h-10 bg-gray-200 rounded-lg" />
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginSkeleton />}>
      <LoginForm />
    </Suspense>
  );
}
