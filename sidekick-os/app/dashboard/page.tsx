'use client';

import { useMemo } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { DashboardGrid } from '@/components/dashboard-grid';
import { DashboardWidget } from '@/components/dashboard-widget';
import { defaultWidgets } from '@/components/widget-registry';
import { useRunsStore } from '@/store/runs';

const STATUS_COLORS: Record<string, string> = {
  running: '#38BDF8',
  queued: '#FACC15',
  done: '#22C55E',
  error: '#F87171',
  blocked: '#FB923C',
};

export default function DashboardPage() {
  const runs = useRunsStore((state) => state.runs);

  const statusSummary = useMemo(() => {
    return runs.reduce<Record<string, number>>((acc, run) => {
      acc[run.status] = (acc[run.status] ?? 0) + 1;
      return acc;
    }, {});
  }, [runs]);

  const totalRuns = runs.length;
  const running = statusSummary.running ?? 0;
  const completed = statusSummary.done ?? 0;
  const errors = statusSummary.error ?? 0;

  const barData = Object.entries(statusSummary).map(([status, value]) => ({ status, value }));

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold text-white">Operational Dashboard</h1>
        <p className="text-sm text-zinc-400">
          Track workflow throughput, review generated assets, and monitor orchestration health.
        </p>
      </header>
      <DashboardGrid>
        <DashboardWidget title={defaultWidgets[0].title} subtitle={defaultWidgets[0].subtitle}>
          <dl className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-lg border border-white/10 bg-[#0f111a] p-3">
              <dt className="text-xs uppercase tracking-widest text-zinc-500">Active</dt>
              <dd className="mt-1 text-xl font-semibold text-white">{running}</dd>
            </div>
            <div className="rounded-lg border border-white/10 bg-[#0f111a] p-3">
              <dt className="text-xs uppercase tracking-widest text-zinc-500">Completed</dt>
              <dd className="mt-1 text-xl font-semibold text-white">{completed}</dd>
            </div>
            <div className="rounded-lg border border-white/10 bg-[#0f111a] p-3">
              <dt className="text-xs uppercase tracking-widest text-zinc-500">Errors</dt>
              <dd className="mt-1 text-xl font-semibold text-white">{errors}</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs text-zinc-500">{totalRuns} runs tracked in the current session.</p>
        </DashboardWidget>
        <DashboardWidget title={defaultWidgets[1].title} subtitle={defaultWidgets[1].subtitle}>
          <div className="h-44 w-full">
            <ResponsiveContainer>
              <BarChart data={barData}>
                <XAxis dataKey="status" stroke="#94a3b8" fontSize={10} />
                <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={10} />
                <Tooltip cursor={{ fill: 'rgba(148, 163, 184, 0.15)' }} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {barData.map((entry) => (
                    <Cell key={entry.status} fill={STATUS_COLORS[entry.status] ?? '#94a3b8'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </DashboardWidget>
        <DashboardWidget title={defaultWidgets[2].title}>
          <ul className="space-y-2 text-sm text-zinc-300">
            <li className="rounded-md border border-white/10 bg-[#161a2a] p-3">
              Competitive landscape brief - updated 2m ago
            </li>
            <li className="rounded-md border border-white/10 bg-[#161a2a] p-3">
              Pricing analysis snapshot - updated 12m ago
            </li>
            <li className="rounded-md border border-white/10 bg-[#161a2a] p-3">
              Customer sentiment scan - updated 30m ago
            </li>
          </ul>
        </DashboardWidget>
        <DashboardWidget title={defaultWidgets[3].title}>
          <ul className="space-y-2 text-sm text-zinc-300">
            <li className="rounded-md border border-white/10 bg-[#161a2a] p-3">
              Follow up with Venture Partners - Variant A ready
            </li>
            <li className="rounded-md border border-white/10 bg-[#161a2a] p-3">
              Onboarding nurture sequence - Variant C ready
            </li>
          </ul>
        </DashboardWidget>
        <DashboardWidget title={defaultWidgets[4].title}>
          <div className="flex flex-col gap-3 text-sm text-zinc-300">
            <div className="rounded-md border border-white/10 bg-[#161a2a] p-3">
              10:00 - Advisory sync - Outline agenda from latest research brief
            </div>
            <div className="rounded-md border border-white/10 bg-[#161a2a] p-3">
              14:30 - Client review - Share email variants for approval
            </div>
          </div>
        </DashboardWidget>
      </DashboardGrid>
    </div>
  );
}
