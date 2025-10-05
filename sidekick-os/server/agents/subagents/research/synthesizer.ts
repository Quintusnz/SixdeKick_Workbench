import type { Chunk } from "./chunker";

type Synthesis = {
  summary: string;
  keyPoints: string[];
};

export async function synthesizeChunks(chunks: Chunk[]): Promise<Synthesis> {
  return {
    summary: "Placeholder synthesis combining chunk highlights.",
    keyPoints: chunks.map((chunk) => `Insight from chunk ${chunk.id}`),
  };
}
