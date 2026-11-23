import { Search, X } from 'lucide-react';

export default function SearchInput({
  value = '',
  onChange,
  placeholder = 'ابحث عن طالب، معلم، مجموعة...',
  ariaLabel = 'بحث',
  className = '',
}) {
  return (
    <div className={`relative flex items-center ${className}`}>
      <Search
        className="pointer-events-none absolute right-4 h-4 w-4 text-muted"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="h-11 w-full rounded-full border border-line bg-white pr-11 pl-10 text-sm text-ink placeholder:text-muted/80 shadow-[0_1px_2px_rgba(14,61,38,0.03)] transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange?.('')}
          aria-label="مسح البحث"
          className="absolute left-3 rounded-full p-1 text-muted hover:bg-canvas hover:text-ink transition-colors"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
