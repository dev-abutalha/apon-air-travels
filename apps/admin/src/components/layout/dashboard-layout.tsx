'use client';

import { useState } from 'react';
import { Sidebar } from './sidebar';
import { Header } from './header';
import RouteLoader from './route-loader';
import { Toaster } from '../toaster';

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <Toaster>
      <div className="min-h-screen bg-slate-50">
        <RouteLoader />
        {mobileNavOpen && <button aria-label="Close navigation" className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden" onClick={() => setMobileNavOpen(false)} />}
        <Sidebar mobileOpen={mobileNavOpen} onNavigate={() => setMobileNavOpen(false)} />
        <div className="min-h-screen lg:pl-72">
          <Header onMenuClick={() => setMobileNavOpen((open) => !open)} />
          <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </Toaster>
  );
}
