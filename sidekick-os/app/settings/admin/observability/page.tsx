"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Filter } from "lucide-react";
import type { ActivityRun } from "@/models/activity";

export default function ObservabilityPage() {
  const [runs, setRuns] = useState<ActivityRun[]>([]);
  const [status, setStatus] = useState<string>("");

  useEffect(() => {
    const load = async () => {
      const url = status ? `/api/runs?status=${status}` : "/api/runs";
      const response = await fetch(url);
      const data = await response.json();
      setRuns(data.runs ?? []);
    };

    load().catch((error) => console.error(error));
  }, [status]);

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold text-white">Run Inspector</h1>
        <p className="text-sm text-zinc-400">
          Review orchestration history, export traces, and drill into individual tool spans.
        </p>
      </header>
      <div className="flex items-center gap-2 text-sm text-zinc-300">
        <Filter className="h-4 w-4" />
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="rounded-lg border border-white/10 bg-[#0f111a] px-3 py-2 text-sm text-zinc-200"
        >
          <option value="">All statuses</option>
          <option value="running">Running</option>
          <option value="queued">Queued</option>
          <option value="done">Completed</option>
          <option value="error">Error</option>
        </select>
      </div>
      <table className="w-full table-fixed text-left text-sm text-zinc-200">
        <thead className="text-xs uppercase tracking-widest text-zinc-500">
          <tr>
            <th className="p-3">Run</th>
            <th className="p-3">Workflow</th>
            <th className="p-3">Status</th>
            <th className="p-3">Progress</th>
            <th className="p-3">Started</th>
            <th className="p-3">Inspect</th>
          </tr>
        </thead>
        <tbody>
          {runs.map((run) => (
            <tr key={run.id} className="border-b border-white/5">
              <td className="p-3 font-medium text-white">{run.title}</td>
              <td className="p-3 text-zinc-400">{run.workflow}</td>
              <td className="p-3 text-zinc-400">{run.status}</td>
              <td className="p-3 text-zinc-400">
                {run.steps.filter((step) => step.status === "done").length} / {run.steps.length}
              </td>
              <td className="p-3 text-zinc-400">{new Date(run.createdAt).toLocaleTimeString()}</td>
              <td className="p-3">
                <Link
                  href={`/settings/admin/observability/${run.id}`}
                  className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-widest text-zinc-300 hover:border-[#EF233C] hover:text-white"
                >
                  View
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
