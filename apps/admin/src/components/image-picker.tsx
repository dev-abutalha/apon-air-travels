'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { ImagePlus, Upload, X, Trash2, Eye, Check } from 'lucide-react';
import { useToast } from '@/components/toaster';

interface Props {
  label: string;
  value: string;
  onChange: (url: string) => void;
}

export default function ImagePicker({ label, value, onChange }: Props) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const { data } = useQuery({
    queryKey: ['media'],
    queryFn: async () => {
      const r = await fetch('/api/media');
      if (!r.ok) throw new Error();
      return r.json();
    },
    enabled: open,
  });

  const upload = useMutation({
    mutationFn: async (file: File) => {
      const fd = new FormData();
      fd.append('file', file);
      const r = await fetch('/api/media/upload', { method: 'POST', body: fd });
      if (!r.ok) throw new Error();
      return r.json();
    },
    onSuccess: (m: any) => {
      qc.invalidateQueries({ queryKey: ['media'] });
      onChange(m.url);
      setOpen(false);
      toast('Image uploaded successfully');
    },
    onError: () => {
      toast('Upload failed', 'error');
    },
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const r = await fetch(`/api/media/${id}`, { method: 'DELETE' });
      if (!r.ok) throw new Error();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['media'] });
      toast('Image deleted');
    },
    onError: () => {
      toast('Failed to delete image', 'error');
    },
  });

  const pick = (url: string) => {
    onChange(url);
    setOpen(false);
  };

  return (
    <div>
      <label className="mb-1 block text-sm font-medium">{label}</label>
      <div className="grid gap-4 rounded-xl border bg-white p-4 sm:grid-cols-[180px_1fr]">
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg border bg-slate-50">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt={`${label} preview`} className="h-full w-full object-contain" />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
              <ImagePlus className="h-7 w-7" />
              <span className="text-xs">No image selected</span>
            </div>
          )}
          {value && (
            <button type="button" onClick={() => setPreviewOpen(true)} className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 rounded-lg bg-slate-950/80 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-slate-950">
              <Eye className="h-3.5 w-3.5" /> Preview
            </button>
          )}
        </div>
        <div className="min-w-0">
          <p className="mb-1 text-sm font-semibold text-slate-800">{value ? 'Current image' : 'Choose an image'}</p>
          <p className="mb-3 break-all text-xs text-slate-500">{value || 'Upload a new image or select one from your media library.'}</p>
          <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://... or /uploads/..."
            className="w-full rounded-lg border px-3 py-2 text-sm"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground"
            >
              Choose from Media
            </button>
            <button
              type="button"
              onClick={() => input.current?.click()}
              disabled={upload.isPending}
              className="rounded-lg border px-3 py-1.5 text-xs font-medium disabled:opacity-50"
            >
              <Upload className="mr-1 inline h-3 w-3" />
              {upload.isPending ? 'Uploading...' : 'Upload'}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="rounded-lg border px-3 py-1.5 text-xs font-medium text-red-600"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>
      <input
        type="file"
        ref={input}
        accept="image/avif,image/gif,image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) upload.mutate(file);
          e.target.value = '';
        }}
      />

      {previewOpen && value && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/75 p-4" onClick={() => setPreviewOpen(false)}>
          <div className="w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b px-5 py-4">
              <div className="min-w-0">
                <p className="font-semibold text-slate-900">{label} preview</p>
                <p className="truncate text-xs text-slate-500">{value}</p>
              </div>
              <button type="button" onClick={() => setPreviewOpen(false)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Close image preview">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex max-h-[75vh] items-center justify-center bg-slate-100 p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={value} alt={`${label} full preview`} className="max-h-[70vh] max-w-full object-contain" />
            </div>
            <div className="flex items-center gap-2 border-t px-5 py-3 text-xs text-emerald-700">
              <Check className="h-4 w-4" /> This image is selected for this entry.
            </div>
          </div>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setOpen(false)}>
          <div className="max-h-[80vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Choose Image</h3>
              <button onClick={() => setOpen(false)} className="rounded p-1.5 hover:bg-gray-100">
                <X className="h-4 w-4" />
              </button>
            </div>
            {!data?.length ? (
              <div className="p-8 text-center text-sm text-gray-500">Media library is empty. Upload an image first.</div>
            ) : (
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {data.map((m: any) => (
                  <div key={m._id} className={`group relative overflow-hidden rounded-lg border bg-muted transition ${value === m.url ? 'ring-2 ring-blue-600' : 'hover:ring-2 hover:ring-blue-300'}`}>
                    <button
                      type="button"
                      onClick={() => pick(m.url)}
                      className="aspect-square block w-full"
                      title="Select image"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={m.url} alt={m.alt || ''} className="h-full w-full object-cover" />
                    </button>
                    {value === m.url && (
                      <span className="absolute left-1 top-1 rounded-full bg-blue-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        Selected
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => del.mutate(m._id)}
                      disabled={del.isPending}
                      className="absolute bottom-1 right-1 flex h-7 w-7 items-center justify-center rounded-md bg-red-600 text-white opacity-0 transition-opacity hover:bg-red-700 group-hover:opacity-100 disabled:opacity-50"
                      title="Delete image"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
