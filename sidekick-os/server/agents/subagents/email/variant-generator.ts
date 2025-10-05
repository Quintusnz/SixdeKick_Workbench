import type { DraftOutput } from "./draft-writer";

export async function generateVariants(draft: DraftOutput): Promise<string[]> {
  return [
    `${draft.body}\n\nVariant A: Friendly closing.`,
    `${draft.body}\n\nVariant B: Action-oriented closing.`,
    `${draft.body}\n\nVariant C: Concise closing.`,
  ];
}
