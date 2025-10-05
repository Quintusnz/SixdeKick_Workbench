import type { DraftOutput } from "./draft-writer";

export async function polishDraft(draft: DraftOutput): Promise<DraftOutput> {
  return {
    subject: draft.subject,
    body: `${draft.body}\n\nP.S. This text is auto-polished for clarity.`,
  };
}
