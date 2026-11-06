import { useId } from "react";

const INPUT_CLASS =
  "w-full rounded-xl border bg-white px-3.5 py-3 text-[15px] outline-none transition focus:border-brand-light focus:ring-2 focus:ring-brand-light/25";

export default function Field({
  label,
  required = false,
  hint,
  error,
  className = "",
  children,
  ...inputProps
}) {
  const id = useId();
  const inputClass = `${INPUT_CLASS} ${error ? "border-danger" : "border-line"}`;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold">
        {label} {required && <span className="text-danger">*</span>}
      </label>
      {children
        ? children(id, inputClass)
        : <input id={id} className={inputClass} aria-invalid={Boolean(error)} {...inputProps} />}
      {error ? (
        <p className="mt-1 text-xs text-danger">{error}</p>
      ) : (
        hint && <p className="mt-1 text-xs text-muted">{hint}</p>
      )}
    </div>
  );
}
