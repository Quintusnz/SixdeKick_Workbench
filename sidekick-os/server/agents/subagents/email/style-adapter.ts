import { memoryGraph } from "@/server/memory/memory-graph";
import type { IntentSummary } from "./intent-parser";

export interface StyleProfile {
  tone: string;
  readingLevel: string;
}

export async function adaptStyle(summary: IntentSummary): Promise<StyleProfile> {
  const savedStyle = memoryGraph.getStylePreferences();
  return {
    tone: (savedStyle?.tone as string) ?? "professional",
    readingLevel: (savedStyle?.readingLevel as string) ?? "general",
  };
}
