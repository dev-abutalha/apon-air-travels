'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import {
  Globe, Stamp, Briefcase, FileText, Mail, MessageSquare, HelpCircle, Users,
  ArrowRight, ArrowUpRight, Plus, Star, Inbox, BookOpenCheck, PlaneTakeoff, Settings2, FolderOpen, RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell,
} from 'recharts';

const CARD_COLORS = {
  countries: 'bg-emerald-500',
  visaTypes: 'bg-violet-500',
  services: 'bg-orange-500',
  blogs: 'bg-blue-500',
  enquiries: 'bg-rose-500',
  testimonials: 'bg-pink-500',
  faqs: 'bg-cyan-500',
  users: 'bg-amber-500',
};

const PIE_COLORS = ['#10b981', '#94a3b8'];

export default function DashboardHome() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => { const r = await fetch('/api/stats'); if (!r.ok) throw new Error(); return r.json(); },
  });

  const cards = [
    { label: 'Countries', key: 'countries', icon: Globe, href: '/dashboard/countries' },
    { label: 'Visa Types', key: 'visaTypes', icon: Stamp, href: '/dashboard/visa-types' },
    { label: 'Services', key: 'services', icon: Briefcase, href: '/dashboard/services' },
    { label: 'Blog Posts', key: 'blogs', icon: FileText, href: '/dashboard/blog' },
    { label: 'Enquiries', key: 'enquiries', icon: Mail, href: '/dashboard/messages' },
    { label: 'Testimonials', key: 'testimonials', icon: MessageSquare, href: '/dashboard/testimonials' },
    { label: 'FAQs', key: 'faqs', icon: HelpCircle, href: '/dashboard/faq' },
    { label: 'Users', key: 'users', icon: Users, href: '/dashboard/users' },
  ];

  const quickLinks = [
    { title: 'Destinations', description: 'Add country pages, fees, and requirements', href: '/dashboard/countries?entry=new', icon: Globe, tone: 'bg-emerald-50 text-emerald-700' },
    { title: 'Visa types', description: 'Create visa entries and processing details', href: '/dashboard/visa-types?entry=new', icon: Stamp, tone: 'bg-violet-50 text-violet-700' },
    { title: 'Services', description: 'Add or update travel services', href: '/dashboard/services?entry=new', icon: Briefcase, tone: 'bg-orange-50 text-orange-700' },
    { title: 'Blog & guides', description: 'Write and publish a new article', href: '/dashboard/blog?entry=new', icon: BookOpenCheck, tone: 'bg-blue-50 text-blue-700' },
    { title: 'Gallery', description: 'Create a photo album', href: '/dashboard/gallery?entry=new', icon: FolderOpen, tone: 'bg-pink-50 text-pink-700' },
    { title: 'Testimonials', description: 'Manage client reviews and ratings', href: '/dashboard/testimonials', icon: MessageSquare, tone: 'bg-amber-50 text-amber-700' },
    { title: 'FAQs', description: 'Edit visitor questions and answers', href: '/dashboard/faq', icon: HelpCircle, tone: 'bg-cyan-50 text-cyan-700' },
    { title: 'Customer inbox', description: 'Read and follow up on enquiries', href: '/dashboard/messages', icon: Mail, tone: 'bg-rose-50 text-rose-700' },
    { title: 'Media library', description: 'Upload and reuse website images', href: '/dashboard/media', icon: FolderOpen, tone: 'bg-indigo-50 text-indigo-700' },
    { title: 'Team members', description: 'Manage staff accounts and roles', href: '/dashboard/users', icon: Users, tone: 'bg-teal-50 text-teal-700' },
    { title: 'Website settings', description: 'Control branding and navigation', href: '/dashboard/settings', icon: Settings2, tone: 'bg-slate-100 text-slate-700' },
  ];

  const fmtDate = (d: string) =>
    new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#101e35] via-[#123f78] to-[#1761a6] p-6 text-white shadow-lg shadow-blue-950/10 sm:p-8">
        <div className="absolute -right-10 -top-24 h-64 w-64 rounded-full border-[34px] border-white/[.07]" />
        <div className="absolute bottom-[-110px] right-40 h-56 w-56 rounded-full bg-cyan-300/10 blur-2xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-5">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[.15em] text-blue-100"><PlaneTakeoff className="h-3.5 w-3.5" /> Operations overview</span>
            <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">Welcome to your workspace</h2>
            <p className="mt-2 text-sm leading-6 text-blue-100">Manage destination information, keep your travel content current, and stay on top of customer enquiries.</p>
          </div>
          <div className="relative flex flex-wrap gap-2">
            <Link href="/dashboard/countries?entry=new" className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-blue-900 transition hover:bg-blue-50"><Plus className="h-4 w-4" /> Add destination</Link>
            <Link href="/dashboard/messages" className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/15"><Mail className="h-4 w-4" /> View inbox</Link>
          </div>
        </div>
      </section>

      {isError && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">The overview data could not load. Use “Refresh overview” to try again.</div>}

      <section>
        <div className="mb-4 flex items-end justify-between gap-4">
          <div><h2 className="text-base font-bold text-slate-900">Workspace shortcuts</h2><p className="mt-1 text-xs text-slate-500">Open an entry area to add or update website information.</p></div>
          <span className="hidden text-xs font-medium text-slate-400 sm:block">11 management areas</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {quickLinks.map(({ title, description, href, icon: Icon, tone }) => (
            <Link key={title} href={href} className="group flex min-h-28 items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tone}`}><Icon className="h-[18px] w-[18px]" /></span>
              <span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2 text-sm font-semibold text-slate-900">{title}<ArrowUpRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:text-blue-700" /></span><span className="mt-1 block text-xs leading-5 text-slate-500">{description}</span></span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-base font-bold text-slate-900">At a glance</h2><p className="mt-1 text-xs text-slate-500">A summary of your current content and team activity.</p></div><button onClick={() => refetch()} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"><RefreshCw className="h-3.5 w-3.5" /> Refresh overview</button></div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.key}
              href={c.href}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{c.label}</p>
                  <p className="mt-1 text-3xl font-bold">
                    {isLoading ? <span className="inline-block h-8 w-12 animate-pulse rounded bg-muted" /> : isError ? '—' : (data?.[c.key] ?? 0)}
                  </p>
                </div>
                <div className={`rounded-lg p-3 ${CARD_COLORS[c.key as keyof typeof CARD_COLORS]}`}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1 text-xs font-medium text-muted-foreground opacity-0 transition group-hover:opacity-100">
                View all <ArrowRight className="h-3 w-3" />
              </div>
            </Link>
          );
        })}
      </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-semibold">Visa Types by Country</h2>
              <p className="text-xs text-muted-foreground">Number of visa categories per destination</p>
            </div>
          </div>
          {isLoading ? (
            <div className="h-64 animate-pulse rounded-lg bg-muted" />
          ) : (data?.visaTypesByCountry?.length ?? 0) ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.visaTypesByCountry} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} interval={0} angle={-15} textAnchor="end" height={50} />
                  <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                  <Tooltip cursor={{ fill: '#f1f5f9' }} />
                  <Bar dataKey="count" name="Visa Types" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">No data</div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold">Content Status</h2>
          <p className="text-xs text-muted-foreground">Published vs draft content</p>
          <div className="mt-4 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data?.contentStatus || []}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {(data?.contentStatus || []).map((_: any, i: number) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-center gap-6 text-sm">
            {(data?.contentStatus || []).map((s: any, i: number) => (
              <div key={s.name} className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                <span className="text-muted-foreground">{s.name}</span>
                <span className="font-semibold">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b p-4">
            <div>
              <h2 className="font-semibold">Recent Enquiries</h2>
              <p className="text-xs text-muted-foreground">Latest messages from visitors</p>
            </div>
            {data?.unreadMessages > 0 && (
              <span className="flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-600">
                <Inbox className="h-3 w-3" /> {data.unreadMessages} new
              </span>
            )}
          </div>
          <div>
            {isLoading ? (
              <div className="space-y-3 p-4">
                {[0, 1, 2].map((i) => <div key={i} className="h-12 animate-pulse rounded-lg bg-muted" />)}
              </div>
            ) : (data?.recentEnquiries?.length ?? 0) ? (
              data.recentEnquiries.map((e: any) => (
                <div key={e._id} className="flex items-start justify-between border-b last:border-0 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{e.name} <span className="font-normal text-muted-foreground">· {e.subject}</span></p>
                    <p className="truncate text-xs text-muted-foreground">{e.email}</p>
                  </div>
                  <div className="ml-3 flex shrink-0 items-center gap-2">
                    <span className="text-xs text-muted-foreground">{fmtDate(e.createdAt)}</span>
                    {e.status === 'new' && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">New</span>}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-sm text-muted-foreground">No enquiries yet</div>
            )}
          </div>
          <Link href="/dashboard/messages" className="block border-t p-3 text-center text-sm font-medium text-primary hover:bg-accent">
            View all enquiries
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b p-4">
            <div>
              <h2 className="font-semibold">Recent Testimonials</h2>
              <p className="text-xs text-muted-foreground">Latest client feedback</p>
            </div>
          </div>
          <div>
            {isLoading ? (
              <div className="space-y-3 p-4">
                {[0, 1, 2].map((i) => <div key={i} className="h-12 animate-pulse rounded-lg bg-muted" />)}
              </div>
            ) : (data?.recentTestimonials?.length ?? 0) ? (
              data.recentTestimonials.map((t: any) => (
                <div key={t._id} className="border-b last:border-0 px-4 py-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">{t.name}</p>
                    <div className="flex gap-0.5">
                      {Array.from({ length: t.rating || 5 }).map((_, i) => (
                        <Star key={i} className="h-3 w-3 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{t.comment}</p>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-sm text-muted-foreground">No testimonials yet</div>
            )}
          </div>
          <Link href="/dashboard/testimonials" className="block border-t p-3 text-center text-sm font-medium text-primary hover:bg-accent">
            View all testimonials
          </Link>
        </div>
      </div>
    </div>
  );
}
