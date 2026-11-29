'use client';

import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  ImagePlus,
  Images,
  Link2,
  Loader2,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useToast } from '@/components/toaster';

interface Props {
  label?: string;
  hint?: string;
  value: string[];
  onChange: (urls: string[]) => void;
  maxFiles?: number;
}

interface PendingUpload {
  id: string;
  preview: string;
  name: string;
  status: 'uploading' | 'error';
  error?: string;
}

const ACCEPT = 'image/avif,image/gif,image/jpeg,image/png,image/webp';

export default function MultiImageUpload({ label, hint, value, onChange, maxFiles = 60 }: Props) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const fileInput = useRef<HTMLInputElement>(null);
  const valueRef = useRef(value);
  const [pending, setPending] = useState<PendingUpload[]>([]);
  const [dragging, setDragging] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [urlInput, setUrlInput] = useState('');
  const [lightbox, setLightbox] = useState<string | null>(null);

  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  useEffect(() => {
    return () => {
      // Release object URLs if the form closes mid-upload.
      pending.forEach((item) => URL.revokeObjectURL(item.preview));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const media = useQuery({
    queryKey: ['media'],
    queryFn: async () => {
      const r = await fetch('/api/media');
      if (!r.ok) throw new Error();
      return r.json();
    },
    enabled: mediaOpen,
  });

  const appendUrls = (urls: string[]) => {
    const existing = new Set(valueRef.current);
    const next = [...valueRef.current];
    for (const url of urls) {
      if (url && !existing.has(url)) {
        next.push(url);
        existing.add(url);
      }
    }
    valueRef.current = next;
    onChange(next);
  };

  const uploadFiles = async (files: FileList | File[]) => {
    const images = Array.from(files).filter((file) => file.type.startsWith('image/'));
    if (!images.length) {
      toast('Please choose image files', 'error');
      return;
    }

    const available = maxFiles - valueRef.current.length - pending.length;
    if (available <= 0) {
      toast(`You can add up to ${maxFiles} images`, 'error');
      return;
    }

    const accepted = images.slice(0, available);
    if (accepted.length < images.length) {
      toast(`Only ${accepted.length} of ${images.length} images were added (limit ${maxFiles})`, 'error');
    }

    const items: PendingUpload[] = accepted.map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      preview: URL.createObjectURL(file),
      name: file.name,
      status: 'uploading',
    }));
    setPending((current) => [...current, ...items]);

    await Promise.all(
      accepted.map(async (file, index) => {
        const item = items[index];
        try {
          const fd = new FormData();
          fd.append('file', file);
          const response = await fetch('/api/media/upload', { method: 'POST', body: fd });
          if (!response.ok) {
            const body = await response.json().catch(() => null);
            throw new Error(body?.error || 'Upload failed');
          }
          const result = await response.json();
          appendUrls([result.url]);
          setPending((current) => current.filter((entry) => entry.id !== item.id));
          URL.revokeObjectURL(item.preview);
          qc.invalidateQueries({ queryKey: ['media'], refetchType: 'all' });
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Upload failed';
          setPending((current) =>
            current.map((entry) =>
              entry.id === item.id ? { ...entry, status: 'error', error: message } : entry,
            ),
          );
          toast(`${file.name}: ${message}`, 'error');
        }
      }),
    );
  };

  const removePending = (id: string) => {
    setPending((current) => {
      const item = current.find((entry) => entry.id === id);
      if (item) URL.revokeObjectURL(item.preview);
      return current.filter((entry) => entry.id !== id);
    });
  };

  const removeAt = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= value.length) return;
    const next = [...value];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };

  const addUrl = () => {
    const url = urlInput.trim();
    if (!url) return;
    appendUrls([url]);
    setUrlInput('');
  };

  const togglePicked = (url: string) => {
    setPicked((current) =>
      current.includes(url) ? current.filter((item) => item !== url) : [...current, url],
    );
  };

  const addPicked = () => {
    appendUrls(picked);
    setPicked([]);
    setMediaOpen(false);
  };

  const busy = pending.some((item) => item.status === 'uploading');

  return (
    <div>
      {label && <label className="mb-1 block text-sm font-medium">{label}</label>}
      {hint && <p className="mb-3 text-xs text-muted-foreground">{hint}</p>}

      <div
        role="button"
        tabIndex={0}
        onClick={() => fileInput.current?.click()}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') fileInput.current?.click();
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          uploadFiles(event.dataTransfer.files);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-8 text-center transition ${
          dragging ? 'border-blue-500 bg-blue-50' : 'border-slate-300 bg-slate-50 hover:border-blue-400 hover:bg-blue-50/50'
        }`}
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 text-blue-700">
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
        </span>
        <p className="text-sm font-semibold text-slate-800">
          {busy ? 'Uploading images…' : 'Drag & drop images here'}
        </p>
        <p className="text-xs text-slate-500">
          or click to browse — select multiple files at once (JPG, PNG, WebP, GIF, AVIF · max 10 MB each)
        </p>
      </div>

      <input
        ref={fileInput}
        type="file"
        accept={ACCEPT}
        multiple
        className="hidden"
        onChange={(event) => {
          if (event.target.files?.length) uploadFiles(event.target.files);
          event.target.value = '';
        }}
      />

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setPicked([]);
            setMediaOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium hover:bg-accent"
        >
          <Images className="h-3.5 w-3.5" /> Choose from media
        </button>
        <div className="flex min-w-[240px] flex-1 items-center gap-2">
          <input
            value={urlInput}
            onChange={(event) => setUrlInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                addUrl();
              }
            }}
            placeholder="Paste an image URL"
            className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-xs"
          />
          <button
            type="button"
            onClick={addUrl}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium hover:bg-accent"
          >
            <Link2 className="h-3.5 w-3.5" /> Add
          </button>
        </div>
      </div>

      {(value.length > 0 || pending.length > 0) && (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {value.map((url, index) => (
            <div
              key={`${url}-${index}`}
              className="group relative aspect-square overflow-hidden rounded-xl border bg-slate-100"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt={`Album image ${index + 1}`} className="h-full w-full object-cover" />
              {index === 0 && (
                <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-full bg-yellow-400 px-1.5 py-0.5 text-[10px] font-bold text-yellow-950 shadow">
                  <Star className="h-2.5 w-2.5 fill-current" /> Cover
                </span>
              )}
              <span className="absolute bottom-1.5 left-1.5 rounded bg-slate-950/70 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                {index + 1}
              </span>
              <div className="absolute inset-0 flex items-center justify-center gap-1 bg-slate-950/55 opacity-0 transition-opacity group-hover:opacity-100">
                <button
                  type="button"
                  onClick={() => setLightbox(url)}
                  title="Preview"
                  className="rounded-md bg-white/90 p-1.5 text-slate-700 hover:bg-white"
                >
                  <Eye className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => move(index, index - 1)}
                  disabled={index === 0}
                  title="Move left"
                  className="rounded-md bg-white/90 p-1.5 text-slate-700 hover:bg-white disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => move(index, index + 1)}
                  disabled={index === value.length - 1}
                  title="Move right"
                  className="rounded-md bg-white/90 p-1.5 text-slate-700 hover:bg-white disabled:opacity-40"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => move(index, 0)}
                  disabled={index === 0}
                  title="Set as cover"
                  className="rounded-md bg-white/90 p-1.5 text-yellow-600 hover:bg-white disabled:opacity-40"
                >
                  <Star className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => removeAt(index)}
                  title="Remove"
                  className="rounded-md bg-white/90 p-1.5 text-red-600 hover:bg-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}

          {pending.map((item) => (
            <div
              key={item.id}
              className="group relative aspect-square overflow-hidden rounded-xl border bg-slate-100"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.preview} alt={item.name} className="h-full w-full object-cover" />
              <div
                className={`absolute inset-0 flex flex-col items-center justify-center gap-2 p-2 text-center ${
                  item.status === 'error' ? 'bg-red-950/70 text-white' : 'bg-slate-950/60 text-white'
                }`}
              >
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
                <button
                  type="button"
                  onClick={() => removePending(item.id)}
                  className="rounded-md bg-white/90 p-1 text-slate-700 hover:bg-white"
                  title={item.status === 'error' ? 'Dismiss' : 'Cancel'}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          {value.length} {value.length === 1 ? 'image' : 'images'}
          {busy ? ' · uploading…' : ''}
        </span>
        {value.length > 1 && <span>The first image is used as the album cover.</span>}
      </div>

      {mediaOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/70 p-4"
          onClick={() => setMediaOpen(false)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b px-5 py-4">
              <div>
                <h3 className="font-semibold text-slate-900">Choose from media library</h3>
                <p className="text-xs text-slate-500">Select one or more images to add to this album.</p>
              </div>
              <button
                type="button"
                onClick={() => setMediaOpen(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close media library"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="min-h-40 flex-1 overflow-y-auto p-4">
              {media.isLoading ? (
                <div className="flex items-center justify-center gap-2 p-10 text-sm text-slate-500">
                  <Loader2 className="h-4 w-4 animate-spin" /> Loading media…
                </div>
              ) : !media.data?.length ? (
                <p className="p-10 text-center text-sm text-slate-500">
                  Media library is empty. Upload images first.
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
                  {media.data.map((item: any) => {
                    const selected = picked.includes(item.url);
                    const alreadyAdded = value.includes(item.url);
                    return (
                      <button
                        key={item._id}
                        type="button"
                        onClick={() => !alreadyAdded && togglePicked(item.url)}
                        className={`group relative aspect-square overflow-hidden rounded-lg border bg-slate-100 transition ${
                          selected ? 'ring-2 ring-blue-600' : 'hover:ring-2 hover:ring-blue-300'
                        } ${alreadyAdded ? 'cursor-not-allowed opacity-50' : ''}`}
                        title={alreadyAdded ? 'Already in this album' : 'Select image'}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={item.url} alt={item.alt || ''} className="h-full w-full object-cover" />
                        {selected && (
                          <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-white">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                        {alreadyAdded && (
                          <span className="absolute inset-x-0 bottom-0 bg-slate-950/70 px-1 py-0.5 text-[10px] font-medium text-white">
                            Added
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 border-t px-5 py-3">
              <span className="text-xs text-slate-500">{picked.length} selected</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setMediaOpen(false)}
                  className="rounded-lg border px-3 py-2 text-sm font-medium hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={addPicked}
                  disabled={!picked.length}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50"
                >
                  <Upload className="h-3.5 w-3.5" /> Add {picked.length || ''} selected
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {lightbox && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/80 p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl bg-white p-2 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              className="absolute right-2 top-2 z-10 rounded-lg bg-slate-950/70 p-2 text-white hover:bg-slate-950"
              aria-label="Close preview"
            >
              <X className="h-4 w-4" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={lightbox} alt="Image preview" className="max-h-[85vh] max-w-full object-contain" />
          </div>
        </div>
      )}
    </div>
  );
}
