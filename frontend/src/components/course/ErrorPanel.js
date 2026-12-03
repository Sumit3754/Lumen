'use client';

import Link from 'next/link';
import { AlertCircle, RefreshCw } from 'lucide-react';

export function ErrorPanel({ error, onRetry, backHref, backLabel = 'Back' }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <AlertCircle size={38} className="text-danger" />
      <p className="max-w-md text-sm leading-6 text-muted">{error}</p>
      <div className="flex gap-3">
        {backHref && (
          <Link
            href={backHref}
            className="inline-flex h-11 items-center gap-2 rounded-input border border-[#d8d0c4] bg-white px-5 text-sm font-extrabold text-primary"
          >
            {backLabel}
          </Link>
        )}
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex h-11 items-center gap-2 rounded-input bg-primary px-5 text-sm font-extrabold text-white"
          >
            <RefreshCw size={15} />
            Try again
          </button>
        )}
      </div>
    </div>
  );
}

export function prettyProgram(program) {
  return String(program ?? '')
    .split('-')
    .map((w) => (w === 'ai' ? 'AI' : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
}

export function formatDateTime(value) {
  if (!value) return '';
  return new Date(value).toLocaleString(undefined, {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}
