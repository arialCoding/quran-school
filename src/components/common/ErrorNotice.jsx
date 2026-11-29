import { AlertCircle } from 'lucide-react';

export default function ErrorNotice({ error, onRetry, className = '' }) {
  if (!error) return null;

  const message =
    typeof error === 'string' ? error : error.message || 'تعذر إكمال الطلب.';

  return (
    <div
      role="alert"
      className={`flex items-start gap-2.5 rounded-xl border border-danger/20 bg-danger-soft px-3.5 py-3 text-xs font-medium text-danger ${className}`}
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="flex-1">{message}</span>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="shrink-0 font-semibold underline"
        >
          إعادة المحاولة
        </button>
      ) : null}
    </div>
  );
}