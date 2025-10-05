export interface IntentParserInput {
  prompt: string;
}

export interface IntentSummary {
  audience: string;
  goal: string;
  keyPoints: string[];
}

export async function parseIntent(input: IntentParserInput): Promise<IntentSummary> {
  return {
    audience: 'Recipient',
    goal: 'Clarify requested follow-up',
    keyPoints: [input.prompt],
  };
}
