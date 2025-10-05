import type { FetchedDocument } from "./fetcher";

export interface Chunk {
  id: string;
  content: string;
}

export async function chunkDocuments(documents: FetchedDocument[]): Promise<Chunk[]> {
  return documents.map((document, index) => ({
    id: `${document.url}#${index}`,
    content: document.content.slice(0, 200),
  }));
}
