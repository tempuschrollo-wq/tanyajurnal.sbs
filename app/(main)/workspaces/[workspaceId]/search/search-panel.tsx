"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { EmptyStatePanel, ErrorStatePanel } from "@/components/ui/page-states";
import { ListCardSkeleton } from "@/components/ui/skeletons";
import {
  getSavedSemanticIds,
  savePaperToWorkspace,
  searchWorkspacePapers,
  type PaperSearchResult,
} from "@/lib/actions/search.actions";
import { ActionError, toUserMessage } from "@/lib/errors";

interface SearchPanelProps {
  workspaceId: string;
  initialSavedIds: string[];
}

function formatAuthors(authors: string[]): string {
  if (authors.length === 0) return "Penulis tidak diketahui";
  if (authors.length <= 3) return authors.join(", ");
  return `${authors.slice(0, 3).join(", ")} et al.`;
}

function PaperResultCard({
  paper,
  workspaceId,
  isSaved,
  onSaved,
}: {
  paper: PaperSearchResult;
  workspaceId: string;
  isSaved: boolean;
  onSaved: (semanticId: string) => void;
}) {
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const saved = isSaved;

  async function handleSave() {
    if (saved || isSaving) return;

    setError(null);
    setIsSaving(true);

    try {
      const result = await savePaperToWorkspace(workspaceId, paper);

      if (!result.success) {
        setError(
          toUserMessage(result.error, "Gagal menyimpan paper. Silakan coba lagi.")
        );
        return;
      }

      onSaved(paper.semanticId);
    } catch {
      setError("Gagal menyimpan paper.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <article className="p-4 bg-white rounded-lg border border-gray-200">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-gray-900 leading-snug">
            {paper.title}
          </h3>
          <p className="mt-1 text-sm text-gray-600">
            {formatAuthors(paper.authors)}
          </p>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500">
            {paper.year && <span>{paper.year}</span>}
            {paper.venue && <span>{paper.venue}</span>}
            {paper.citationCount != null && (
              <span>{paper.citationCount} sitasi</span>
            )}
          </div>
          {paper.abstract && (
            <p className="mt-3 text-sm text-gray-600 line-clamp-2">
              {paper.abstract}
            </p>
          )}
          {error && (
            <p className="mt-2 text-xs text-red-600" role="alert">
              {error}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saved || isSaving}
          className="shrink-0 px-3 py-1.5 text-sm font-medium rounded-lg border transition-colors disabled:cursor-not-allowed disabled:opacity-60 border-blue-600 text-blue-600 hover:bg-blue-50 disabled:border-gray-300 disabled:text-gray-500 disabled:hover:bg-transparent"
        >
          {isSaving ? "Menyimpan..." : saved ? "Tersimpan" : "Simpan"}
        </button>
      </div>
      {/* TODO: Link ke PDF / DOI / Semantic Scholar */}
    </article>
  );
}

export function SearchPanel({
  workspaceId,
  initialSavedIds,
}: SearchPanelProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [results, setResults] = useState<PaperSearchResult[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [savedIds, setSavedIds] = useState<Set<string>>(
    () => new Set(initialSavedIds)
  );

  useEffect(() => {
    setSavedIds(new Set(initialSavedIds));
  }, [initialSavedIds]);

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearchError(null);
    setIsSearching(true);
    setHasSearched(true);

    try {
      const result = await searchWorkspacePapers(workspaceId, query);

      if (!result.success) {
        if (result.error === ActionError.UNAUTHORIZED) {
          router.push("/login");
          return;
        }
        setSearchError(
          toUserMessage(result.error, "Gagal mencari paper. Silakan coba lagi.")
        );
        setResults([]);
        return;
      }

      setResults(result.data);

      const savedResult = await getSavedSemanticIds(workspaceId);
      if (savedResult.success) {
        setSavedIds(new Set(savedResult.data));
      }
    } catch {
      setSearchError("Gagal mencari paper. Silakan coba lagi.");
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  }

  function handlePaperSaved(semanticId: string) {
    setSavedIds((prev) => new Set(prev).add(semanticId));
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari paper berdasarkan judul, topik, atau kata kunci..."
          disabled={isSearching}
          className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 disabled:cursor-not-allowed disabled:bg-gray-50"
        />
        <button
          type="submit"
          disabled={isSearching || !query.trim()}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:cursor-not-allowed disabled:opacity-60 shrink-0"
        >
          {isSearching && (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          )}
          {isSearching ? "Mencari..." : "Cari"}
        </button>
      </form>

      {searchError && (
        <ErrorStatePanel
          title="Pencarian gagal"
          description={searchError}
          retryHref={`/workspaces/${workspaceId}/search`}
          retryLabel="Muat ulang halaman"
        />
      )}

      {isSearching && <ListCardSkeleton count={3} />}

      {!isSearching && hasSearched && results.length === 0 && !searchError && (
        <EmptyStatePanel
          title="Tidak ada hasil untuk kata kunci ini"
          description={`Tidak ditemukan paper yang cocok dengan "${query}". Coba istilah yang lebih umum, singkat, atau dalam Bahasa Inggris.`}
          variant="card"
        />
      )}

      {!isSearching && !hasSearched && (
        <EmptyStatePanel
          title="Cari paper akademik"
          description="Masukkan kata kunci — judul, topik, atau nama penulis — untuk mencari di Semantic Scholar. Paper yang disimpan akan muncul di Paper Tersimpan."
          variant="muted"
        />
      )}

      {!isSearching && results.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-gray-500">
              {results.length} hasil untuk &ldquo;{query}&rdquo;
            </p>
            <Link
              href={`/workspaces/${workspaceId}/saved-papers`}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              Lihat paper tersimpan →
            </Link>
          </div>
          {results.map((paper) => (
            <PaperResultCard
              key={paper.semanticId}
              paper={paper}
              workspaceId={workspaceId}
              isSaved={savedIds.has(paper.semanticId)}
              onSaved={handlePaperSaved}
            />
          ))}
        </div>
      )}

      {/* TODO: Advanced search filters (year, venue, open access) */}
      {/* TODO: Pagination / load more */}
      {/* TODO: Riwayat pencarian terakhir */}
    </div>
  );
}
