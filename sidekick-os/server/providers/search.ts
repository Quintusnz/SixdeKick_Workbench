export interface SearchProviderResult {
  title: string;
  url: string;
  snippet: string;
}

export async function performSearch(query: string): Promise<SearchProviderResult[]> {
  return [
    {
      title: `Search result for ${query}`,
      url: "https://example.com/query-1",
      snippet: "Placeholder search snippet.",
    },
  ];
}
