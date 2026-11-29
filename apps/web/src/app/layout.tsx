import type { Metadata } from 'next';
import { SiteChrome } from '@/components/site/site-chrome';
import '../styles/globals.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { default: 'Apon Air Travels', template: '%s | Apon Air Travels' },
  description: 'Your trusted travel partner for visa consultancy, travel services, and international travel solutions.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning className="flex min-h-screen flex-col">
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
