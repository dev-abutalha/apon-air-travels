'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@apon-air/ui';
import {
  LayoutDashboard, Globe, Stamp, Briefcase, FileText, Images, MessageSquare,
  HelpCircle, FolderOpen, Settings, Mail, Users, Plane, ChevronRight,
} from 'lucide-react';

const navGroups = [
  {
    label: 'Workspace',
    items: [{ label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Website content',
    items: [
      { label: 'Countries', href: '/dashboard/countries', icon: Globe },
      { label: 'Visa types', href: '/dashboard/visa-types', icon: Stamp },
      { label: 'Services', href: '/dashboard/services', icon: Briefcase },
      { label: 'Blog posts', href: '/dashboard/blog', icon: FileText },
      { label: 'Gallery', href: '/dashboard/gallery', icon: Images },
      { label: 'Testimonials', href: '/dashboard/testimonials', icon: MessageSquare },
      { label: 'FAQs', href: '/dashboard/faq', icon: HelpCircle },
    ],
  },
  {
    label: 'Operations',
    items: [
      { label: 'Messages', href: '/dashboard/messages', icon: Mail },
      { label: 'Media library', href: '/dashboard/media', icon: FolderOpen },
    ],
  },
  {
    label: 'Administration',
    items: [
      { label: 'Team members', href: '/dashboard/users', icon: Users },
      { label: 'Site settings', href: '/dashboard/settings', icon: Settings },
    ],
  },
];

export function Sidebar({ mobileOpen, onNavigate }: { mobileOpen: boolean; onNavigate: () => void }) {
  const pathname = usePathname();

  return (
    <aside className={cn(
      'fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-[#101e35] text-slate-200 shadow-xl transition-transform duration-200 lg:translate-x-0',
      mobileOpen ? 'translate-x-0' : '-translate-x-full',
    )}>
      <Link href="/dashboard" onClick={onNavigate} className="flex h-[76px] items-center gap-3 border-b border-white/10 px-6">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-500 text-white shadow-lg shadow-blue-950/30"><Plane className="h-5 w-5" /></span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-bold tracking-wide text-white">Apon Air Travels</span>
          <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[.18em] text-blue-300">Admin workspace</span>
        </span>
      </Link>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-6">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[.16em] text-slate-500">{group.label}</p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = item.href === '/dashboard'
                  ? pathname === item.href
                  : pathname === item.href || pathname.startsWith(item.href + '/');
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors',
                      active ? 'bg-blue-600 text-white shadow-md shadow-blue-950/25' : 'text-slate-400 hover:bg-white/5 hover:text-white',
                    )}
                  >
                    <Icon className={cn('h-[17px] w-[17px]', active ? 'text-blue-100' : 'text-slate-500 group-hover:text-slate-300')} />
                    <span className="flex-1">{item.label}</span>
                    {active && <ChevronRight className="h-4 w-4 text-blue-100" />}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="rounded-xl border border-white/10 bg-white/[.04] p-3">
          <p className="text-xs font-semibold text-white">Content workspace</p>
          <p className="mt-1 text-[11px] leading-5 text-slate-400">Manage destinations, services, and the public website from one place.</p>
        </div>
      </div>
    </aside>
  );
}
