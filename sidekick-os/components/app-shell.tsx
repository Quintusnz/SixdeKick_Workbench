'use client';

import { PropsWithChildren } from 'react';
import { Navigation } from '@/components/navigation';
import { PaneToggle } from '@/components/pane-toggle';
import { RunsTray } from '@/components/runs-tray';
import { ActivityFeed } from '@/components/activity-feed';
import { useUIStore } from '@/store/ui';

export function AppShell({ children }: PropsWithChildren) {
  const navCollapsed = useUIStore((state) => state.navCollapsed);
  const activityCollapsed = useUIStore((state) => state.activityCollapsed);
  const toggleNav = useUIStore((state) => state.toggleNav);
  const toggleActivity = useUIStore((state) => state.toggleActivity);

  return (
    <div className="flex h-screen overflow-hidden bg-[#0f111a] text-zinc-100">
      <aside
        className={
          'relative flex h-full flex-col border-r border-white/5 bg-[#101526] transition-all duration-200'
        }
        style={{ width: navCollapsed ? '4rem' : '16rem' }}
      >
        <div className="absolute -right-4 top-4 z-10">
          <PaneToggle side="left" collapsed={navCollapsed} onToggle={toggleNav} />
        </div>
        <Navigation collapsed={navCollapsed} />
      </aside>
      <main className="flex min-w-0 flex-1 flex-col bg-gradient-to-b from-[#101526] to-[#0f111a] p-6">
        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 overflow-hidden">
          {children}
        </div>
      </main>
      <aside
        className={
          'relative flex h-full w-[22rem] flex-shrink-0 flex-col gap-4 border-l border-white/5 bg-[#101526] p-5 transition-all duration-200'
        }
        style={{ width: activityCollapsed ? '0rem' : '22rem', padding: activityCollapsed ? 0 : '1.25rem' }}
      >
        <div className="absolute -left-4 top-4 z-10">
          <PaneToggle side="right" collapsed={activityCollapsed} onToggle={toggleActivity} />
        </div>
        {!activityCollapsed && (
          <div className="space-y-4 overflow-y-auto pb-10">
            <RunsTray />
            <ActivityFeed />
          </div>
        )}
      </aside>
    </div>
  );
}
