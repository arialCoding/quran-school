const VARIANTS = {
  primary: "bg-brand text-white border-brand shadow-md shadow-brand/25 hover:bg-brand-light",
  secondary: "bg-white text-ink border-line hover:bg-canvas",
};

export default function Button({ variant = "secondary", className = "", ...props }) {
  return (
    <button
      className={`cursor-pointer rounded-xl border px-5 py-2.5 text-sm font-bold transition disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
