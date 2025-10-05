import { NextRequest } from 'next/server';
import { runStore } from '@/server/runs/store';

export function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const statusFilter = searchParams.get('status');
  const limit = Number.parseInt(searchParams.get('limit') ?? '20', 10);

  let runs = runStore.listRuns();

  if (statusFilter) {
    runs = runs.filter((run) => run.status === statusFilter);
  }

  return Response.json({
    runs: runs.slice(0, Number.isNaN(limit) ? 20 : limit),
  });
}
