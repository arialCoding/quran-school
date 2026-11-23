const VARIANT_CLASSES = {
  success: 'bg-brand-soft text-brand',
  danger: 'bg-danger-soft text-danger',
  warning: 'bg-gold-soft text-[#9a6b19]',
  neutral: 'bg-[#efede6] text-muted',
  info: 'bg-indigo-50 text-indigo-700',
};

export default function Badge({ children, variant = 'neutral', className = '' }) {
  const style = VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold leading-none ${style} ${className}`}
    >
      {children}
    </span>
  );
}
