import { PropsWithChildren } from 'react';
import { cn } from '@/utils/cn';

interface DashboardWidgetProps extends PropsWithChildren {
  title: string;
  subtitle?: string;
  className?: string;
}

export function DashboardWidget({ title, subtitle, className, children }: DashboardWidgetProps) {
  return (
    <section
      className={cn(
        'flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#12172a] p-4 shadow-lg',
        className,
      )}
    >
      <header className="space-y-1">
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        {subtitle && <p className="text-xs text-zinc-400">{subtitle}</p>}
      </header>
      <div className="flex-1 text-sm text-zinc-200">{children}</div>
    </section>
  );
}
