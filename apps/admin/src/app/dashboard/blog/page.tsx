'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Loader2, Search, ArrowLeft } from 'lucide-react';
import ImagePicker from '@/components/image-picker';
import { PageHeading } from '@/components/page-heading';

export default function BlogPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['blog-posts'], queryFn: async () => { const r = await fetch('/api/blog'); if (!r.ok) throw new Error(); return r.json(); } });
  const [show, setShow] = useState(false);
  const [edit, setEdit] = useState<any>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [content, setContent] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [published, setPublished] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const mut = useMutation({
    mutationFn: async (d: any) => { const r = await fetch(edit ? `/api/blog/${edit._id}` : '/api/blog', { method: edit ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }); if (!r.ok) throw new Error(); return r.json(); },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['blog-posts'] }); setShow(false); setEdit(null); setTitle(''); setSlug(''); setContent(''); setExcerpt(''); setCoverImageUrl(''); setPublished(true); },
  });
  const del = useMutation({ mutationFn: async (id: string) => { await fetch(`/api/blog/${id}`, { method: 'DELETE' }); }, onSuccess: () => qc.invalidateQueries({ queryKey: ['blog-posts'] }) });

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('entry') === 'new') {
      setShow(true);
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, []);

  const filteredPosts = (data || []).filter((post: any) => {
    const matchesSearch = `${post.title} ${post.slug}`.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || (statusFilter === 'published' ? post.published : !post.published);
    return matchesSearch && matchesStatus;
  });

  return (
    <div>
      <PageHeading title="Blog posts" description="Write and publish travel updates, destination guides, and helpful customer information." actions={
        show
          ? <button onClick={() => { setShow(false); setEdit(null); }} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"><ArrowLeft className="h-4 w-4" /> Back to posts</button>
          : <button onClick={() => { setShow(true); setEdit(null); setTitle(''); setSlug(''); setContent(''); setExcerpt(''); setCoverImageUrl(''); setPublished(true); }} className="flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-800"><Plus className="h-4 w-4" /> New post</button>
      } />
      {show && <div className="mb-6 rounded-2xl border border-blue-100 bg-white p-6 shadow-lg shadow-blue-950/[.03]">
        <h2 className="mb-4 text-lg font-semibold">{edit ? 'Edit' : 'New'} Post</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div><label className="block text-sm font-medium mb-1">Title</label><input value={title} onChange={e => setTitle(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
          <div><label className="block text-sm font-medium mb-1">Slug</label><input value={slug} onChange={e => setSlug(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
        </div>
        <div className="mt-4"><label className="block text-sm font-medium mb-1">Excerpt</label><input value={excerpt} onChange={e => setExcerpt(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
        <div className="mt-4"><ImagePicker label="Cover Image" value={coverImageUrl} onChange={setCoverImageUrl} /></div>
        <div className="mt-4"><label className="block text-sm font-medium mb-1">Content</label><textarea value={content} onChange={e => setContent(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm" rows={6} /></div>
        <div className="mt-4 flex items-center gap-4"><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={published} onChange={e => setPublished(e.target.checked)} /> Published</label></div>
        <div className="mt-4 flex gap-2"><button onClick={() => mut.mutate({ title, slug, content, excerpt, coverImage: coverImageUrl ? { url: coverImageUrl, alt: title } : null, published, publishedAt: published ? new Date().toISOString() : undefined })} disabled={mut.isPending} className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50">{mut.isPending ? <Loader2 className="h-4 w-4 animate-spin inline" /> : null} {edit ? 'Update' : 'Publish'}</button><button onClick={() => { setShow(false); setEdit(null); }} className="rounded-lg border px-4 py-2 text-sm">Cancel</button></div>
      </div>}
      {!show && <>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <label className="relative min-w-[220px] flex-1 sm:max-w-sm"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search posts..." className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100" /></label>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700"><option value="all">All statuses</option><option value="published">Published</option><option value="draft">Draft</option></select>
        <span className="text-xs font-medium text-slate-500">{filteredPosts.length} entries</span>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead><tr className="border-b bg-muted/50"><th className="px-4 py-3 text-left font-medium">Post</th><th className="px-4 py-3 text-left font-medium">Status</th><th className="px-4 py-3 text-right font-medium">Actions</th></tr></thead>
          <tbody>{isLoading ? <tr><td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr> : !filteredPosts.length ? <tr><td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">No posts match this search.</td></tr> : filteredPosts.map((p: any) => <tr key={p._id} className="border-b last:border-0 hover:bg-muted/50"><td className="px-4 py-3 font-medium"><div className="flex items-center gap-3">{p.coverImage?.url && <img src={p.coverImage.url} alt="" className="h-10 w-14 rounded-md object-cover" />}<span>{p.title}</span></div></td><td className="px-4 py-3"><span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${p.published ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>{p.published ? 'Published' : 'Draft'}</span></td><td className="px-4 py-3 text-right"><button onClick={() => { setEdit(p); setTitle(p.title); setSlug(p.slug); setContent(p.content || ''); setExcerpt(p.excerpt || ''); setCoverImageUrl(p.coverImage?.url || ''); setPublished(p.published ?? true); setShow(true); }} className="rounded p-1.5 hover:bg-accent"><Pencil className="h-4 w-4" /></button><button onClick={() => del.mutate(p._id)} disabled={del.isPending} className="rounded p-1.5 hover:bg-accent text-red-600 disabled:opacity-50">{del.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-4 w-4" />}</button></td></tr>)}</tbody>
        </table>
      </div>
      </>}
    </div>
  );
}
