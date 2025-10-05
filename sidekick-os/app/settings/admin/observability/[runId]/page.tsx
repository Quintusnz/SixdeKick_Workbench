"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { ActivityRun } from "@/models/activity";

export default function RunDetailPage({ params }: { params: { runId: string } }) {
  const [run, setRun] = useState<ActivityRun | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const response = await fetch(`/api/runs/${params.runId}`);
      if (!response.ok) {
        throw new Error("Run not found");
      }
      const data = await response.json();
      setRun(data.run as ActivityRun);
    };

    load().catch((err: Error) => setError(err.message));
  }, [params.runId]);

  if (error) {
    return <p className="text-sm text-red-400">{error}</p>;
  }

  if (!run) {
    return <p className="text-sm text-zinc-400">Loading run details...</p>;
  }

  return (
    <div className="space-y-4">
      <Link href="/settings/admin/observability" className="text-xs text-[#EF233C]">
        Back to runs
      </Link>
      <header className="space-y-1">
        <h1 className="text-xl font-semibold text-white">{run.title}</h1>
        <p className="text-sm text-zinc-400">Workflow: {run.workflow}</p>
      </header>
      <section className="space-y-2 rounded-2xl border border-white/10 bg-[#12172a] p-5">
        <h2 className="text-sm font-semibold text-white">Step Timeline</h2>
        <ol className="space-y-2 text-sm text-zinc-300">
          {run.steps.map((step) => (
            <li key={step.id} className="rounded-lg border border-white/10 bg-[#0f111a] p-3">
              <div className="flex items-center justify-between text-xs uppercase tracking-widest text-zinc-400">
                <span>{step.name}</span>
                <span>{step.status}</span>
              </div>
              <p className="mt-1 text-xs text-zinc-500">Progress {step.progress}%</p>
              {step.message && <p className="mt-2 text-xs text-zinc-400">{step.message}</p>}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
