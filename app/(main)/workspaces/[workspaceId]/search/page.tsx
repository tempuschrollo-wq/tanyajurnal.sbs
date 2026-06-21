import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ListCardSkeleton } from "@/components/ui/skeletons";
import { getSavedSemanticIds } from "@/lib/actions/search.actions";
import { SearchPanel } from "./search-panel";

interface SearchPageProps {
  params: Promise<{
    workspaceId: string;
  }>;
}

async function SearchPanelLoader({
  workspaceId,
}: {
  workspaceId: string;
}) {
  const savedResult = await getSavedSemanticIds(workspaceId);

  if (!savedResult.success) {
    if (savedResult.error === "Unauthorized") {
      redirect("/login");
    }
    if (savedResult.error === "Workspace not found") {
      notFound();
    }
  }

  const initialSavedIds = savedResult.success ? savedResult.data : [];

  return (
    <SearchPanel workspaceId={workspaceId} initialSavedIds={initialSavedIds} />
  );
}

export default async function SearchPage({ params }: SearchPageProps) {
  const { workspaceId } = await params;

  return (
    <div className="h-full flex flex-col">
      <div className="p-6 border-b border-gray-200 shrink-0">
        <h1 className="text-2xl font-bold text-gray-900">Cari Paper</h1>
        <p className="mt-1 text-sm text-gray-600">
          Cari paper akademik dan simpan ke workspace Anda
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <Suspense
          fallback={
            <div className="space-y-6">
              <div className="flex gap-2 animate-pulse">
                <div className="h-11 flex-1 bg-gray-200 rounded-lg" />
                <div className="h-11 w-20 bg-gray-200 rounded-lg shrink-0" />
              </div>
              <ListCardSkeleton count={2} />
            </div>
          }
        >
          <SearchPanelLoader workspaceId={workspaceId} />
        </Suspense>
      </div>
    </div>
  );
}
