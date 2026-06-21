export type SemanticScholarPaper = {
  semanticId: string;
  title: string;
  authors: string[];
  abstract: string | null;
  year: number | null;
  venue: string | null;
  pdfUrl: string | null;
  doi: string | null;
  citationCount: number | null;
};

type SemanticScholarSearchResponse = {
  total?: number;
  data?: Array<{
    paperId: string;
    title?: string;
    abstract?: string;
    year?: number;
    venue?: string;
    citationCount?: number;
    authors?: Array<{ name?: string }>;
    externalIds?: { DOI?: string };
    openAccessPdf?: { url?: string };
    url?: string;
  }>;
};

const SEARCH_FIELDS = [
  "paperId",
  "title",
  "abstract",
  "year",
  "venue",
  "authors",
  "citationCount",
  "externalIds",
  "openAccessPdf",
  "url",
].join(",");

function mapPaper(raw: NonNullable<SemanticScholarSearchResponse["data"]>[number]): SemanticScholarPaper | null {
  if (!raw.paperId || !raw.title) return null;

  return {
    semanticId: raw.paperId,
    title: raw.title,
    authors: (raw.authors ?? [])
      .map((a) => a.name?.trim())
      .filter((name): name is string => Boolean(name)),
    abstract: raw.abstract ?? null,
    year: raw.year ?? null,
    venue: raw.venue ?? null,
    pdfUrl: raw.openAccessPdf?.url ?? null,
    doi: raw.externalIds?.DOI ?? null,
    citationCount: raw.citationCount ?? null,
  };
}

/**
 * Mencari paper via Semantic Scholar Graph API.
 * Docs: https://api.semanticscholar.org/api-docs/graph
 */
export async function searchPapers(
  query: string,
  limit = 20
): Promise<SemanticScholarPaper[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const params = new URLSearchParams({
    query: trimmed,
    limit: String(limit),
    fields: SEARCH_FIELDS,
  });

  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  const apiKey = process.env.SEMANTIC_SCHOLAR_API_KEY;
  if (apiKey) {
    headers["x-api-key"] = apiKey;
  }

  const response = await fetch(
    `https://api.semanticscholar.org/graph/v1/paper/search?${params}`,
    { headers, next: { revalidate: 0 } }
  );

  if (!response.ok) {
    const body = await response.text();
    console.error("[semantic-scholar] search failed:", response.status, body);
    throw new Error(`Semantic Scholar search failed (${response.status})`);
  }

  const json = (await response.json()) as SemanticScholarSearchResponse;

  return (json.data ?? [])
    .map(mapPaper)
    .filter((paper): paper is SemanticScholarPaper => paper !== null);
}
