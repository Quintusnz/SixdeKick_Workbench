export interface LLMRequest {
  prompt: string;
  temperature?: number;
}

export async function generateText(request: LLMRequest): Promise<string> {
  return `Stubbed model response for prompt: ${request.prompt}`;
}
