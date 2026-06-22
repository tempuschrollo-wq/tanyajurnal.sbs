import { ActionError } from "@/lib/errors";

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
  "authors",
  "venue",
  "citationCount",
  "externalIds",
  "openAccessPdf",
  "url",
].join(",");

const S2_SEARCH_URL =
  "https://api.semanticscholar.org/graph/v1/paper/search";

// --- Retry/backoff (S2 mewajibkan penanganan 429/503) -----------------------
const MAX_ATTEMPTS = 3;
const BASE_DELAY_MS = 500;

// --- Cache in-memory TTL pendek (kurangi call untuk query identik) ----------
const SEARCH_CACHE_TTL_MS = 5 * 60 * 1000;
const SEARCH_CACHE_MAX_ENTRIES = 200;
const searchCache = new Map<
  string,
  { expires: number; data: SemanticScholarPaper[] }
>();

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function backoffDelay(attempt: number): number {
  // exponential + jitter kecil: 500ms, 1000ms, 2000ms (+ 0-200ms)
  return BASE_DELAY_MS * 2 ** attempt + Math.floor(Math.random() * 200);
}

function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = { Accept: "application/json" };
  const apiKey = process.env.SEMANTIC_SCHOLAR_API_KEY;
  // Kirim x-api-key bila ada; tanpa key tetap jalan (mode unauthenticated).
  if (apiKey) {
    headers["x-api-key"] = apiKey;
  }
  return headers;
}

/**
 * Bangun parameter pencarian. PENTING untuk relevansi: token tahun (4 digit)
 * dipindah ke filter `year` dan dibuang dari teks query. Tanpa ini, query
 * seperti "gapsari 2017" membuat S2 me-ranking paper acak ber-tahun 2017
 * (Hubble, Alzheimer, dst) karena token "2017" mencemari skor relevansi.
 */
function buildSearchParams(query: string, limit: number): URLSearchParams {
  const params = new URLSearchParams({
    limit: String(limit),
    fields: SEARCH_FIELDS,
  });

  let text = query;
  const yearMatch = query.match(/\b(?:19|20)\d{2}\b/);
  if (yearMatch) {
    const withoutYear = query
      .replace(yearMatch[0], " ")
      .replace(/\s+/g, " ")
      .trim();
    // Hanya pakai filter year bila masih ada kata kunci bermakna tersisa.
    if (withoutYear.length >= 2) {
      text = withoutYear;
      params.set("year", yearMatch[0]);
    }
  }

  params.set("query", text);
  return params;
}

async function fetchSearchWithRetry(
  url: string
): Promise<SemanticScholarSearchResponse> {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    let response: Response;

    try {
      response = await fetch(url, {
        headers: authHeaders(),
        next: { revalidate: 0 },
      });
    } catch (err) {
      // Error jaringan transien: retry bila masih ada percobaan.
      if (attempt < MAX_ATTEMPTS - 1) {
        await sleep(backoffDelay(attempt));
        continue;
      }
      console.error("[semantic-scholar] network error:", err);
      throw new Error(ActionError.PROVIDER_BUSY);
    }

    if (response.ok) {
      return (await response.json()) as SemanticScholarSearchResponse;
    }

    // 429 (rate limit) / 503 (overloaded): backoff lalu retry.
    if (response.status === 429 || response.status === 503) {
      if (attempt < MAX_ATTEMPTS - 1) {
        await sleep(backoffDelay(attempt));
        continue;
      }
      const body = await response.text().catch(() => "");
      console.error(
        "[semantic-scholar] rate-limited setelah retry:",
        response.status,
        body
      );
      throw new Error(ActionError.PROVIDER_BUSY);
    }

    // Status error lain (mis. 400/404/500): jangan retry.
    const body = await response.text().catch(() => "");
    console.error("[semantic-scholar] search failed:", response.status, body);
    throw new Error(`Semantic Scholar search failed (${response.status})`);
  }

  // Tidak terjangkau (loop selalu return/throw), untuk type-safety.
  throw new Error(ActionError.PROVIDER_BUSY);
}

function mapPaper(
  raw: NonNullable<SemanticScholarSearchResponse["data"]>[number]
): SemanticScholarPaper | null {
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
 * Mencari paper via Semantic Scholar Graph API (endpoint relevance search).
 * Docs: https://api.semanticscholar.org/api-docs/graph
 *
 * Fitur: header x-api-key (bila ada), retry+backoff pada 429/503, cache TTL
 * pendek untuk query identik, dan pemisahan token tahun demi relevansi.
 */
export async function searchPapers(
  query: string,
  limit = 20
): Promise<SemanticScholarPaper[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const cacheKey = `${trimmed.toLowerCase()}|${limit}`;
  const cached = searchCache.get(cacheKey);
  if (cached && cached.expires > Date.now()) {
    return cached.data;
  }

  const params = buildSearchParams(trimmed, limit);
  const json = await fetchSearchWithRetry(`${S2_SEARCH_URL}?${params}`);

  const data = (json.data ?? [])
    .map(mapPaper)
    .filter((paper): paper is SemanticScholarPaper => paper !== null);

  // Simpan ke cache (termasuk hasil kosong yang valid). Batasi ukuran Map.
  if (searchCache.size >= SEARCH_CACHE_MAX_ENTRIES) {
    const oldestKey = searchCache.keys().next().value;
    if (oldestKey !== undefined) searchCache.delete(oldestKey);
  }
  searchCache.set(cacheKey, {
    expires: Date.now() + SEARCH_CACHE_TTL_MS,
    data,
  });

  return data;
}
