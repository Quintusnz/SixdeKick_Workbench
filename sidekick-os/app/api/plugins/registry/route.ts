import { listWorkflows } from '@/server/agents/registry';

export function GET() {
  return Response.json({ workflows: listWorkflows() });
}
