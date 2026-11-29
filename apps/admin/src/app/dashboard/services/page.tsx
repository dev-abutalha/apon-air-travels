'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Loader2, Search, ArrowLeft } from 'lucide-react';
import ImagePicker from '@/components/image-picker';
import { PageHeading } from '@/components/page-heading';

export default function ServicesPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['services'],
    queryFn: async () => {
      const r = await fetch('/api/services');
      if (!r.ok) throw new Error();
      return r.json();
    },
  });
  const [show, setShow] = useState(false);
  const [edit, setEdit] = useState<any>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [icon, setIcon] = useState('Globe');
  const [features, setFeatures] = useState('');
  const [ctaLabel, setCtaLabel] = useState('');
  const [ctaHref, setCtaHref] = useState('');
  const [published, setPublished] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const reset = () => {
    setShow(false); setEdit(null); setTitle(''); setSlug(''); setDescription(''); setImageUrl('');
    setIcon('Globe'); setFeatures(''); setCtaLabel(''); setCtaHref(''); setPublished(true);
  };

  const mut = useMutation({
    mutationFn: async (d: any) => {
      const r = await fetch(edit ? `/api/services/${edit._id}` : '/api/services', {
        method: edit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(d),
      });
      if (!r.ok) throw new Error();
      return r.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['services'] }); reset(); },
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const r = await fetch(`/api/services/${id}`, { method: 'DELETE' });
      if (!r.ok) throw new Error();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['services'] }),
  });

  const openEdit = (s: any) => {
    setEdit(s);
    setTitle(s.title); setSlug(s.slug); setDescription(s.description || '');
    setImageUrl(s.image?.url || '');
    setIcon(s.icon || 'Globe'); setFeatures((s.features || []).join('\n'));
    setCtaLabel(s.cta?.label || ''); setCtaHref(s.cta?.href || '');
    setPublished(s.published ?? true);
    setShow(true);
  };

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('entry') === 'new') {
      setShow(true);
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, []);

  const inputClass = 'w-full rounded-lg border px-3 py-2 text-sm';
  const filteredServices = (data || []).filter((service: any) => {
    const matchesSearch = `${service.title} ${service.slug}`.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || (statusFilter === 'published' ? service.published : !service.published);
    return matchesSearch && matchesStatus;
  });

  return (
    <div>
      <PageHeading title="Services" description="Maintain the travel services, details, and calls to action shown on your website." actions={
        show
          ? <button onClick={reset} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"><ArrowLeft className="h-4 w-4" /> Back to services</button>
          : <button onClick={() => { reset(); setShow(true); }} className="flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-800"><Plus className="h-4 w-4" /> Add Service</button>
      } />

      {show && (
        <div className="mb-6 rounded-2xl border border-blue-100 bg-white p-6 shadow-lg shadow-blue-950/[.03]">
          <h2 className="mb-4 text-lg font-semibold">{edit ? 'Edit' : 'Add'} Service</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div><label className="block text-sm font-medium mb-1">Title</label><input value={title} onChange={e => setTitle(e.target.value)} className={inputClass} /></div>
            <div><label className="block text-sm font-medium mb-1">Slug</label><input value={slug} onChange={e => setSlug(e.target.value)} className={inputClass} /></div>
            <div className="sm:col-span-2"><label className="block text-sm font-medium mb-1">Description</label><textarea value={description} onChange={e => setDescription(e.target.value)} className={inputClass} rows={2} /></div>
            <div className="sm:col-span-2"><ImagePicker label="Service Image" value={imageUrl} onChange={setImageUrl} /></div>
            <div><label className="block text-sm font-medium mb-1">Icon (lucide name)</label><input value={icon} onChange={e => setIcon(e.target.value)} className={inputClass} placeholder="Globe, GraduationCap, Briefcase..." /></div>
            <div className="sm:col-span-2"><label className="block text-sm font-medium mb-1">Features (one per line)</label><textarea value={features} onChange={e => setFeatures(e.target.value)} className={inputClass} rows={3} /></div>
            <div><label className="block text-sm font-medium mb-1">CTA Label</label><input value={ctaLabel} onChange={e => setCtaLabel(e.target.value)} className={inputClass} /></div>
            <div><label className="block text-sm font-medium mb-1">CTA Href</label><input value={ctaHref} onChange={e => setCtaHref(e.target.value)} className={inputClass} /></div>
            <div><label className="block text-sm font-medium mb-1">Published</label><select value={published ? 'true' : 'false'} onChange={e => setPublished(e.target.value === 'true')} className={inputClass}><option value="true">Yes</option><option value="false">No</option></select></div>
            <div><label className="block text-sm font-medium mb-1">Order</label><input type="number" value={edit?.order ?? 0} onChange={e => setEdit({ ...edit, order: Number(e.target.value) })} className={inputClass} /></div>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              onClick={() => mut.mutate({
                title, slug, description, icon,
                image: imageUrl ? { url: imageUrl, alt: title } : null,
                features: features.split('\n').map(s => s.trim()).filter(Boolean),
                cta: ctaLabel && ctaHref ? { label: ctaLabel, href: ctaHref } : undefined,
                published, order: edit?.order ?? 0,
              })}
              disabled={mut.isPending}
              className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50"
            >
              {mut.isPending ? <Loader2 className="h-4 w-4 animate-spin inline" /> : null} {edit ? 'Update' : 'Create'}
            </button>
            <button onClick={reset} className="rounded-lg border px-4 py-2 text-sm">Cancel</button>
          </div>
        </div>
      )}

      {!show && <>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <label className="relative min-w-[220px] flex-1 sm:max-w-sm"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search services..." className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100" /></label>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700"><option value="all">All statuses</option><option value="published">Published</option><option value="draft">Draft</option></select>
        <span className="text-xs font-medium text-slate-500">{filteredServices.length} entries</span>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Service</th>
              <th className="px-4 py-3 text-left font-medium">Slug</th>
              <th className="px-4 py-3 text-left font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr>
            ) : !filteredServices.length ? (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">No services match this search.</td></tr>
            ) : filteredServices.map((s: any) => (
              <tr key={s._id} className="border-b last:border-0 hover:bg-muted/50">
                <td className="px-4 py-3 font-medium"><div className="flex items-center gap-3">{s.image?.url && <img src={s.image.url} alt="" className="h-10 w-14 rounded-md object-cover" />}<span>{s.title}</span></div></td>
                <td className="px-4 py-3 text-muted-foreground">{s.slug}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${s.published ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>
                    {s.published ? 'Published' : 'Draft'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => openEdit(s)} className="rounded p-1.5 hover:bg-accent"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => del.mutate(s._id)} disabled={del.isPending} className="rounded p-1.5 text-red-600 hover:bg-accent disabled:opacity-50">
                    {del.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </>}
    </div>
  );
}
