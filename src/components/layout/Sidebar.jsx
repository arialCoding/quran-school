import { NavLink } from 'react-router-dom';
import {
  BookOpen,
  LogOut,
  PanelRightClose,
  PanelRightOpen,
  X,
} from 'lucide-react';
import { NAV_ITEMS } from '../../constants/navigation';


export default function Sidebar({
  collapsed = false,
  role,
  schoolName,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
  onLogout,
}) {
  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.roles || item.roles.includes(role)
  );

  return (
    <>
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      ) : null}

      <aside
        aria-label="القائمة الجانبية"
        className={`fixed inset-y-0 right-0 z-50 flex flex-col bg-[#0F3D2B] text-emerald-50 transition-all duration-200 lg:sticky lg:top-0 lg:z-20 lg:h-screen lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : 'translate-x-full'
          } ${collapsed ? 'lg:w-20' : 'w-64'}`}
      >
        {/* Brand header */}
        <div className="flex items-center justify-between gap-2 px-4 pt-6 pb-5">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold text-white shadow-sm"
              aria-hidden="true"
            >
              <BookOpen className="h-5 w-5" />
            </div>
            {!collapsed ? (
              <div className="min-w-0">
                <div className="font-quran text-xl font-bold leading-tight text-white truncate">
                  {schoolName || 'مدرسة القرآن'}
                </div>
                <div className="text-[11px] text-emerald-200/70 truncate">
                  إدارة مدرسة تحفيظ القرآن
                </div>
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'توسيع القائمة الجانبية' : 'طي القائمة الجانبية'}
            title={collapsed ? 'توسيع القائمة' : 'طي القائمة'}
            className="hidden lg:inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-emerald-200/70 transition-colors hover:bg-white/[0.08] hover:text-white"
          >
            {collapsed ? (
              <PanelRightOpen className="h-4 w-4" aria-hidden="true" />
            ) : (
              <PanelRightClose className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="إغلاق القائمة"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-emerald-100 hover:bg-white/10 lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="flex-1 space-y-1 overflow-y-auto px-3 py-1"
        >
          {visibleItems.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              onClick={onCloseMobile}
              title={collapsed ? label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-colors duration-150 ${collapsed ? 'lg:justify-center lg:px-2' : ''
                } ${isActive
                  ? 'bg-white text-[#0F3D2B] font-bold shadow-sm'
                  : 'font-medium text-emerald-100/80 hover:bg-white/[0.08] hover:text-white'
                }`
              }
            >
              <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              {!collapsed ? <span className="truncate">{label}</span> : null}
            </NavLink>
          ))}
        </nav>

        {/* Logout + Quranic verse footer */}
        <div className="space-y-3 border-t border-white/[0.08] px-3 py-4">
          <button
            type="button"
            onClick={onLogout}
            title={collapsed ? 'تسجيل الخروج' : undefined}
            className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-emerald-100/80 transition-colors hover:bg-white/[0.08] hover:text-white ${collapsed ? 'lg:justify-center lg:px-2' : ''
              }`}
          >
            <LogOut className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            {!collapsed ? <span>تسجيل الخروج</span> : null}
          </button>

          {!collapsed ? (
            <div className="rounded-2xl border border-white/[0.07] bg-black/15 px-4 py-3 text-center">
              <p className="font-quran text-base text-emerald-50">
                «وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا»
              </p>
              <span className="mt-1 block text-[11px] text-emerald-200/65">
                سورة المزمل
              </span>
            </div>
          ) : null}
        </div>
      </aside>
    </>
  );
}
