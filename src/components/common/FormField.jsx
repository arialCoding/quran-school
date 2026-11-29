export function FieldShell({
  label,
  htmlFor,
  required,
  error,
  hint,
  className = '',
  children,
}) {
  return (
    <div className={className}>
      {label ? (
        <label
          className="mb-2 block text-sm font-semibold text-ink"
          htmlFor={htmlFor}
        >
          {label}
          {required ? <span className="mr-1 text-danger">*</span> : null}
        </label>
      ) : null}

      {children}

      {error ? (
        <p className="mt-1.5 text-xs text-danger">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

const CONTROL_CLASS =
  'h-11 w-full rounded-xl border bg-white px-3.5 text-sm outline-none focus:ring-2 focus:ring-brand/10';

export function TextField({
  label,
  name,
  id,
  error,
  hint,
  required,
  className = '',
  inputClassName = '',
  ...props
}) {
  const fieldId = id || `field-${name}`;

  return (
    <FieldShell
      label={label}
      htmlFor={fieldId}
      required={required}
      error={error}
      hint={hint}
      className={className}
    >
      <input
        id={fieldId}
        name={name}
        className={`${CONTROL_CLASS} ${
          error ? 'border-danger' : 'border-line focus:border-brand'
        } ${inputClassName}`}
        {...props}
      />
    </FieldShell>
  );
}

export function SelectField({
  label,
  name,
  id,
  error,
  hint,
  required,
  className = '',
  selectClassName = '',
  children,
  ...props
}) {
  const fieldId = id || `field-${name}`;

  return (
    <FieldShell
      label={label}
      htmlFor={fieldId}
      required={required}
      error={error}
      hint={hint}
      className={className}
    >
      <select
        id={fieldId}
        name={name}
        className={`${CONTROL_CLASS} ${
          error ? 'border-danger' : 'border-line focus:border-brand'
        } ${selectClassName}`}
        {...props}
      >
        {children}
      </select>
    </FieldShell>
  );
}

export function TextAreaField({
  label,
  name,
  id,
  error,
  hint,
  required,
  className = '',
  textareaClassName = '',
  rows = 3,
  ...props
}) {
  const fieldId = id || `field-${name}`;

  return (
    <FieldShell
      label={label}
      htmlFor={fieldId}
      required={required}
      error={error}
      hint={hint}
      className={className}
    >
      <textarea
        id={fieldId}
        name={name}
        rows={rows}
        className={`w-full rounded-xl border bg-white px-3.5 py-3 text-sm outline-none focus:ring-2 focus:ring-brand/10 ${
          error ? 'border-danger' : 'border-line focus:border-brand'
        } ${textareaClassName}`}
        {...props}
      />
    </FieldShell>
  );
}