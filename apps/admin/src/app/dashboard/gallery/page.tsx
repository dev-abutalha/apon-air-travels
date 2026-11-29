'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Loader2, ArrowLeft } from 'lucide-react';
import ImagePicker from '@/components/image-picker';
import { PageHeading } from '@/components/page-heading';

export default function GalleryPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['gallery-albums'],
    queryFn: async () => {
      const r = await fetch('/api/gallery');
      if (!r.ok) throw new Error();
      return r.json();
    },
  });
  const [show, setShow] = useState(false);
  const [edit, setEdit] = useState<any>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [published, setPublished] = useState(true);

  const mut = useMutation({
    mutationFn: async (d: any) => {
      const r = await fetch(edit ? `/api/gallery/${edit._id}` : '/api/gallery', {
        method: edit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(d),
      });
      if (!r.ok) throw new Error();
      return r.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['gallery-albums'] });
      reset();
    },
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const r = await fetch(`/api/gallery/${id}`, { method: 'DELETE' });
      if (!r.ok) throw new Error();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['gallery-albums'] }),
  });

  const reset = () => {
    setShow(false);
    setEdit(null);
    setTitle('');
    setSlug('');
    setDescription('');
    setImageUrls([]);
    setPublished(true);
  };

  const openNew = () => {
    reset();
    setShow(true);
  };

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('entry') === 'new') {
      setEdit(null);
      setTitle('');
      setSlug('');
      setDescription('');
      setImageUrls([]);
      setPublished(true);
      setShow(true);
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, []);

  const openEdit = (a: any) => {
    setEdit(a);
    setTitle(a.title);
    setSlug(a.slug);
    setDescription(a.description || '');
    setImageUrls((a.images || []).map((i: any) => i.url));
    setPublished(a.published ?? true);
    setShow(true);
  };

  return (
    <div>
      <PageHeading title="Gallery" description="Build photo albums and choose the cover image visitors see on the public website." actions={
        show
          ? <button onClick={reset} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"><ArrowLeft className="h-4 w-4" /> Back to gallery</button>
          : <button onClick={openNew} className="flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-800"><Plus className="h-4 w-4" /> New Album</button>
      } />

      {show && (
        <div className="mb-6 rounded-2xl border border-blue-100 bg-white p-6 shadow-lg shadow-blue-950/[.03]">
          <h2 className="mb-4 text-lg font-semibold">{edit ? 'Edit' : 'New'} Album</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div><label className="block text-sm font-medium mb-1">Title</label><input value={title} onChange={e => setTitle(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
            <div><label className="block text-sm font-medium mb-1">Slug</label><input value={slug} onChange={e => setSlug(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
            <div className="sm:col-span-2"><label className="block text-sm font-medium mb-1">Description</label><input value={description} onChange={e => setDescription(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
            <div className="sm:col-span-2">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <label className="block text-sm font-medium">Album images</label>
                  <p className="mt-1 text-xs text-muted-foreground">Upload or choose each image. The first image is used as the cover.</p>
                </div>
                <button type="button" onClick={() => setImageUrls((urls) => [...urls, ''])} className="flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium hover:bg-accent">
                  <Plus className="h-3.5 w-3.5" /> Add image
                </button>
              </div>
              <div className="space-y-3">
                {imageUrls.map((url, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="min-w-0 flex-1"><ImagePicker label={`Album image ${index + 1}`} value={url} onChange={(value) => setImageUrls((urls) => urls.map((item, itemIndex) => itemIndex === index ? value : item))} /></div>
                    <button type="button" onClick={() => setImageUrls((urls) => urls.filter((_, itemIndex) => itemIndex !== index))} className="mt-7 rounded-lg border p-2 text-red-600 hover:bg-red-50" title="Remove image"><Trash2 className="h-4 w-4" /></button>
                  </div>
                ))}
                {!imageUrls.length && <div className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No images added yet.</div>}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Published</label>
              <select value={published ? 'true' : 'false'} onChange={e => setPublished(e.target.value === 'true')} className="w-full rounded-lg border px-3 py-2 text-sm">
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              onClick={() => mut.mutate({
                title,
                slug,
                description,
                published,
                images: imageUrls.map((url) => url.trim()).filter(Boolean).map((url) => ({ url })),
                coverImage: imageUrls.map((url) => url.trim()).filter(Boolean)[0]
                  ? { url: imageUrls.map((url) => url.trim()).filter(Boolean)[0] }
                  : null,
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

      {!show && <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        {isLoading ? (
          <p className="p-8 text-center text-muted-foreground">Loading...</p>
        ) : !data?.length ? (
          <p className="p-8 text-center text-muted-foreground">No albums yet</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.map((a: any) => (
              <div key={a._id} className="rounded-xl border bg-white p-4 shadow-sm">
                <div className="aspect-video overflow-hidden rounded-lg bg-gray-100">
                  {a.coverImage?.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={a.coverImage.url} alt={a.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-3xl">📷</div>
                  )}
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{a.title}</h3>
                    <p className="text-xs text-muted-foreground">{a.images?.length || 0} images · {a.published ? 'Published' : 'Draft'}</p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(a)} className="rounded p-1.5 hover:bg-accent"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => del.mutate(a._id)} disabled={del.isPending} className="rounded p-1.5 text-red-600 hover:bg-accent disabled:opacity-50">
                      {del.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>}
    </div>
  );
}
