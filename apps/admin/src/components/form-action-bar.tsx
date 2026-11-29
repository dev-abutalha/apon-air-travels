'use client';

import { Loader2, Save } from 'lucide-react';

interface Props {
  title?: string;
  description?: string;
  saveLabel?: string;
  saving?: boolean;
  disabled?: boolean;
  onSave: () => void;
  onCancel?: () => void;
  className?: string;
}

/**
 * Sticky save/cancel bar. It pins just below the 76px admin header so the save
 * action stays visible while the user scrolls through a long form.
 */
export function FormActionBar({
  title,
  description,
  saveLabel = 'Save',
  saving = false,
  disabled = false,
  onSave,
  onCancel,
  className = '',
}: Props) {
  return (
    <div
      className={`sticky top-[76px] z-20 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-5 py-3 backdrop-blur ${className}`}
    >
      <div className="min-w-0">
        {title && <h2 className="text-base font-semibold text-slate-900">{title}</h2>}
        {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
        )}
        <button
          type="button"
          onClick={onSave}
          disabled={saving || disabled}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? 'Saving…' : saveLabel}
        </button>
      </div>
    </div>
  );
}
