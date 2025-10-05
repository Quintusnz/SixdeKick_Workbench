export interface PlannerInput {
  intent: string;
  context?: Record<string, unknown>;
}

export async function planResearch(input: PlannerInput): Promise<string[]> {
  return [
    "Clarify research goal",
    `Gather sources related to ${input.intent}`,
    "Summarize findings with citations",
  ];
}
