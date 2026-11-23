import { Loader2 } from 'lucide-react';

const VARIANT_CLASSES = {
  primary:
    'bg-brand text-white hover:bg-brand-light focus-visible:ring-brand/40 shadow-sm',
  gold: 'bg-gold text-white hover:bg-[#b8862d] focus-visible:ring-gold/40 shadow-sm',
  soft: 'bg-brand-soft text-brand hover:bg-[#d5e7da] focus-visible:ring-brand/30',
  outline:
    'bg-white text-ink border border-line hover:bg-canvas focus-visible:ring-brand/30',
  ghost: 'bg-transparent text-ink hover:bg-canvas focus-visible:ring-brand/30',
  danger:
    'bg-danger text-white hover:bg-[#a92c34] focus-visible:ring-danger/40 shadow-sm',
};

const SIZE_CLASSES = {
  sm: 'h-9 px-3.5 text-xs rounded-xl',
  md: 'h-11 px-5 text-sm rounded-xl',
  lg: 'h-12 px-6 text-base rounded-xl',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  icon = null,
  type = 'button',
  className = '',
  ...props
}) {
  const variantStyle = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const sizeStyle = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 disabled:opacity-60 disabled:cursor-not-allowed ${variantStyle} ${sizeStyle} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
      ) : (
        icon
      )}
      <span>{children}</span>
    </button>
  );
}
