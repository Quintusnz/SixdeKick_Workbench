'use client';

import { useEffect, useState } from 'react';
import { PlayCircle } from 'lucide-react';
import type { WorkflowDefinition } from '@/models/workflow';
import { cn } from '@/utils/cn';

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState<WorkflowDefinition[]>([]);

  useEffect(() => {
    const load = async () => {
      const response = await fetch('/api/plugins/registry');
      const data = await response.json();
      setWorkflows(data.workflows ?? []);
    };

    load().catch((error) => console.error(error));
  }, []);

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold text-white">Workflow Library</h1>
        <p className="text-sm text-zinc-400">
          Launch orchestrated workflows tuned for research and email drafting. More bespoke flows can be
          plugged in via the registry.
        </p>
      </header>
      <div className="grid gap-4 md:grid-cols-2">
        {workflows.map((workflow) => (
          <article
            key={workflow.id}
            className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#12172a] p-5"
          >
            <header className="space-y-1">
              <h2 className="text-lg font-semibold text-white">{workflow.name}</h2>
              <p className="text-xs uppercase tracking-widest text-zinc-500">Version {workflow.version}</p>
            </header>
            <p className="text-sm text-zinc-300">{workflow.description}</p>
            <ul className="space-y-1 text-sm text-zinc-400">
              {workflow.steps.slice(0, 4).map((step) => (
                <li key={step.id} className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#EF233C]" />
                  {step.agent}
                </li>
              ))}
            </ul>
            <div className="mt-auto flex items-center gap-2">
              <button
                type="button"
                className={cn(
                  'inline-flex items-center gap-2 rounded-full bg-[#EF233C] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#d90429]',
                )}
              >
                <PlayCircle className="h-4 w-4" />
                Queue Run
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
