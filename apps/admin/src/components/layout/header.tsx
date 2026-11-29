'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LogOut, Menu, UserRound } from 'lucide-react';

const pageTitles: Record<string, string> = {
  '/dashboard': 'Overview',
  '/dashboard/countries': 'Countries',
  '/dashboard/visa-types': 'Visa types',
  '/dashboard/services': 'Services',
  '/dashboard/blog': 'Blog posts',
  '/dashboard/gallery': 'Gallery',
  '/dashboard/testimonials': 'Testimonials',
  '/dashboard/faq': 'FAQs',
  '/dashboard/media': 'Media library',
  '/dashboard/messages': 'Messages',
  '/dashboard/users': 'Team members',
  '/dashboard/settings': 'Site settings',
};

export function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const [profile, setProfile] = useState<{ name?: string; role?: string } | null>(null);
  const title = pageTitles[pathname] || Object.entries(pageTitles).find(([path]) => path !== '/dashboard' && pathname.startsWith(`${path}/`))?.[1] || 'Workspace';

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/auth/me', { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((result) => { if (result?.user) setProfile(result.user); })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/login');
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden" aria-label="Toggle navigation">
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <p className="hidden text-[10px] font-semibold uppercase tracking-[.16em] text-slate-400 sm:block">Apon Air Travels / Workspace</p>
          <h1 className="text-base font-bold text-slate-900 sm:mt-0.5 sm:text-lg">{title}</h1>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="hidden items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 sm:flex">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-blue-100 text-blue-700"><UserRound className="h-4 w-4" /></span>
          <span className="pr-1 text-left"><span className="block text-xs font-semibold text-slate-800">{profile?.name || 'Team member'}</span><span className="block text-[10px] capitalize text-slate-500">{profile?.role?.replace('-', ' ') || 'Workspace access'}</span></span>
        </div>
        <button onClick={handleLogout} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700" title="Sign out">
          <LogOut className="h-4 w-4" /><span className="hidden sm:inline">Sign out</span>
        </button>
      </div>
    </header>
  );
}
