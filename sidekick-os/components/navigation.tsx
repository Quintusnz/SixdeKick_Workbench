'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/utils/cn';
import {
  Home,
  LayoutGrid,
  Workflow,
  Archive,
  Settings,
  Gauge,
} from 'lucide-react';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: Gauge },
  { href: '/', label: 'Workbench', icon: Home },
  { href: '/workflows', label: 'Workflows', icon: Workflow },
  { href: '/knowledge', label: 'Knowledge', icon: Archive },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function Navigation({ collapsed }: { collapsed?: boolean }) {
  const pathname = usePathname();

  return (
    <nav className="flex h-full flex-col justify-between px-3 py-4 text-sm">
      <div className="space-y-2">
        <div className="flex items-center gap-2 px-2">
          <LayoutGrid className="h-5 w-5 text-[#EF233C]" />
          {!collapsed && <span className="text-base font-semibold">SideKick OS</span>}
        </div>
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-md px-3 py-2 transition',
                    active
                      ? 'bg-[#2B2D42]/70 text-zinc-100'
                      : 'text-zinc-100/70 hover:bg-[#2B2D42]/50',
                  )}
                >
                  <Icon className="h-5 w-5" />
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="space-y-2 px-2 text-xs text-zinc-100/50">
        {!collapsed && (
          <p>
            Concurrent runs supported. Activities stream in real time so you can monitor orchestration
            without leaving the chat.
          </p>
        )}
      </div>
    </nav>
  );
}

