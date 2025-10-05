import type { IntentSummary } from "./intent-parser";
import type { StyleProfile } from "./style-adapter";

export interface DraftOutput {
  subject: string;
  body: string;
}

export async function writeDraft(summary: IntentSummary, style: StyleProfile): Promise<DraftOutput> {
  return {
    subject: `Follow-up regarding ${summary.goal.toLowerCase()}`,
    body: `Hi ${summary.audience},\n\nHere is a ${style.tone} message generated as a placeholder.\n\nBest regards,\nSideKick`,
  };
}
