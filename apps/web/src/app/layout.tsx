import type { Metadata } from 'next';
import { SiteChrome } from '@/components/site/site-chrome';
import { getSettings } from '@/lib/data';
import '../styles/globals.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { default: 'Apon Air Travels', template: '%s | Apon Air Travels' },
  description: 'Your trusted travel partner for visa consultancy, travel services, and international travel solutions.',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Load settings on the server so the header and first-load splash render with
  // the real logo immediately instead of flashing the placeholder logo.
  let settings = null;
  try {
    settings = await getSettings();
  } catch {
    settings = null;
  }

  return (
    <html lang="en">
      <body suppressHydrationWarning className="flex min-h-screen flex-col">
        <SiteChrome initialSettings={settings}>{children}</SiteChrome>
      </body>
    </html>
  );
}
