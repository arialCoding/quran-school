const PALETTE_MAP = {
  sage: { bg: '#D6E8DB', accent: '#12503A' },
  amber: { bg: '#EEDDB5', accent: '#7D5A18' },
  sky: { bg: '#D2E2EE', accent: '#23537A' },
  rose: { bg: '#F2CED0', accent: '#8E2F38' },
  violet: { bg: '#DDD7EE', accent: '#4C3C78' },
  emerald: { bg: '#D3EAE0', accent: '#145E41' },
};

const SIZE_CLASSES = {
  sm: 'h-9 w-9',
  md: 'h-10 w-10',
  lg: 'h-14 w-14',
};

export default function Avatar({
  variant = 'boy',
  palette = 'amber',
  size = 'md',
  className = '',
  alt = '',
}) {
  const colors =
    variant === 'supervisor'
      ? PALETTE_MAP.sage
      : PALETTE_MAP[palette] || PALETTE_MAP.amber;
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ${sizeClass} ${className}`}
      style={{ backgroundColor: colors.bg }}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
    >
      {variant === 'supervisor' ? (
        <svg viewBox="0 0 48 48" className="h-full w-full" fill="none">
          {/* Shoulders / Thobe */}
          <path
            d="M8 48c1.5-8.5 7.5-13 16-13s14.5 4.5 16 13H8Z"
            fill="#12503A"
          />
          <path d="M20 35h8v5l-4 3-4-3v-5Z" fill="#F8F6F0" />
          {/* Neck & Face */}
          <rect x="21" y="29" width="6" height="6" rx="2" fill="#E6B89C" />
          <circle cx="24" cy="23" r="8" fill="#ECC3A8" />
          {/* Beard */}
          <path
            d="M16.5 23.5c0 4.5 3.3 7.8 7.5 7.8s7.5-3.3 7.5-7.8c-.8 1.5-2.6 2.8-7.5 2.8s-6.7-1.3-7.5-2.8Z"
            fill="#2E3632"
          />
          {/* Kufi / Taqiyah */}
          <path
            d="M16 19.5c0-4.4 3.6-7.5 8-7.5s8 3.1 8 7.5H16Z"
            fill="#FFFFFF"
          />
          <path d="M16 19.5h16" stroke="#D5D0C3" strokeWidth="1" />
        </svg>
      ) : variant === 'girl' ? (
        <svg viewBox="0 0 48 48" className="h-full w-full" fill="none">
          {/* Hijab drape */}
          <path
            d="M9 48c1.2-8.2 7-13.5 15-13.5S37.8 39.8 39 48H9Z"
            fill={colors.accent}
          />
          {/* Outer Hijab */}
          <path
            d="M13 24c0-7 4.8-12 11-12s11 5 11 12v13c-2.8 1.8-6.7 2.8-11 2.8S15.8 38.8 13 37V24Z"
            fill={colors.accent}
          />
          {/* Face */}
          <circle cx="24" cy="23.5" r="6.8" fill="#F2CBB4" />
          {/* Inner hijab trim */}
          <path
            d="M17.2 21.5c1.5-2.5 4.2-3.8 6.8-3.8s5.3 1.3 6.8 3.8"
            stroke="#FFFFFF"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.7"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 48 48" className="h-full w-full" fill="none">
          {/* Shirt / Collar */}
          <path
            d="M9 48c1.3-8.2 7-13 15-13s13.7 4.8 15 13H9Z"
            fill={colors.accent}
          />
          <path d="M21 35h6l-3 3.5L21 35Z" fill="#FFFFFF" opacity="0.85" />
          {/* Neck & Face */}
          <rect x="21.5" y="29" width="5" height="6" rx="2" fill="#E8BD9F" />
          <circle cx="24" cy="23" r="7.5" fill="#F0C7AD" />
          {/* White Taqiyah */}
          <path
            d="M16.6 19.5c.3-4.1 3.5-7 7.4-7s7.1 2.9 7.4 7H16.6Z"
            fill="#FFFFFF"
          />
        </svg>
      )}
    </div>
  );
}
