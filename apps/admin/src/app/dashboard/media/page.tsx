'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Upload, Trash2, Copy, Loader2, X, ExternalLink, ImagePlus, AlertCircle } from 'lucide-react';
import { useState, useRef } from 'react';
import { PageHeading } from '@/components/page-heading';
import { useToast } from '@/components/toaster';

interface PendingUpload {
  id: string;
  preview: string;
  name: string;
  status: 'uploading' | 'error';
  error?: string;
}

export default function MediaPage() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [uploads, setUploads] = useState<PendingUpload[]>([]);
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState<any>(null);
  const { data } = useQuery({ queryKey: ['media'], queryFn: async () => { const r = await fetch('/api/media'); if (!r.ok) throw new Error(); return r.json(); } });
  const del = useMutation({
    mutationFn: async (id: string) => { await fetch(`/api/media/${id}`, { method: 'DELETE' }); },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['media'], refetchType: 'all' }); setPreview(null); },
  });

  const removeUpload = (id: string) => {
    setUploads((current) => {
      const item = current.find((entry) => entry.id === id);
      if (item) URL.revokeObjectURL(item.preview);
      return current.filter((entry) => entry.id !== id);
    });
  };

  const uploadFiles = async (files: FileList | File[]) => {
    const images = Array.from(files).filter((file) => file.type.startsWith('image/'));
    if (!images.length) {
      toast('Please choose image files', 'error');
      return;
    }

    const items: PendingUpload[] = images.map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      preview: URL.createObjectURL(file),
      name: file.name,
      status: 'uploading',
    }));
    setUploads((current) => [...current, ...items]);

    let uploaded = 0;
    await Promise.all(
      images.map(async (file, index) => {
        const item = items[index];
        try {
          const fd = new FormData();
          fd.append('file', file);
          const response = await fetch('/api/media/upload', { method: 'POST', body: fd });
          if (!response.ok) {
            const body = await response.json().catch(() => null);
            throw new Error(body?.error || 'Upload failed');
          }
          uploaded += 1;
          setUploads((current) => current.filter((entry) => entry.id !== item.id));
          URL.revokeObjectURL(item.preview);
          qc.invalidateQueries({ queryKey: ['media'], refetchType: 'all' });
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Upload failed';
          setUploads((current) =>
            current.map((entry) =>
              entry.id === item.id ? { ...entry, status: 'error', error: message } : entry,
            ),
          );
          toast(`${file.name}: ${message}`, 'error');
        }
      }),
    );

    if (uploaded) toast(`${uploaded} ${uploaded === 1 ? 'image' : 'images'} uploaded`);
  };

  const uploading = uploads.some((item) => item.status === 'uploading');

  return (
    <div>
      <PageHeading title="Media library" description="Upload, preview, and reuse your website images from one shared library." actions={
        <div><input type="file" ref={input} onChange={(event) => { if (event.target.files?.length) uploadFiles(event.target.files); event.target.value = ''; }} className="hidden" accept="image/avif,image/gif,image/jpeg,image/png,image/webp" multiple /><button onClick={() => input.current?.click()} disabled={uploading} className="flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-800 disabled:opacity-50"><Upload className="h-4 w-4" /> {uploading ? 'Uploading...' : 'Upload images'}</button></div>
      } />

      <div
        role="button"
        tabIndex={0}
        onClick={() => input.current?.click()}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') input.current?.click();
        }}
        onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => { event.preventDefault(); setDragging(false); uploadFiles(event.dataTransfer.files); }}
        className={`mb-6 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-8 text-center transition ${
          dragging ? 'border-blue-500 bg-blue-50' : 'border-slate-300 bg-slate-50 hover:border-blue-400 hover:bg-blue-50/50'
        }`}
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 text-blue-700">
          {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
        </span>
        <p className="text-sm font-semibold text-slate-800">{uploading ? 'Uploading images…' : 'Drag & drop images here'}</p>
        <p className="text-xs text-slate-500">or click to browse — you can select multiple images at once (JPG, PNG, WebP, GIF, AVIF · max 10 MB each)</p>
      </div>

      {!data?.length && !uploads.length ? <div className="rounded-xl border bg-card p-12 text-center text-muted-foreground">No media yet</div> : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {uploads.map((item) => (
            <div key={item.id} className="group relative overflow-hidden rounded-xl border bg-card">
              <div className="aspect-square bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.preview} alt={item.name} className="h-full w-full object-cover" />
              </div>
              <div className={`absolute inset-0 flex flex-col items-center justify-center gap-2 p-2 text-center text-white ${item.status === 'error' ? 'bg-red-950/70' : 'bg-slate-950/60'}`}>
                {item.status === 'uploading' ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span className="w-full truncate text-[10px] font-medium">{item.name}</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-5 w-5" />
                    <span className="line-clamp-2 text-[10px] font-medium">{item.error}</span>
                  </>
                )}
                <button onClick={() => removeUpload(item.id)} className="rounded-md bg-white/90 p-1 text-slate-700 hover:bg-white" title={item.status === 'error' ? 'Dismiss' : 'Cancel'}>
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}

          {data?.map((m: any) => <div key={m._id} className="group relative cursor-pointer overflow-hidden rounded-xl border bg-card" onClick={() => setPreview(m)}>
            <div className="aspect-square bg-muted"><img src={m.url} alt={m.alt || ''} className="h-full w-full object-cover transition group-hover:scale-105" /></div>
            <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
              <button onClick={(e) => { e.stopPropagation(); setPreview(m); }} className="rounded-lg bg-white/90 p-2 text-gray-700 hover:bg-white" title="Preview"><ExternalLink className="h-4 w-4" /></button>
              <button onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(m.url); toast('URL copied'); }} className="rounded-lg bg-white/90 p-2 text-gray-700 hover:bg-white" title="Copy URL"><Copy className="h-4 w-4" /></button>
              <button onClick={(e) => { e.stopPropagation(); del.mutate(m._id); }} disabled={del.isPending} className="rounded-lg bg-white/90 p-2 text-red-600 hover:bg-white disabled:opacity-50" title="Delete">{del.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}</button>
            </div>
          </div>)}
        </div>
      )}

      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setPreview(null)}>
          <div className="max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-xl bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b p-4">
              <div className="min-w-0">
                <p className="truncate font-semibold text-gray-900">{preview.filename}</p>
                <p className="text-xs text-gray-500">{preview.mimeType} · {Math.round(preview.size / 1024)} KB</p>
              </div>
              <button onClick={() => setPreview(null)} className="rounded p-1.5 hover:bg-gray-100"><X className="h-5 w-5" /></button>
            </div>
            <div className="flex max-h-[65vh] items-center justify-center bg-black/5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview.url} alt={preview.alt || ''} className="max-h-[65vh] w-full object-contain" />
            </div>
            <div className="flex items-center gap-2 border-t p-4">
              <button onClick={() => { navigator.clipboard.writeText(preview.url); toast('URL copied'); }} className="flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium hover:bg-accent"><Copy className="h-4 w-4" /> Copy URL</button>
              <a href={preview.url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium hover:bg-accent"><ExternalLink className="h-4 w-4" /> Open</a>
              <button onClick={() => del.mutate(preview._id)} disabled={del.isPending} className="ml-auto flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"><Trash2 className="h-4 w-4" /> Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
