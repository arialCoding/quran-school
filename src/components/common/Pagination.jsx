import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({
  page = 1,
  totalPages = 0,
  total = 0,
  onChange,
  disabled = false,
}) {
  if (!totalPages || totalPages <= 1) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3 text-xs text-muted">
      <span className="tabular-nums">
        إجمالي {total} • صفحة {page} من {totalPages}
      </span>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={disabled || page <= 1}
          onClick={() => onChange?.(page - 1)}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-line bg-white px-2.5 font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
          السابق
        </button>

        <button
          type="button"
          disabled={disabled || page >= totalPages}
          onClick={() => onChange?.(page + 1)}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-line bg-white px-2.5 font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-50"
        >
          التالي
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}