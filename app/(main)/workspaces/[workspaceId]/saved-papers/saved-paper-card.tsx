"use client";

import { useState } from "react";
import { removeSavedPaperAction, type SavedPaperItem } from "@/lib/actions/search.actions";
import { formatDateTime, formatRelativeTime } from "@/lib/date";

function formatAuthors(authors: string[]): string {
  if (authors.length === 0) return "Penulis tidak diketahui";
  if (authors.length <= 3) return authors.join(", ");
  return `${authors.slice(0, 3).join(", ")} et al.`;
}

function truncateTitle(title: string, max = 60): string {
  if (title.length <= max) return title;
  return `${title.slice(0, max - 3)}...`;
}

export function SavedPaperCard({
  paper,
  workspaceId,
}: {
  paper: SavedPaperItem;
  workspaceId: string;
}) {
  const [isDeleting, setIsDeleting] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    const confirmed = window.confirm(
      `Hapus paper "${truncateTitle(paper.title)}" dari workspace ini?\n\nPaper hanya dihapus dari daftar tersimpan, tidak dihapus dari database global.`
    );

    if (!confirmed) {
      event.preventDefault();
      return;
    }

    setIsDeleting(true);
    // TODO: Ganti dengan dialog kustom (modal) untuk UX yang lebih baik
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
            <span>
              Disimpan{" "}
              <time
                dateTime={new Date(paper.savedAt).toISOString()}
                title={formatDateTime(paper.savedAt)}
              >
                {formatRelativeTime(paper.savedAt)}
              </time>
            </span>
          </div>
          {/* TODO: Notes per paper (V1) */}
          {/* TODO: Link PDF / DOI / Semantic Scholar */}
        </div>

        <form
          action={removeSavedPaperAction.bind(
            null,
            workspaceId,
            paper.savedPaperId
          )}
          onSubmit={handleSubmit}
        >
          <button
            type="submit"
            disabled={isDeleting}
            className="shrink-0 px-3 py-1.5 text-sm font-medium rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition-colors disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDeleting ? "Menghapus..." : "Hapus"}
          </button>
        </form>
      </div>
    </article>
  );
}
