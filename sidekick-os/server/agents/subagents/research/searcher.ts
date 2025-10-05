export interface SearchInput {
  query: string;
}

export interface SearchResult {
  title: string;
  url: string;
  snippet: string;
}

export async function searchWeb(input: SearchInput): Promise<SearchResult[]> {
  return [
    {
      title: `Sample source about ${input.query}`,
      url: "https://example.com/source-1",
      snippet: "Placeholder snippet describing relevant findings.",
    },
    {
      title: `Additional perspective on ${input.query}`,
      url: "https://example.com/source-2",
      snippet: "Further context to demonstrate multiple results.",
    },
  ];
}
