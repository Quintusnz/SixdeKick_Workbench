'use client';

import { useEffect } from 'react';
import { Play, PauseCircle, History } from 'lucide-react';
import { useRunsStore } from '@/store/runs';
import { useUIStore } from '@/store/ui';
import { cn } from '@/utils/cn';

const statusColor: Record<string, string> = {
  queued: 'bg-yellow-400',
  running: 'bg-sky-400',
  blocked: 'bg-orange-500',
  done: 'bg-emerald-500',
  error: 'bg-red-500',
};

export function RunsTray() {
  const runs = useRunsStore((state) => state.runs);
  const upsertRun = useRunsStore((state) => state.upsertRun);
  const focusedRunId = useUIStore((state) => state.focusedRunId);
  const setFocusedRun = useUIStore((state) => state.setFocusedRun);

  useEffect(() => {
    const loadRuns = async () => {
      const response = await fetch('/api/runs');
      const data = await response.json();
      data.runs?.forEach(upsertRun);
    };

    loadRuns().catch((error) => {
      console.error('Failed to load runs', error);
    });
  }, [upsertRun]);

  if (runs.length === 0) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#161a2a] p-3 text-xs text-zinc-400">
        <History className="h-4 w-4" />
        No active runs.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-semibold uppercase tracking-widest text-zinc-500">Runs Tray</span>
      <div className="flex flex-wrap gap-2">
        {runs.map((run) => (
          <button
            key={run.id}
            type="button"
            onClick={() => setFocusedRun(run.id)}
            className={cn(
              'inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#2B2D42]/60 px-4 py-2 text-xs text-white transition hover:border-[#EF233C]',
              focusedRunId === run.id && 'border-[#EF233C] bg-[#2B2D42]',
            )}
          >
            <span className={cn('h-2 w-2 rounded-full', statusColor[run.status] ?? 'bg-zinc-500')} />
            <span className="font-semibold">{run.title}</span>
            <span className="text-zinc-300">{run.progress}%</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function RunControls({ onPause }: { onPause: () => void }) {
  return (
    <div className="flex items-center gap-2 text-xs text-zinc-400">
      <button
        type="button"
        onClick={onPause}
        className="inline-flex items-center gap-1 rounded-full border border-white/10 px-2 py-1 hover:border-[#EF233C] hover:text-white"
      >
        <PauseCircle className="h-3 w-3" /> Pause
      </button>
      <button
        type="button"
        className="inline-flex items-center gap-1 rounded-full border border-white/10 px-2 py-1 hover:border-[#EF233C] hover:text-white"
      >
        <Play className="h-3 w-3" /> Resume
      </button>
    </div>
  );
}
