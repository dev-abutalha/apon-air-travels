'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Plane } from 'lucide-react';
import { Footer } from './footer';
import { Header } from './header';

const defaultSettings = {
  siteName: 'Apon Air Travels',
  logo: null,
  darkBackgroundLogo: null,
  footerText: 'Your trusted travel partner for visa consultancy and travel services.',
  contactEmail: '',
  contactPhone: '',
  address: {},
  socialLinks: {},
  navigation: [
    { label: 'Home', href: '/', order: 0 },
    { label: 'About', href: '/about', order: 1 },
    { label: 'Services', href: '/services', order: 2 },
    { label: 'Countries', href: '/countries', order: 3 },
    { label: 'Blog', href: '/blog', order: 4 },
    { label: 'Gallery', href: '/gallery', order: 5 },
    { label: 'FAQ', href: '/faq', order: 6 },
    { label: 'Contact', href: '/contact', order: 7 },
  ],
};

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [settings, setSettings] = useState<React.ComponentProps<typeof Footer>['settings']>(defaultSettings);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [showHomeLoader, setShowHomeLoader] = useState(() => pathname === '/');
  const [loaderFading, setLoaderFading] = useState(false);
  const loaderStartedAt = useRef(Date.now());

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/settings', { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((result) => {
        if (result?.success && result.data) {
          setSettings((current) => ({ ...current, ...result.data }));
        }
      })
      .catch(() => undefined)
      .finally(() => setSettingsLoaded(true));
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!showHomeLoader || loaderFading) return;

    const maxWait = Math.max(0, 1800 - (Date.now() - loaderStartedAt.current));
    const fallbackTimer = window.setTimeout(() => setLoaderFading(true), maxWait);
    const readyTimer = settingsLoaded
      ? window.setTimeout(
          () => setLoaderFading(true),
          Math.max(0, 700 - (Date.now() - loaderStartedAt.current)),
        )
      : undefined;

    return () => {
      window.clearTimeout(fallbackTimer);
      if (readyTimer) window.clearTimeout(readyTimer);
    };
  }, [loaderFading, settingsLoaded, showHomeLoader]);

  useEffect(() => {
    if (!loaderFading) return;
    const timer = window.setTimeout(() => setShowHomeLoader(false), 650);
    return () => window.clearTimeout(timer);
  }, [loaderFading]);

  return (
    <>
      {showHomeLoader && (
        <div
          role="status"
          aria-label="Loading Apon Air Travels"
          className={`fixed inset-0 z-[100] flex items-center justify-center bg-white transition-opacity duration-[650ms] ease-out ${loaderFading ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
        >
          <div className="flex flex-col items-center px-6 text-center">
            {settings.logo?.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={settings.logo.url}
                alt={settings.logo.alt || settings.siteName}
                className="mb-8 h-auto max-h-24 w-auto max-w-[260px] object-contain"
              />
            ) : (
              <div className="mb-8 flex items-center gap-3 text-[#063d7a]">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-yellow-400 text-white shadow-lg shadow-blue-900/15">
                  <Plane className="h-7 w-7" />
                </span>
                <span className="text-left">
                  <b className="block text-lg font-extrabold uppercase tracking-tight">{settings.siteName}</b>
                  <small className="text-[9px] font-bold tracking-[.18em] text-[#e7263f]">LET&apos;S COME &amp; FLY!</small>
                </span>
              </div>
            )}
            <div className="h-1 w-40 overflow-hidden rounded-full bg-blue-100">
              <div className="h-full w-2/5 animate-[loader-sweep_1.1s_ease-in-out_infinite] rounded-full bg-gradient-to-r from-[#0753a2] to-[#f5bc00]" />
            </div>
            <p className="mt-4 text-xs font-medium tracking-wide text-slate-500">Preparing your journey…</p>
          </div>
        </div>
      )}
      <Header
        nav={settings.navigation}
        siteName={settings.siteName}
        logo={settings.logo}
        darkBackgroundLogo={settings.darkBackgroundLogo}
        contactPhone={settings.contactPhone}
        contactEmail={settings.contactEmail}
        address={settings.address}
      />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} />
    </>
  );
}
