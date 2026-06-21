"use server";

import { and, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import {
  requireOwnedSavedPaper,
  requireOwnedWorkspace,
} from "@/lib/auth/guards";
import { db } from "@/lib/db";
import {
  upsertPaperBySemanticId,
  upsertPapersFromSearchResults,
} from "@/lib/db/papers";
import { papers, savedPapers, searches } from "@/lib/db/schema";
import {
  searchPapers as searchSemanticScholar,
  type SemanticScholarPaper,
} from "@/lib/services/semantic-scholar.service";
import { ActionError, toSafeErrorMessage } from "@/lib/errors";

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

export type PaperSearchResult = SemanticScholarPaper;

export type SavedPaperItem = {
  savedPaperId: string;
  savedAt: Date;
  title: string;
  authors: string[];
  year: number | null;
  venue: string | null;
  citationCount: number | null;
};

export async function searchWorkspacePapers(
  workspaceId: string,
  query: string
): Promise<ActionResult<PaperSearchResult[]>> {
  try {
    await requireOwnedWorkspace(workspaceId);

    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
      return { success: false, error: "Query pencarian tidak boleh kosong" };
    }

    const results = await searchSemanticScholar(trimmedQuery);

    await upsertPapersFromSearchResults(results);

    await db.insert(searches).values({
      workspaceId,
      query: trimmedQuery,
    });

    return { success: true, data: results };
  } catch (error) {
    console.error("[searchWorkspacePapers]", error);
    return {
      success: false,
      error: toSafeErrorMessage(
        error,
        "Gagal mencari paper. Silakan coba lagi."
      ),
    };
  }
}

export async function savePaperToWorkspace(
  workspaceId: string,
  paper: PaperSearchResult
): Promise<ActionResult<{ paperId: string; alreadySaved: boolean }>> {
  try {
    await requireOwnedWorkspace(workspaceId);

    const dbPaper = await upsertPaperBySemanticId(paper);

    const [existingSaved] = await db
      .select({ id: savedPapers.id })
      .from(savedPapers)
      .where(
        and(
          eq(savedPapers.workspaceId, workspaceId),
          eq(savedPapers.paperId, dbPaper.id)
        )
      )
      .limit(1);

    if (existingSaved) {
      return {
        success: true,
        data: { paperId: dbPaper.id, alreadySaved: true },
      };
    }

    await db.insert(savedPapers).values({
      workspaceId,
      paperId: dbPaper.id,
    });

    revalidatePath(`/workspaces/${workspaceId}/saved-papers`);

    return {
      success: true,
      data: { paperId: dbPaper.id, alreadySaved: false },
    };
  } catch (error) {
    console.error("[savePaperToWorkspace]", error);
    return {
      success: false,
      error: toSafeErrorMessage(
        error,
        "Gagal menyimpan paper. Silakan coba lagi."
      ),
    };
  }
}

export async function getSavedSemanticIds(
  workspaceId: string
): Promise<ActionResult<string[]>> {
  try {
    await requireOwnedWorkspace(workspaceId);

    const rows = await db
      .select({ semanticId: papers.semanticId })
      .from(savedPapers)
      .innerJoin(papers, eq(savedPapers.paperId, papers.id))
      .where(eq(savedPapers.workspaceId, workspaceId));

    return {
      success: true,
      data: rows.map((row) => row.semanticId),
    };
  } catch (error) {
    console.error("[getSavedSemanticIds]", error);
    return {
      success: false,
      error: toSafeErrorMessage(error, "Gagal memuat saved papers."),
    };
  }
}

export async function getSavedPapers(
  workspaceId: string
): Promise<ActionResult<SavedPaperItem[]>> {
  try {
    await requireOwnedWorkspace(workspaceId);

    const rows = await db
      .select({
        savedPaperId: savedPapers.id,
        savedAt: savedPapers.createdAt,
        title: papers.title,
        authors: papers.authors,
        year: papers.year,
        venue: papers.venue,
        citationCount: papers.citationCount,
      })
      .from(savedPapers)
      .innerJoin(papers, eq(savedPapers.paperId, papers.id))
      .where(eq(savedPapers.workspaceId, workspaceId))
      .orderBy(desc(savedPapers.createdAt));

    return { success: true, data: rows };
  } catch (error) {
    console.error("[getSavedPapers]", error);
    return {
      success: false,
      error: toSafeErrorMessage(error, "Gagal memuat saved papers."),
    };
  }
}

export async function removeSavedPaper(
  workspaceId: string,
  savedPaperId: string
): Promise<ActionResult<void>> {
  try {
    // Ownership lewat join-up (SavedPaper→Workspace→userId); workspaceId client
    // tidak dipakai untuk verifikasi, hanya untuk revalidate path.
    const { savedPaper } = await requireOwnedSavedPaper(savedPaperId);

    await db.delete(savedPapers).where(eq(savedPapers.id, savedPaper.id));

    revalidatePath(`/workspaces/${workspaceId}/saved-papers`);
    revalidatePath(`/workspaces/${workspaceId}/search`);

    return { success: true, data: undefined };
  } catch (error) {
    console.error("[removeSavedPaper]", error);
    return {
      success: false,
      error: toSafeErrorMessage(
        error,
        "Gagal menghapus paper. Silakan coba lagi."
      ),
    };
  }
}

export async function removeSavedPaperAction(
  workspaceId: string,
  savedPaperId: string
): Promise<void> {
  const result = await removeSavedPaper(workspaceId, savedPaperId);
  if (!result.success) {
    throw new Error(result.error);
  }
}
