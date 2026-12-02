import { AlertTriangle } from 'lucide-react';

export function ErrorAlert({ message, onRetry }) {
  if (!message) return null;

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-900 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
        <p className="text-sm font-medium">{message}</p>
      </div>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-secondary shrink-0 py-1.5 text-xs">
          Retry
        </button>
      )}
    </div>
  );
}
