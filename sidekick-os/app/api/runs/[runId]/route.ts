import { NextRequest } from 'next/server';
import { runStore } from '@/server/runs/store';
import { runScheduler } from '@/server/runs/scheduler';

export function GET(
  _request: NextRequest,
  { params }: { params: { runId: string } }
) {
  const run = runStore.getRun(params.runId);

  if (!run) {
    return new Response('Run not found', { status: 404 });
  }

  return Response.json({ run });
}

export async function POST(
  request: NextRequest,
  { params }: { params: { runId: string } }
) {
  const body = await request.json();
  const action = typeof body.action === 'string' ? body.action : undefined;

  if (action === 'cancel') {
    runScheduler.cancel(params.runId);
    return Response.json({ status: 'cancelled' });
  }

  return new Response('Unsupported action', { status: 400 });
}
