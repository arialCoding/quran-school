import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  BookOpenCheck,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  FileBarChart2,
  GraduationCap,
  ShieldCheck,
  Users,
  Wallet,
} from 'lucide-react';
import Avatar from '../../components/common/Avatar';
import Button from '../../components/common/Button';
import { ROUTES } from '../../constants/routes';
import { useSetupStore } from '../../stores';
import {
  mockCurrentDate,
  mockDailyAttendance,
  mockRecentActivity,
  mockWeeklyAttendance,
} from '../../data/mockData';

const FEATURES = [
  {
    icon: BookOpenCheck,
    tone: 'bg-brand-soft text-brand',
    title: 'متابعة الحفظ والمراجعة',
    description:
      'توثيق الحفظ الجديد والمراجعة بالسورة والآية مع نسب إنجاز مرئية لكل طالب.',
    tag: 'سجل كامل بالتواريخ',
  },
  {
    icon: ClipboardCheck,
    tone: 'bg-gold-soft text-[#9a6b19]',
    title: 'رصد الحضور اليومي',
    description:
      'تسجيل حضور الحلقات بثوانٍ مع رسوم بيانية أسبوعية وتنبيهات الغياب.',
    tag: 'حاضر • غائب • متأخر',
  },
  {
    icon: Users,
    tone: 'bg-indigo-50 text-indigo-700',
    title: 'ملفات الطلاب والمجموعات',
    description:
      'تنظيم المستويات القرآنية وبيانات أولياء الأمور مع ضبط السعة لكل حلقة.',
    tag: 'بحث وتصفية فورية',
  },
  {
    icon: GraduationCap,
    tone: 'bg-brand-soft text-brand',
    title: 'إدارة المعلمين والحلقات',
    description:
      'إنشاء حسابات المعلمين وإسناد المجموعات لكل أستاذ بصلاحيات واضحة.',
    tag: 'تنظيم إداري محكم',
  },
  {
    icon: Wallet,
    tone: 'bg-danger-soft text-danger',
    title: 'الرسوم والمدفوعات الشهرية',
    description:
      'متابعة المبالغ المحصّلة والمتبقية مع رصد تلقائي للمدفوعات المتأخرة.',
    tag: 'شفافية مالية كاملة',
  },
  {
    icon: FileBarChart2,
    tone: 'bg-gold-soft text-[#9a6b19]',
    title: 'تقارير وإحصائيات جاهزة',
    description:
      'استخراج تقارير دورية للحضور والحفظ والدخل السنوي جاهزة للطباعة والأرشفة.',
    tag: 'تصدير وطباعة PDF',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'إعداد المدرسة والحلقات',
    description:
      'تعريف المستويات والمجموعات وإضافة المعلمين والطلاب في دقائق معدودة.',
  },
  {
    step: '02',
    title: 'المتابعة اليومية السلسة',
    description:
      'تسجيل الحضور وجلسات الحفظ والرسوم من واجهة عربية مريحة وواضحة.',
  },
  {
    step: '03',
    title: 'مؤشرات وتقارير واضحة',
    description:
      'لوحة تحكم فورية وتنبيهات تلقائية تساعد المشرف على المتابعة واتخاذ القرار.',
  },
];

const ROLES = [
  {
    title: 'المشرف العام (المدير)',
    badge: 'صلاحية كاملة لإدارة المدرسة',
    icon: ShieldCheck,
    items: [
      'إدارة حسابات المعلمين وإسناد المجموعات والحلقات',
      'تسجيل الطلاب وتعديل بياناتهم وضبط سعة كل حلقة',
      'متابعة الرسوم الشهرية والمدفوعات المتأخرة',
      'استعراض وتصدير تقارير المدرسة الشاملة وإعدادات النظام',
    ],
  },
  {
    title: 'معلم الحلقة',
    badge: 'متابعة مركّزة لحلقاته فقط',
    icon: GraduationCap,
    items: [
      'استعراض قائمة طلاب حلقاته ومستوياتهم الحالية',
      'تسجيل الحضور والغياب اليومي لكل حصة',
      'توثيق الحفظ الجديد والمراجعة بالسورة والآية والتقييم',
      'عرض تقارير التقدم والحضور الخاصة بحلقاته',
    ],
  },
];

