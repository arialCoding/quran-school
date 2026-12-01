import { AlertCircle, Loader2 } from 'lucide-react';

export default function TableStateRow({
  colSpan,
  loading,
  error,
  empty,
  emptyLabel = 'لا توجد نتائج مطابقة',
  onRetry,
}) {
  if (loading) {
    return (
      <tr>
        <td
          colSpan={colSpan}
          className="border-t border-line px-5 py-10 text-center text-muted"
        >
          <span className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            جارٍ التحميل…
          </span>
        </td>
      </tr>
    );
  }

  if (error) {
    return (
      <tr>
        <td
          colSpan={colSpan}
          className="border-t border-line px-5 py-8 text-center text-danger"
        >
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
            {typeof error === 'string' ? error : error.message}
          </span>
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="mr-3 text-xs font-semibold underline"
            >
              إعادة المحاولة
            </button>
          ) : null}
        </td>
      </tr>
    );
  }

  if (empty) {
    return (
      <tr>
        <td
          colSpan={colSpan}
          className="border-t border-line px-5 py-10 text-center text-muted"
        >
          {emptyLabel}
        </td>
      </tr>
    );
  }

  return null;
}