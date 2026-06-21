import { db } from "@/lib/db";
import { papers } from "@/lib/db/schema";
import type { SemanticScholarPaper } from "@/lib/services/semantic-scholar.service";

function normalizeAuthors(authors: string[]): string[] {
  return authors.length > 0 ? authors : ["Penulis tidak diketahui"];
}

/**
 * AD-4: upsert Paper by semanticId ,  metadata terbaru dari Semantic Scholar.
 */
export async function upsertPaperBySemanticId(
  paper: SemanticScholarPaper
): Promise<{ id: string }> {
  const authors = normalizeAuthors(paper.authors);

  const [row] = await db
    .insert(papers)
    .values({
      semanticId: paper.semanticId,
      title: paper.title,
      authors,
      abstract: paper.abstract,
      year: paper.year,
      venue: paper.venue,
      pdfUrl: paper.pdfUrl,
      doi: paper.doi,
      citationCount: paper.citationCount,
    })
    .onConflictDoUpdate({
      target: papers.semanticId,
      set: {
        title: paper.title,
        authors,
        abstract: paper.abstract,
        year: paper.year,
        venue: paper.venue,
        pdfUrl: paper.pdfUrl,
        doi: paper.doi,
        citationCount: paper.citationCount,
      },
    })
    .returning({ id: papers.id });

  if (!row) {
    throw new Error("Gagal menyimpan paper ke cache");
  }

  return row;
}

export async function upsertPapersFromSearchResults(
  results: SemanticScholarPaper[]
): Promise<void> {
  if (results.length === 0) return;

  await Promise.all(results.map((paper) => upsertPaperBySemanticId(paper)));
}
