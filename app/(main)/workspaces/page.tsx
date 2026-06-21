import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import {
  EmptyStatePanel,
  ErrorStatePanel,
  PrimaryButton,
  PrimarySubmitButton,
} from "@/components/ui/page-states";
import { WorkspacesPageSkeleton } from "@/components/ui/skeletons";
import { getWorkspaces } from "@/lib/actions/workspace.actions";
import { formatDateTime, formatRelativeTime } from "@/lib/date";

async function WorkspacesContent() {
  const result = await getWorkspaces();

  if (!result.success) {
    if (result.error === "Unauthorized") {
      redirect("/login");
    }

    return (
      <>
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Workspace Saya</h1>
        </div>
        <ErrorStatePanel
          title="Gagal memuat workspace"
          description="Koneksi atau server sedang bermasalah. Periksa jaringan Anda lalu muat ulang halaman."
          retryHref="/workspaces"
        />
      </>
    );
  }

  const workspaces = result.data;
  const isEmpty = workspaces.length === 0;

  return (
    <>
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Workspace Saya</h1>
          {!isEmpty && (
            <p className="mt-1 text-sm text-gray-500">
              {workspaces.length} workspace aktif
            </p>
          )}
        </div>
        {!isEmpty && (
          <PrimaryButton href="/workspaces/new">Buat Workspace Baru</PrimaryButton>
        )}
      </div>

      {isEmpty ? (
        <EmptyStatePanel
          title="Belum ada workspace"
          description="Workspace adalah ruang riset Anda — tempat menyimpan percakapan, paper, dan riwayat pencarian. Buat yang pertama untuk mulai."
        >
          <PrimaryButton href="/workspaces/new">Buat Workspace Pertama</PrimaryButton>
        </EmptyStatePanel>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {workspaces.map((workspace) => (
            <Link
              key={workspace.id}
              href={`/workspaces/${workspace.id}`}
              className="group block p-6 bg-white rounded-lg shadow-sm border border-gray-200 hover:border-blue-200 hover:shadow-md transition-all flex flex-col h-full"
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                <h3 className="text-xl font-semibold text-gray-900 group-hover:text-blue-700 transition-colors line-clamp-2">
                  {workspace.title}
                </h3>
                <span
                  className="shrink-0 text-gray-300 group-hover:text-blue-400 transition-colors pt-1"
                  aria-hidden
                >
                  →
                </span>
              </div>

              <p className="text-sm text-gray-500 mb-3">
                Diperbarui{" "}
                <time
                  dateTime={new Date(workspace.updatedAt).toISOString()}
                  title={formatDateTime(workspace.updatedAt)}
                >
                  {formatRelativeTime(workspace.updatedAt)}
                </time>
              </p>

              {workspace.description ? (
                <p className="text-gray-600 line-clamp-2 flex-1 text-sm leading-relaxed">
                  {workspace.description}
                </p>
              ) : (
                <p className="text-sm text-gray-400 italic flex-1">
                  Tanpa deskripsi
                </p>
              )}
            </Link>
          ))}
        </div>
      )}

      {/* TODO: Search workspace by title */}
      {/* TODO: Sort workspace (title, createdAt, updatedAt) */}
    </>
  );
}

export default function WorkspacesPage() {
  return (
    <div className="space-y-6">
      <Suspense fallback={<WorkspacesPageSkeleton />}>
        <WorkspacesContent />
      </Suspense>
    </div>
  );
}
