import { NextRequest } from 'next/server';
import { orchestrate } from '@/server/agents/orchestrator';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const intent = typeof body.intent === 'string' ? body.intent : 'General request';
  const workflowId = typeof body.workflowId === 'string' ? body.workflowId : undefined;
  const input = typeof body.input === 'object' && body.input !== null ? body.input : undefined;
  const userId = typeof body.userId === 'string' ? body.userId : 'demo-user';

  const result = await orchestrate({
    userId,
    intent,
    workflowId,
    input,
  });

  return Response.json(result);
}