export default function Welcome() {
  const navigate = useNavigate();
  const needsSetup = useSetupStore((state) => state.needsSetup);
  const checkSetupStatus = useSetupStore((state) => state.checkSetupStatus);
  const previewStudents = mockRecentActivity.filter((s) => s.hifzProgress).slice(0, 2);
  const previewBars = mockWeeklyAttendance.current;

  useEffect(() => {
    checkSetupStatus();
  }, [checkSetupStatus]);

  const entryRoute = needsSetup ? ROUTES.SETUP : ROUTES.LOGIN;

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Top sticky navigation */}
      <header className="sticky top-0 z-30 border-b border-[#EAE6DC] bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to={ROUTES.WELCOME} className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold text-white shadow-sm">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="font-quran text-xl font-bold leading-tight text-ink">
                مدرسة القرآن
              </div>
              <div className="text-[11px] text-muted">
                إدارة مدرسة تحفيظ القرآن
              </div>
            </div>
          </Link>

          <nav
            aria-label="أقسام الصفحة"
            className="hidden items-center gap-7 text-sm font-medium text-muted md:flex"
          >
            <a href="#features" className="transition-colors hover:text-brand">
              مزايا النظام
            </a>
            <a href="#workflow" className="transition-colors hover:text-brand">
              آلية العمل
            </a>
            <a href="#roles" className="transition-colors hover:text-brand">
              الأدوار والصلاحيات
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 rounded-full border border-[#EAE6DC] bg-white px-3 py-1.5 text-xs font-medium text-muted sm:inline-flex">
              <Calendar className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              {mockCurrentDate.hijri}
            </span>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate(entryRoute)}
              className="px-4"
            >
              {needsSetup ? 'إعداد المدرسة' : 'دخول المشرف'}
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 lg:px-8 lg:pt-14 lg:pb-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Right column: editorial copy & CTAs */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-brand">
              <span className="h-0.5 w-6 rounded-full bg-gold" aria-hidden="true" />
              <span>منصة إدارة مدارس تحفيظ القرآن الكريم</span>
            </div>

            <h1 className="mt-4 text-3xl font-extrabold leading-[1.28] text-ink sm:text-4xl lg:text-[44px]">
              تنظيمٌ يليقُ بحلقاتِ{' '}
              <span className="relative inline-block text-brand">
                القرآن الكريم
                <span
                  aria-hidden="true"
                  className="absolute right-0 -bottom-1 h-1.5 w-full rounded-full bg-gold/45"
                />
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted">
              استبدل الدفاتر الورقية والملفات المتفرقة بمنصة عربية متكاملة تساعد
              إدارة المدرسة القرآنية على متابعة الطلاب، تسجيل الحضور اليومي،
              رصد تقدم الحفظ والمراجعة، وتنظيم الرسوم والتقارير بدقة وموثوقية.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate(entryRoute)}
                className="bg-gradient-to-l from-[#14502F] to-[#1A683E] px-7"
              >
                <span className="inline-flex items-center gap-2">
                  <span>
                    {needsSetup ? 'إعداد المدرسة لأول مرة' : 'تسجيل دخول المشرف'}
                  </span>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </span>
              </Button>
              <a
                href="#features"
                className="inline-flex h-12 items-center justify-center rounded-xl border border-[#DFDBD0] bg-white px-6 text-sm font-semibold text-ink transition-colors hover:border-brand/40 hover:text-brand"
              >
                استكشف المزايا
              </a>
            </div>

            {/* Editorial metrics bar */}
            <div className="mt-9 grid grid-cols-3 divide-x divide-x-reverse divide-[#E2DDD0] border-t border-[#E6E1D5] pt-6">
              <div className="pl-3">
                <div className="tabular-nums text-2xl font-extrabold text-ink">
                  +48
                </div>
                <div className="mt-0.5 text-xs text-muted">طالباً في الحلقات</div>
              </div>
              <div className="px-4">
                <div className="tabular-nums text-2xl font-extrabold text-brand">
                  92%
                </div>
                <div className="mt-0.5 text-xs text-muted">متوسط الحضور اليومي</div>
              </div>
              <div className="pr-4">
                <div className="tabular-nums text-2xl font-extrabold text-ink">
                  100%
                </div>
                <div className="mt-0.5 text-xs text-muted">بيانات محلية آمنة</div>
              </div>
            </div>
          </div>

          {/* Left column: Realistic miniature Dashboard preview */}
          <div className="relative lg:col-span-6">
            <div className="rounded-[24px] border border-[#E4DFD3] bg-white p-4 shadow-[0_20px_50px_-20px_rgba(14,61,38,0.18)] sm:p-5">
              {/* Top mini app bar */}
              <div className="mb-3.5 flex items-center justify-between border-b border-[#EFECE4] pb-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-brand" />
                  <span className="text-xs font-bold text-ink">
                    مدرسة القرآن — لوحة المشرف
                  </span>
                </div>
                <span className="tabular-nums text-[11px] text-muted">
                  {mockCurrentDate.gregorian}
                </span>
              </div>

              {/* Mini emerald greeting banner */}
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-l from-[#166649] via-[#11503A] to-[#0D3C2C] px-4 py-3.5 text-white">
                <svg
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 h-full w-40 opacity-50"
                  viewBox="0 0 180 80"
                  fill="none"
                >
                  <rect x="34" y="34" width="6" height="46" fill="#DFD3B0" opacity="0.65" />
                  <path
                    d="M54 80V58c0-11 8-19 18-21v-5h2v5c10 2 18 10 18 21v22H54Z"
                    fill="#DFD3B0"
                    opacity="0.7"
                  />
                  <rect x="108" y="34" width="6" height="46" fill="#DFD3B0" opacity="0.65" />
                  <path
                    d="M132 14a6 6 0 1 0 7 7 5 5 0 1 1-7-7Z"
                    fill="#A8DFC1"
                  />
                </svg>
                <div className="relative z-10">
                  <div className="text-sm font-extrabold">
                    السلام عليكم، أحمد
                  </div>
                  <div className="mt-0.5 text-[11px] text-emerald-100/90">
                    اليوم {mockDailyAttendance.present} طالباً حاضرون من أصل{' '}
                    {mockDailyAttendance.total}
                  </div>
                </div>
              </div>

              {/* 3 compact KPI tiles */}
              <div className="mt-3 grid grid-cols-3 gap-2.5">
                <div className="rounded-xl border border-[#EFECE4] bg-[#FAF9F5] p-2.5">
                  <div className="tabular-nums text-lg font-extrabold text-ink">
                    48
                  </div>
                  <div className="text-[11px] text-muted">إجمالي الطلاب</div>
                </div>
                <div className="rounded-xl border border-[#EFECE4] bg-[#FAF9F5] p-2.5">
                  <div className="tabular-nums text-lg font-extrabold text-ink">
                    6
                  </div>
                  <div className="text-[11px] text-muted">المعلمون</div>
                </div>
                <div className="rounded-xl border border-[#EFECE4] bg-brand-soft/45 p-2.5">
                  <div className="tabular-nums text-lg font-extrabold text-brand">
                    92%
                  </div>
                  <div className="text-[11px] text-brand">الحضور اليوم</div>
                </div>
              </div>

              {/* Mini weekly chart + student Hifz rows */}
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12">
                {/* Mini bar chart */}
                <div className="rounded-xl border border-[#EFECE4] p-3 sm:col-span-5">
                  <div className="mb-2 text-[11px] font-bold text-ink">
                    حضور الأسبوع
                  </div>
                  <div className="flex h-20 items-end justify-between gap-1.5">
                    {previewBars.map((bar) => (
                      <div
                        key={bar.day}
                        className="flex flex-1 flex-col items-center gap-1"
                      >
                        <div className="flex h-14 w-full items-end">
                          <div
                            style={{ height: `${bar.percentage}%` }}
                            className={`w-full rounded-t-md ${
                              bar.isToday ? 'bg-gold' : 'bg-[#146346]'
                            }`}
                          />
                        </div>
                        <span className="text-[9px] text-muted">
                          {bar.day.slice(0, 3)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Mini student Hifz progress */}
                <div className="space-y-2.5 rounded-xl border border-[#EFECE4] p-3 sm:col-span-7">
                  <div className="text-[11px] font-bold text-ink">
                    تقدم الحفظ في الحلقات
                  </div>
                  {previewStudents.map((student) => (
                    <div
                      key={student.id}
                      className="rounded-lg bg-[#FAF9F5] p-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <Avatar
                            variant={student.avatarVariant}
                            palette={student.avatarPalette}
                            size="sm"
                            className="!h-7 !w-7"
                          />
                          <div className="min-w-0">
                            <div className="truncate text-xs font-bold text-ink">
                              {student.name}
                            </div>
                            <div className="truncate text-[10px] text-muted">
                              {student.surah} • {student.ayah}
                            </div>
                          </div>
                        </div>
                        <span className="tabular-nums text-[11px] font-bold text-brand">
                          {student.hifzProgress}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E8E4D8]">
                        <div
                          style={{ width: `${student.hifzProgress}%` }}
                          className="h-full rounded-full bg-gradient-to-l from-gold to-brand"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Subtle status pill anchored neatly */}
            <div className="mt-3 hidden items-center gap-2 rounded-2xl border border-[#E4DFD3] bg-white px-4 py-2.5 shadow-sm sm:inline-flex lg:absolute lg:-bottom-4 lg:right-6">
              <span className="h-2 w-2 rounded-full bg-brand" />
              <span className="text-xs font-bold text-ink">
                متابعة لحظية • 5 حلقات نشطة
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section
        id="features"
        className="border-t border-[#EAE6DC] bg-white/60 py-16 lg:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold text-brand">مزايا المنصة</span>
            <h2 className="mt-2 text-2xl font-extrabold text-ink sm:text-3xl">
              كل ما يحتاجه المشرف لإدارة المدرسة بدقة ووضوح
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted">
              أدوات عملية مصممة لبيئة المدارس القرآنية لتقليل الجهد الورقي
              وتوفير رؤية يومية شاملة.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, tone, title, description, tag }) => (
              <div
                key={title}
                className="flex flex-col justify-between rounded-2xl border border-[#EAE6DC] bg-white p-6 transition-colors hover:border-brand/30"
              >
                <div>
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${tone}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-ink">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {description}
                  </p>
                </div>
                <div className="mt-5 border-t border-[#F2EFE7] pt-3 text-xs font-semibold text-brand">
                  {tag}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workflow & Roles Section */}
      <section id="workflow" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-l from-[#145B40] via-[#104733] to-[#0D3928] p-7 text-white sm:p-10">
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-15"
            viewBox="0 0 600 300"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <pattern
                id="workflow-lattice"
                width="44"
                height="44"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M22 5L27 17L39 22L27 27L22 39L17 27L5 22L17 17Z"
                  stroke="rgba(255,255,255,0.28)"
                  strokeWidth="0.9"
                />
              </pattern>
            </defs>
            <rect width="600" height="300" fill="url(#workflow-lattice)" />
          </svg>

          <div className="relative z-10">
            <div className="max-w-2xl">
              <span className="text-xs font-bold text-gold">آلية العمل</span>
              <h2 className="mt-1.5 text-2xl font-extrabold sm:text-3xl">
                ثلاث خطوات لتنظيم حلقات المدرسة بالكامل
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
              {WORKFLOW_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-white/15 bg-white/[0.07] p-5 backdrop-blur-sm"
                >
                  <span className="tabular-nums inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gold text-xs font-extrabold text-white">
                    {item.step}
                  </span>
                  <h3 className="mt-3.5 text-base font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-emerald-100/85">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Roles Comparison */}
        <div id="roles" className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
          {ROLES.map(({ title, badge, icon: Icon, items }) => (
            <div
              key={title}
              className="rounded-2xl border border-[#EAE6DC] bg-white p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-ink">{title}</h3>
                    <p className="text-xs text-muted">{badge}</p>
                  </div>
                </div>
              </div>

              <ul className="mt-5 space-y-2.5 border-t border-[#F2EFE7] pt-4">
                {items.map((text) => (
                  <li
                    key={text}
                    className="flex items-start gap-2.5 text-sm text-ink"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                      aria-hidden="true"
                    />
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Closing Quranic Verse CTA & Footer */}
      <footer className="border-t border-[#EAE6DC] bg-white/75 py-14">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="font-quran text-2xl font-bold text-brand sm:text-3xl">
            «وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا»
          </p>
          <span className="mt-1 block text-xs text-muted">سورة المزمل</span>

          <h2 className="mt-6 text-xl font-extrabold text-ink sm:text-2xl">
            جاهز لإدارة مدرستك القرآنية؟
          </h2>
          <p className="mt-2 text-sm text-muted">
            سجّل الدخول بحساب المشرف للاطلاع على الإحصائيات وإدارة الحلقات.
          </p>

          <div className="mt-6">
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate(entryRoute)}
              className="px-8"
            >
              <span className="inline-flex items-center gap-2">
                <span>
                  {needsSetup ? 'ابدأ إعداد المدرسة' : 'الدخول إلى لوحة المشرف'}
                </span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </span>
            </Button>
          </div>

          <div className="mt-10 border-t border-[#EAE6DC] pt-6 text-xs text-muted">
            مدرسة القرآن • نظام إدارة مدارس تحفيظ القرآن الكريم • الإصدار 1.0 • ١٤٤٨ هـ
          </div>
        </div>
      </footer>
    </div>
  );
}
