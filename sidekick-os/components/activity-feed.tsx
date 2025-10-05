"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Loader, Timer } from "lucide-react";
import type { ActivityRun, ActivityStepLog } from "@/models/activity";
import { useRunsStore } from "@/store/runs";
import { useUIStore } from "@/store/ui";
import { useActivitiesStream } from "@/hooks/useActivitiesStream";
import { cn } from "@/utils/cn";

export function ActivityFeed() {
  const focusedRunId = useUIStore((state) => state.focusedRunId);
  const lastEvent = useRunsStore((state) => state.lastEvent);
  const [run, setRun] = useState<ActivityRun | null>(null);
  const [loading, setLoading] = useState(false);

  useActivitiesStream(focusedRunId);

  useEffect(() => {
    if (!focusedRunId) {
      setRun(null);
      return;
    }

    const fetchRun = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/runs/${focusedRunId}`);
        if (!response.ok) {
          console.warn("Run fetch failed", response.status);
          setRun(null);
          return;
        }
        const data = await response.json();
        setRun(data.run as ActivityRun);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchRun().catch((error) => console.error(error));
  }, [focusedRunId]);

  useEffect(() => {
    if (!run || !lastEvent || lastEvent.runId !== run.id) {
      return;
    }

    setRun((current) => {
      if (!current) {
        return current;
      }

      let hasChanges = current.status !== lastEvent.status;

      const steps = current.steps.map((step): ActivityStepLog => {
        if (step.id !== lastEvent.stepId) {
          return step;
        }

        const nextStep: ActivityStepLog = {
          ...step,
          status: lastEvent.status,
          progress: typeof lastEvent.progress === "number" ? lastEvent.progress : step.progress,
          message: lastEvent.message ?? step.message,
          endedAt: lastEvent.status === "done" ? Date.now() : step.endedAt,
        };

        const changed =
          nextStep.status !== step.status ||
          nextStep.progress !== step.progress ||
          nextStep.message !== step.message ||
          nextStep.endedAt !== step.endedAt;

        if (!changed) {
          return step;
        }

        hasChanges = true;
        return nextStep;
      });

      if (!hasChanges) {
        return current;
      }

      return {
        ...current,
        status: lastEvent.status,
        steps,
      };
    });
  }, [lastEvent, run?.id]);

  if (!focusedRunId) {
    return <EmptyState message="Select a run from the tray to inspect step progress." />;
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-zinc-400">
        <Loader className="h-4 w-4 animate-spin" /> Loading run details...
      </div>
    );
  }

  if (!run) {
    return <EmptyState message="Run details unavailable." icon="error" />;
  }

  return (
    <div className="space-y-3">
      <header className="space-y-1">
        <h3 className="text-sm font-semibold text-white">{run.title}</h3>
        <p className="text-xs text-zinc-400">Workflow: {run.workflow}</p>
      </header>
      <ol className="space-y-2">
        {run.steps.map((step) => (
          <li
            key={step.id}
            className={cn(
              "rounded-lg border border-white/10 bg-[#0f111a] p-3 text-sm text-zinc-300",
              step.status === "done" && "border-emerald-500/40",
              step.status === "error" && "border-red-500/60",
            )}
          >
            <div className="flex items-center justify-between text-xs uppercase tracking-widest">
              <span>{step.name}</span>
              <span>{step.status.toUpperCase()}</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#2B2D42]/80">
              <div
                className={cn(
                  "h-full rounded-full bg-gradient-to-r from-[#EF233C] to-[#D90429] transition-all",
                  step.status === "done" && "from-emerald-500 to-emerald-600",
                )}
                style={{ width: `${Math.min(step.progress, 100)}%` }}
              />
            </div>
            {step.message && <p className="mt-2 text-xs text-zinc-400">{step.message}</p>}
          </li>
        ))}
      </ol>
    </div>
  );
}

function EmptyState({ message, icon = "timer" }: { message: string; icon?: "timer" | "error" }) {
  const Icon = icon === "error" ? AlertCircle : Timer;
  return (
    <div className="flex items-center gap-2 text-sm text-zinc-500">
      <Icon className="h-4 w-4" />
      {message}
    </div>
  );
}
