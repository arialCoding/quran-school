import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import { mockCurrentDate } from '../../data/mockData';

const SNAPSHOT_ITEMS = [
  { value: '48', label: 'طالباً' },
  { value: '92%', label: 'الحضور' },
  { value: '5', label: 'حلقات' },
];

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-12">
      {/* Right architectural emerald panel (RTL start) */}
      <aside className="relative overflow-hidden bg-gradient-to-b from-[#0B3223] via-[#0F412E] to-[#155B41] px-6 py-7 text-white lg:col-span-6 lg:flex lg:flex-col lg:justify-between lg:px-12 lg:py-11">
        {/* Islamic geometric lattice + mosque silhouette anchored cleanly */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
          viewBox="0 0 480 640"
          fill="none"
          preserveAspectRatio="xMidYMax slice"
        >
          <defs>
            <pattern
              id="auth-star-lattice"
              width="44"
              height="44"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M22 5L27 17L39 22L27 27L22 39L17 27L5 22L17 17Z"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="0.85"
              />
            </pattern>
          </defs>
          <rect width="480" height="640" fill="url(#auth-star-lattice)" />
          <path
            d="M386 78a13 13 0 1 0 15 15 10.5 10.5 0 1 1-15-15Z"
            fill="#A8DFC1"
            opacity="0.55"
          />
          <rect
            x="108"
            y="454"
            width="14"
            height="186"
            rx="2"
            fill="#DFD3B0"
            opacity="0.32"
          />
          <path d="M108 454l7-20 7 20h-14Z" fill="#DFD3B0" opacity="0.32" />
          <path
            d="M166 640v-64c0-32 23-58 52-64v-12h6v12c29 6 52 32 52 64v64H166Z"
            fill="#DFD3B0"
            opacity="0.36"
          />
          <path
            d="M198 640v-36a23 23 0 0 1 46 0v36h-46Z"
            fill="#0B3223"
            opacity="0.6"
          />
          <rect
            x="320"
            y="454"
            width="14"
            height="186"
            rx="2"
            fill="#DFD3B0"
            opacity="0.32"
          />
          <path d="M320 454l7-20 7 20h-14Z" fill="#DFD3B0" opacity="0.32" />
        </svg>

        {/* Top bar: brand + quiet link back to landing page */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold text-white shadow-sm">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="font-quran text-2xl font-bold leading-tight text-white">
                مدرسة القرآن
              </div>
              <div className="text-xs text-emerald-100/75">
                إدارة مدرسة تحفيظ القرآن الكريم
              </div>
            </div>
          </div>

          <Link
            to={ROUTES.WELCOME}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.08] px-3 py-1.5 text-xs font-medium text-emerald-50 transition-colors hover:bg-white/15"
          >
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span>الرئيسية التعريفية</span>
          </Link>
        </div>

        {/* Centerpiece message + live school snapshot strip */}
        <div className="relative z-10 my-10 hidden lg:block">
          <h2 className="text-3xl font-extrabold leading-snug text-white">
            بوابة الإدارة والإشراف العام
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-emerald-100/85">
            متابعة يومية لحلقات التحفيظ، حضور الطلاب، شؤون المعلمين، والرسوم
            الشهرية في نظام موحد وهادئ.
          </p>

          <div className="mt-7 rounded-2xl border border-white/15 bg-black/20 p-4 backdrop-blur-sm">
            <div className="grid grid-cols-3 divide-x divide-x-reverse divide-white/15 text-center">
              {SNAPSHOT_ITEMS.map((item) => (
                <div key={item.label} className="px-2">
                  <div className="tabular-nums text-2xl font-extrabold text-white">
                    {item.value}
                  </div>
                  <div className="mt-0.5 text-xs text-emerald-100/80">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3.5 border-t border-white/10 pt-2.5 text-center text-xs text-emerald-100/80">
              {mockCurrentDate.gregorian} — {mockCurrentDate.hijri}
            </div>
          </div>
        </div>

        {/* Bottom framed Quranic verse */}
        <div className="relative z-10 hidden space-y-3 lg:block">
          <div className="rounded-2xl border border-white/10 bg-black/15 px-5 py-4 text-center">
            <p className="font-quran text-xl text-emerald-50">
              «وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا»
            </p>
            <span className="mt-1 block text-xs text-emerald-200/70">
              سورة المزمل
            </span>
          </div>
          <p className="text-center text-[11px] text-emerald-200/55">
            الإصدار 1.0 • ١٤٤٨ هـ
          </p>
        </div>
      </aside>

      {/* Left form panel (RTL end) with subtle canvas depth */}
      <main className="relative flex items-center justify-center bg-[radial-gradient(circle_at_center,rgba(20,80,47,0.04)_0%,transparent_70%)] px-4 py-8 sm:px-8 lg:col-span-6 lg:py-12">
        <div className="w-full max-w-[440px]">{children}</div>
      </main>
    </div>
  );
}
