export default function PageBanner({ title, subtitle, dateInfo = null, action = null }) {
  return (
    <section className="relative overflow-hidden rounded-[22px] bg-gradient-to-l from-[#166649] via-[#11503A] to-[#0D3C2C] px-6 py-7 text-white sm:px-8 sm:py-8">
      {/* Subtle Islamic lattice + mosque dome & minarets rising cleanly from bottom */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 h-full w-full sm:w-[480px]"
        viewBox="0 0 480 160"
        fill="none"
        preserveAspectRatio="xMinYMax slice"
      >
        <defs>
          <pattern
            id="banner-islamic-grid"
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M20 5L24.5 15.5L35 20L24.5 24.5L20 35L15.5 24.5L5 20L15.5 15.5Z"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="0.8"
            />
          </pattern>
        </defs>
        <rect x="0" y="0" width="320" height="160" fill="url(#banner-islamic-grid)" />
        {/* Soft mint crescent moon */}
        <path
          d="M272 22a11 11 0 1 0 13 13 9 9 0 1 1-13-13Z"
          fill="#A8DFC1"
          opacity="0.55"
        />
        {/* Left slender minaret */}
        <rect x="86" y="70" width="11" height="90" rx="1.5" fill="#DFD3B0" opacity="0.58" />
        <path d="M86 70l5.5-15 5.5 15H86Z" fill="#DFD3B0" opacity="0.58" />
        {/* Central dome */}
        <path
          d="M128 160v-44c0-21 15-37 34-41v-9h4v9c19 4 34 20 34 41v44h-72Z"
          fill="#DFD3B0"
          opacity="0.62"
        />
        <circle cx="164" cy="63" r="2.8" fill="#DFD3B0" opacity="0.62" />
        {/* Door arch */}
        <path
          d="M150 160v-24a14 14 0 0 1 28 0v24h-28Z"
          fill="#0D3C2C"
          opacity="0.72"
        />
        {/* Right slender minaret */}
        <rect x="230" y="70" width="11" height="90" rx="1.5" fill="#DFD3B0" opacity="0.58" />
        <path d="M230 70l5.5-15 5.5 15h-11Z" fill="#DFD3B0" opacity="0.58" />
      </svg>

      <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-[30px]">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-2 max-w-2xl text-sm text-emerald-50/90 sm:text-[15px]">
              {subtitle}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start sm:self-center">
          {dateInfo ? (
            <div className="rounded-2xl border border-white/15 bg-white/[0.08] px-4 py-2.5 text-center backdrop-blur-sm">
              <div className="text-sm font-bold text-white">{dateInfo.gregorian}</div>
              <div className="mt-0.5 text-xs text-emerald-100/80">
                {dateInfo.hijri}
              </div>
            </div>
          ) : null}
          {action}
        </div>
      </div>
    </section>
  );
}
