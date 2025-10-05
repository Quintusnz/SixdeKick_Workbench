import type { SearchProviderResult } from "./search";

export async function fetchContent(result: SearchProviderResult): Promise<string> {
  return `Fetched content for ${result.title}.`;
}
