import { create } from 'zustand';
import type { ActivityEvent, RunSummary } from '@/models/activity';

interface RunsState {
  runs: RunSummary[];
  lastEvent?: ActivityEvent;
  upsertRun: (run: RunSummary) => void;
  applyEvent: (event: ActivityEvent) => void;
  reset: () => void;
}

function mergeEvent(summary: RunSummary, event: ActivityEvent): RunSummary {
  const progress = typeof event.progress === 'number' ? event.progress : summary.progress;

  return {
    ...summary,
    status: event.status,
    progress,
    activeStepName: event.stepName,
  };
}

export const useRunsStore = create<RunsState>((set) => ({
  runs: [],
  lastEvent: undefined,
  upsertRun: (run) =>
    set((state) => {
      const existing = state.runs.find((item) => item.id === run.id);
      if (!existing) {
        return { runs: [run, ...state.runs] };
      }
      return {
        runs: state.runs.map((item) => (item.id === run.id ? { ...existing, ...run } : item)),
      };
    }),
  applyEvent: (event) =>
    set((state) => {
      const existing = state.runs.find((item) => item.id === event.runId);
      return {
        runs: existing
          ? state.runs.map((item) =>
              item.id === event.runId ? mergeEvent(item, event) : item,
            )
          : state.runs,
        lastEvent: event,
      };
    }),
  reset: () => set({ runs: [], lastEvent: undefined }),
}));
