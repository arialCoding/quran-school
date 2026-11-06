export default function Segmented({ label, options, value, onChange, hint, className = "" }) {
  return (
    <div className={className}>
      <span className="mb-1.5 block text-sm font-bold">{label}</span>
      <div className="flex gap-2.5" role="radiogroup" aria-label={label}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={value === option.value}
            onClick={() => onChange(option.value)}
            className={`flex-1 cursor-pointer rounded-xl border py-2.5 text-sm font-bold transition ${
              value === option.value ? "border-brand-light bg-brand-soft text-brand" : "border-line bg-white"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}
