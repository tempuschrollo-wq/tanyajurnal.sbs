/**
 * Grounding-lite (AD-7): suntik abstrak paper Semantic Scholar ke prompt synthesis.
 * Tanpa vector DB / embedding ,  JIT search per pertanyaan user.
 */

import { db } from "@/lib/db";
import { upsertPapersFromSearchResults } from "@/lib/db/papers";
import { searches } from "@/lib/db/schema";
import {
  searchPapers,
  type SemanticScholarPaper,
} from "@/lib/services/semantic-scholar.service";

/** Maksimum paper dengan abstrak yang disuntikkan ke prompt. */
export const GROUNDING_TOP_N = 5;

/** Batas karakter per abstrak (anti-bloat & injection surface). */
const ABSTRACT_MAX_CHARS = 800;

const TITLE_MAX_CHARS = 200;
const AUTHORS_MAX_CHARS = 120;

export type GroundingMode =
  | "with_sources"
  | "no_search_results"
  | "no_abstracts";

export type GroundingContext = {
  mode: GroundingMode;
  /** Blok teks siap-suntik untuk system prompt (kosong bila tidak ada sumber). */
  sourcesBlock: string;
  sourceCount: number;
};

function sanitizeSourceField(text: string, maxLength: number): string {
  return text
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
    .replace(/<<<|>>>/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

function formatAuthors(authors: string[]): string {
  const joined = authors.length > 0 ? authors.join(", ") : "tidak diketahui";
  return sanitizeSourceField(joined, AUTHORS_MAX_CHARS);
}

function buildSourceBlock(sources: SemanticScholarPaper[]): string {
  return sources
    .map((paper, index) => {
      const abstract = sanitizeSourceField(
        paper.abstract ?? "",
        ABSTRACT_MAX_CHARS
      );
      const title = sanitizeSourceField(paper.title, TITLE_MAX_CHARS);
      const authors = formatAuthors(paper.authors);
      const year =
        paper.year != null ? String(paper.year) : "tidak diketahui";

      return [
        `<<<SOURCE index="${index + 1}" semantic_id="${sanitizeSourceField(paper.semanticId, 64)}">>>`,
        `Judul: ${title}`,
        `Penulis: ${authors}`,
        `Tahun: ${year}`,
        "Abstrak:",
        abstract || "(abstrak tidak tersedia)",
        "<<<END SOURCE>>>",
      ].join("\n");
    })
    .join("\n\n");
}

type PrepareGroundingOptions = {
  workspaceId?: string;
  conversationId?: string | null;
};

/**
 * JIT fetch paper relevan via Semantic Scholar, upsert cache, bangun blok sumber.
 */
export async function prepareGroundingForQuery(
  query: string,
  options: PrepareGroundingOptions = {}
): Promise<GroundingContext> {
  const trimmed = query.trim();

  if (!trimmed) {
    return {
      mode: "no_search_results",
      sourcesBlock: "",
      sourceCount: 0,
    };
  }

  let results: SemanticScholarPaper[];
  try {
    results = await searchPapers(trimmed, 20);
  } catch (error) {
    console.error("[prepareGroundingForQuery] search failed:", error);
    return {
      mode: "no_search_results",
      sourcesBlock: "",
      sourceCount: 0,
    };
  }

  if (results.length > 0) {
    await upsertPapersFromSearchResults(results);

    if (options.workspaceId) {
      await db.insert(searches).values({
        workspaceId: options.workspaceId,
        conversationId: options.conversationId ?? null,
        query: trimmed,
      });
    }
  }

  const withAbstract = results.filter((p) => p.abstract?.trim());
  const topSources = withAbstract.slice(0, GROUNDING_TOP_N);

  if (results.length === 0) {
    return {
      mode: "no_search_results",
      sourcesBlock: "",
      sourceCount: 0,
    };
  }

  if (topSources.length === 0) {
    return {
      mode: "no_abstracts",
      sourcesBlock: "",
      sourceCount: results.length,
    };
  }

  return {
    mode: "with_sources",
    sourcesBlock: buildSourceBlock(topSources),
    sourceCount: topSources.length,
  };
}

export function getLatestUserQuery(
  messages: Array<{ role: string; content: string }>
): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === "user") {
      return messages[i].content.trim();
    }
  }
  return "";
}
