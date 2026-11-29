'use client';

import { useEffect, useState } from 'react';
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
  const [settings, setSettings] = useState(defaultSettings);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/settings', { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((result) => {
        if (result?.success && result.data) {
          setSettings((current) => ({ ...current, ...result.data }));
        }
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  return (
    <>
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
