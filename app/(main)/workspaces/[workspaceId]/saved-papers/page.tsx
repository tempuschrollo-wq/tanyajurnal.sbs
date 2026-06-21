import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import {
  EmptyStatePanel,
  ErrorStatePanel,
  PrimaryButton,
} from "@/components/ui/page-states";
import { SavedPapersPageSkeleton } from "@/components/ui/skeletons";
import { getSavedPapers } from "@/lib/actions/search.actions";
import { SavedPaperCard } from "./saved-paper-card";

interface SavedPapersPageProps {
  params: Promise<{
    workspaceId: string;
  }>;
}

async function SavedPapersContent({ workspaceId }: { workspaceId: string }) {
  const result = await getSavedPapers(workspaceId);

  if (!result.success) {
    if (result.error === "Unauthorized") redirect("/login");
    if (result.error === "Workspace not found") notFound();

    return (
      <>
        <div className="p-6 border-b border-gray-200 shrink-0">
          <h1 className="text-2xl font-bold text-gray-900">Paper Tersimpan</h1>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          <ErrorStatePanel
            title="Gagal memuat paper tersimpan"
            description="Tidak dapat mengambil koleksi paper Anda. Muat ulang halaman untuk mencoba lagi."
            retryHref={`/workspaces/${workspaceId}/saved-papers`}
          />
        </div>
      </>
    );
  }

  const papers = result.data;
  const isEmpty = papers.length === 0;

  return (
    <>
      <div className="p-6 border-b border-gray-200 shrink-0">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Paper Tersimpan</h1>
            <p className="mt-1 text-sm text-gray-600">
              {isEmpty
                ? "Koleksi paper untuk riset Anda"
                : `${papers.length} paper dalam koleksi ini`}
            </p>
          </div>
          {!isEmpty && (
            <PrimaryButton href={`/workspaces/${workspaceId}/search`}>
              Cari Paper Lagi
            </PrimaryButton>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {isEmpty ? (
          <EmptyStatePanel
            title="Belum ada paper tersimpan"
            description="Gunakan halaman Cari Paper untuk menemukan referensi dari Semantic Scholar, lalu simpan yang relevan ke workspace ini."
          >
            <PrimaryButton href={`/workspaces/${workspaceId}/search`}>
              Cari Paper Sekarang
            </PrimaryButton>
          </EmptyStatePanel>
        ) : (
          <div className="space-y-3">
            {papers.map((paper) => (
              <SavedPaperCard
                key={paper.savedPaperId}
                paper={paper}
                workspaceId={workspaceId}
              />
            ))}
          </div>
        )}

        {/* TODO: Export ke BibTeX / CSV */}
        {/* TODO: Sort & filter (tahun, venue, tanggal disimpan) */}
      </div>
    </>
  );
}

export default async function SavedPapersPage({ params }: SavedPapersPageProps) {
  const { workspaceId } = await params;

  return (
    <div className="h-full flex flex-col">
      <Suspense fallback={<SavedPapersPageSkeleton />}>
        <SavedPapersContent workspaceId={workspaceId} />
      </Suspense>
    </div>
  );
}
