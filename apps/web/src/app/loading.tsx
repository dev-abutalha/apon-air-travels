'use client';

import { usePathname } from 'next/navigation';

export default function Loading() {
  const pathname = usePathname();
  if (pathname === '/') return null;

  return (
    <div role="status" aria-live="polite" className="min-h-[60vh] bg-slate-50">
      <div className="brand-gradient flex min-h-56 items-center justify-center px-6 text-white">
        <div className="text-center">
          <span className="mx-auto block h-9 w-9 animate-spin rounded-full border-4 border-white/30 border-t-yellow-300" />
          <p className="mt-4 text-sm font-semibold">Loading this page…</p>
        </div>
      </div>
      <div className="site-container grid gap-5 py-10 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
        {[0, 1, 2].map((item) => (
          <div key={item} className="animate-pulse rounded-xl border bg-white p-5">
            <div className="h-36 rounded-lg bg-slate-200" />
            <div className="mt-5 h-4 w-2/3 rounded bg-slate-200" />
            <div className="mt-3 h-3 w-full rounded bg-slate-100" />
            <div className="mt-2 h-3 w-4/5 rounded bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}
