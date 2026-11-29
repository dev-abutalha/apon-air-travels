'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Eye, ImagePlus, Loader2, Trash2, Upload, X } from 'lucide-react';
import { useToast } from '@/components/toaster';

interface Props {
  label: string;
  value: string;
  onChange: (url: string) => void;
}

const ACCEPT = 'image/avif,image/gif,image/jpeg,image/png,image/webp';

export default function ImagePicker({ label, value, onChange }: Props) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [justUploaded, setJustUploaded] = useState(false);

  const displayUrl = localPreview || value;

  const { data } = useQuery({
    queryKey: ['media'],
    queryFn: async () => {
      const r = await fetch('/api/media');
      if (!r.ok) throw new Error();
      return r.json();
    },
    enabled: open,
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const r = await fetch(`/api/media/${id}`, { method: 'DELETE' });
      if (!r.ok) throw new Error();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['media'], refetchType: 'all' });
      toast('Image deleted');
    },
    onError: () => {
      toast('Failed to delete image', 'error');
    },
  });

  useEffect(() => {
    if (!justUploaded) return;
    const timer = window.setTimeout(() => setJustUploaded(false), 2500);
    return () => window.clearTimeout(timer);
  }, [justUploaded]);

  const uploadFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast('Please choose an image file', 'error');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast('Image must be 10 MB or smaller', 'error');
      return;
    }

    const preview = URL.createObjectURL(file);
    setLocalPreview(preview);
    setUploading(true);
    setJustUploaded(false);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const response = await fetch('/api/media/upload', { method: 'POST', body: fd });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error || 'Upload failed');
      }
      const media = await response.json();
      onChange(media.url);
      qc.invalidateQueries({ queryKey: ['media'], refetchType: 'all' });
      setJustUploaded(true);
      toast('Image uploaded successfully');
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
      setLocalPreview(null);
      URL.revokeObjectURL(preview);
    }
  };

  const pick = (url: string) => {
    onChange(url);
    setOpen(false);
  };

  return (
    <div>
      <label className="mb-1 block text-sm font-medium">{label}</label>
      <div className="grid gap-4 rounded-xl border bg-white p-4 sm:grid-cols-[200px_1fr]">
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            const file = event.dataTransfer.files?.[0];
            if (file) uploadFile(file);
          }}
          onClick={() => !uploading && input.current?.click()}
          className={`group relative aspect-[4/3] cursor-pointer overflow-hidden rounded-lg border-2 border-dashed bg-slate-50 transition ${
            dragging ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-blue-300'
          }`}
        >
          {displayUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={displayUrl}
              alt={`${label} preview`}
              className={`h-full w-full object-contain transition ${uploading ? 'opacity-60' : ''}`}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 px-3 text-center text-slate-400">
              <ImagePlus className="h-7 w-7" />
              <span className="text-xs font-medium">Drop an image or click to upload</span>
            </div>
          )}

          {uploading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-950/50 text-white">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span className="text-[11px] font-medium">Uploading…</span>
            </div>
          )}

          {!uploading && displayUrl && (
            <div className="absolute inset-0 flex items-end justify-between gap-2 bg-gradient-to-t from-slate-950/60 to-transparent p-2 opacity-0 transition-opacity group-hover:opacity-100">
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  setPreviewOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/90 px-2.5 py-1.5 text-xs font-medium text-slate-800 hover:bg-white"
              >
                <Eye className="h-3.5 w-3.5" /> Preview
              </button>
              <span className="rounded-lg bg-white/90 px-2 py-1 text-[10px] font-semibold text-slate-700">
                Click to replace
              </span>
            </div>
          )}

          {justUploaded && !uploading && (
            <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold text-white shadow">
              <CheckCircle2 className="h-3 w-3" /> Uploaded
            </span>
          )}
        </div>

        <div className="min-w-0">
          <p className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-slate-800">
            {uploading ? 'Uploading image…' : value ? 'Current image' : 'Choose an image'}
            {justUploaded && !uploading && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
          </p>
          <p className="mb-3 break-all text-xs text-slate-500">
            {value || 'Upload a new image, drag & drop a file, or pick one from your media library.'}
          </p>
          <input
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="https://... or /uploads/..."
            className="w-full rounded-lg border px-3 py-2 text-sm"
          />
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90"
            >
              Choose from Media
            </button>
            <button
              type="button"
              onClick={() => input.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-accent disabled:opacity-50"
            >
              <Upload className="h-3 w-3" /> {uploading ? 'Uploading…' : value ? 'Replace' : 'Upload'}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                disabled={uploading}
                className="rounded-lg border px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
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
        accept={ACCEPT}
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) uploadFile(file);
          event.target.value = '';
        }}
      />

      {previewOpen && value && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/75 p-4" onClick={() => setPreviewOpen(false)}>
          <div className="w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(event) => event.stopPropagation()}>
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
              <CheckCircle2 className="h-4 w-4" /> This image is selected for this entry.
            </div>
          </div>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setOpen(false)}>
          <div className="max-h-[80vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-5 shadow-xl" onClick={(event) => event.stopPropagation()}>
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
                {data.map((item: any) => (
                  <div key={item._id} className={`group relative overflow-hidden rounded-lg border bg-muted transition ${value === item.url ? 'ring-2 ring-blue-600' : 'hover:ring-2 hover:ring-blue-300'}`}>
                    <button type="button" onClick={() => pick(item.url)} className="aspect-square block w-full" title="Select image">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.url} alt={item.alt || ''} className="h-full w-full object-cover" />
                    </button>
                    {value === item.url && (
                      <span className="absolute left-1 top-1 rounded-full bg-blue-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">Selected</span>
                    )}
                    <button
                      type="button"
                      onClick={() => del.mutate(item._id)}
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
