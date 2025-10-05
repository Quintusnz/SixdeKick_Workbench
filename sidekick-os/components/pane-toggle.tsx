'use client';

import { PanelLeftClose, PanelRightClose } from 'lucide-react';
import { cn } from '@/utils/cn';

interface PaneToggleProps {
  side: 'left' | 'right';
  collapsed: boolean;
  onToggle: () => void;
}

export function PaneToggle({ side, collapsed, onToggle }: PaneToggleProps) {
  const Icon = side === 'left' ? PanelLeftClose : PanelRightClose;

  return (
    <button
      type="button"
      aria-label={`Toggle ${side} pane`}
      onClick={onToggle}
      className={cn(
        'flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#2B2D42]/60 text-zinc-200 transition hover:bg-[#2B2D42] focus:outline-none focus:ring-2 focus:ring-[#EF233C]',
        collapsed && 'opacity-60',
      )}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

