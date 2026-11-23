export default function Card({
  children,
  className = '',
  padding = true,
  ...props
}) {
  return (
    <div
      className={`bg-white rounded-2xl border border-line shadow-[0_1px_3px_rgba(14,61,38,0.04)] ${
        padding ? 'p-5 sm:p-6' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
