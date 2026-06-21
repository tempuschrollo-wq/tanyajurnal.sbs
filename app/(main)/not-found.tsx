import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="max-w-md w-full text-center">
        <p className="text-5xl font-bold text-blue-600">404</p>
        <h1 className="mt-4 text-xl font-semibold text-gray-900">
          Halaman tidak ditemukan
        </h1>
        <p className="mt-2 text-gray-600">
          Maaf, halaman yang Anda cari tidak ada atau mungkin sudah dipindahkan.
        </p>
        <Link
          href="/workspaces"
          className="mt-6 inline-flex px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Kembali ke Workspace
        </Link>
      </div>
    </div>
  );
}
