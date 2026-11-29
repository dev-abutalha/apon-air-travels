import Link from 'next/link';
import { Facebook, Instagram, Linkedin, Youtube, Twitter, Mail, Phone, MapPin, ArrowRight, Plane } from 'lucide-react';

interface Settings {
  siteName: string;
  logo?: { url?: string; alt?: string } | null;
  darkBackgroundLogo?: { url?: string; alt?: string } | null;
  footerText: string;
  contactEmail: string;
  contactPhone: string;
  address: Record<string, string>;
  socialLinks: Record<string, string>;
  navigation: Array<{ label: string; href: string; order: number }>;
}

const socialIcons: Record<string, { icon: typeof Facebook; color: string }> = {
  facebook: { icon: Facebook, color: 'hover:bg-blue-600' },
  instagram: { icon: Instagram, color: 'hover:bg-pink-600' },
  linkedin: { icon: Linkedin, color: 'hover:bg-blue-700' },
  youtube: { icon: Youtube, color: 'hover:bg-red-600' },
  twitter: { icon: Twitter, color: 'hover:bg-sky-500' },
};

export function Footer({ settings }: { settings: Settings }) {
  const nav = [...settings.navigation].sort((a, b) => a.order - b.order);
  const footerLogo = settings.darkBackgroundLogo?.url ? settings.darkBackgroundLogo : settings.logo;

  return (
    <footer className="bg-[#f3f7fc] text-slate-700">
      <div className="site-container pt-10 md:pt-14">
        <div className="relative overflow-hidden rounded-3xl brand-gradient px-6 py-8 text-white shadow-xl shadow-blue-950/15 sm:px-9 md:flex md:items-center md:justify-between md:px-12">
          <div className="absolute -right-10 -top-20 h-52 w-52 rounded-full border-[24px] border-white/10" />
          <div className="relative max-w-2xl">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.16em] text-yellow-300"><Plane className="h-4 w-4" /> Your journey starts here</span>
            <h2 className="mt-3 text-2xl font-extrabold leading-tight sm:text-3xl">Ready to plan your next trip?</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-blue-100">Talk to our team for friendly guidance with flights, visas, and travel planning.</p>
          </div>
          <Link href="/contact" className="relative mt-6 inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#f5bc00] px-5 py-3 text-sm font-bold text-[#10203b] transition hover:bg-yellow-300 md:mt-0">
            Contact our team <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="site-container grid grid-cols-1 gap-10 py-12 md:grid-cols-4 md:py-14">
        <div className="md:col-span-2 md:pr-10">
          {footerLogo?.url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={footerLogo.url} alt={footerLogo.alt || settings.siteName} className="mb-3 h-14 w-auto max-w-[170px] object-contain object-left" />
          ) : <h3 className="mb-3 text-xl font-extrabold text-[#063d7a]">{settings.siteName}</h3>}
          <p className="mb-5 max-w-md text-sm leading-6 text-slate-600">{settings.footerText}</p>
          <div className="flex items-center gap-3">
            {Object.entries(settings.socialLinks)
              .filter(([, url]) => url)
              .map(([key, url]) => {
                const conf = socialIcons[key];
                if (!conf) return null;
                const Icon = conf.icon;
                return (
                  <a
                    key={key}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex h-9 w-9 items-center justify-center rounded-full border border-blue-100 bg-white text-[#0753a2] shadow-sm transition-colors ${conf.color}`}
                    aria-label={key}
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
          </div>
        </div>

        <div>
          <h4 className="mb-4 text-xs font-extrabold uppercase tracking-[.14em] text-[#063d7a]">Explore</h4>
          <ul className="space-y-3 text-sm">
            {nav.slice(0, 4).map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="transition-colors hover:text-[#0753a2]">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-xs font-extrabold uppercase tracking-[.14em] text-[#063d7a]">Get in touch</h4>
          <ul className="space-y-4 text-sm text-slate-600">
            {settings.address?.street && (
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0753a2]" />
                <span>
                  {settings.address.street}, {settings.address.city}, {settings.address.country}
                </span>
              </li>
            )}
            {settings.contactPhone && (
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-[#0753a2]" /> {settings.contactPhone}
              </li>
            )}
            {settings.contactEmail && (
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-[#0753a2]" /> {settings.contactEmail}
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="brand-gradient py-4">
        <div className="site-container flex flex-col items-center justify-between gap-2 text-xs text-blue-100 sm:flex-row">
          <p>© {new Date().getFullYear()} {settings.siteName}. All rights reserved.</p>
          <Link href="/refund-policy" className="transition hover:text-white hover:underline">
            Refund &amp; Cancellation Policy
          </Link>
        </div>
      </div>
    </footer>
  );
}
