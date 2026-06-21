"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { createWorkspace } from "@/lib/actions/workspace.actions";

export default function NewWorkspacePage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsLoading(true);

    const formData = new FormData(event.currentTarget);
    const title = formData.get("title") as string;
    const description = (formData.get("description") as string) || undefined;

    try {
      const result = await createWorkspace(title, description);

      if (!result.success) {
        if (result.error === "Unauthorized") {
          router.push("/login");
          return;
        }
        setError(result.error);
        return;
      }

      router.push(`/workspaces/${result.data.id}`);
    } catch {
      setError("Gagal membuat workspace. Silakan coba lagi.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <Link
          href="/workspaces"
          className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
        >
          ← Kembali ke Workspaces
        </Link>
        <h1 className="mt-2 text-3xl font-bold text-gray-900">
          Buat Workspace Baru
        </h1>
        <p className="mt-1 text-gray-600">
          Workspace adalah ruang riset Anda — percakapan dan paper tersimpan di
          sini.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-5"
      >
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="title"
            className="block text-sm font-medium text-gray-900 mb-1.5"
          >
            Judul <span className="text-red-500">*</span>
          </label>
          <input
            id="title"
            name="title"
            type="text"
            required
            disabled={isLoading}
            placeholder="Contoh: Skripsi Machine Learning"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-50"
          />
          {/* TODO: Validasi client-side (panjang min/max, karakter khusus) */}
        </div>

        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium text-gray-900 mb-1.5"
          >
            Deskripsi{" "}
            <span className="text-gray-400 font-normal">(opsional)</span>
          </label>
          <textarea
            id="description"
            name="description"
            rows={4}
            disabled={isLoading}
            placeholder="Deskripsi singkat tentang tujuan workspace ini..."
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-50 resize-y"
          />
          {/* TODO: Rich text editor / markdown support */}
        </div>

        <div className="flex items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            )}
            {isLoading ? "Membuat workspace..." : "Buat Workspace"}
          </button>
          <Link
            href="/workspaces"
            className="px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            Batal
          </Link>
        </div>

        {/* TODO: Template workspace (preset title + description) */}
        {/* TODO: Upload cover image / icon workspace */}
      </form>
    </div>
  );
}
