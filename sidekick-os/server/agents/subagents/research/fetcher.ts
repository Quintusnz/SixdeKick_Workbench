import type { SearchResult } from "./searcher";

export interface FetchInput {
  results: SearchResult[];
}

export interface FetchedDocument {
  title: string;
  url: string;
  content: string;
}

export async function fetchDocuments(input: FetchInput): Promise<FetchedDocument[]> {
  return input.results.map((result, index) => ({
    title: result.title,
    url: result.url,
    content: `Fetched content ${index + 1} for ${result.title}.`,
  }));
}
