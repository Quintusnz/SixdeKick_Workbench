import type { SearchResult } from "./searcher";

export interface Citation {
  label: string;
  url: string;
}

export async function formatCitations(results: SearchResult[]): Promise<Citation[]> {
  return results.map((result, index) => ({
    label: `Source ${index + 1}`,
    url: result.url,
  }));
}
