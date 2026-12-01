import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, ChevronDown, LogOut, Menu, Settings, User } from 'lucide-react';
import { ROUTE_TITLES } from '../../constants/navigation';
import { ROUTES } from '../../constants/routes';
import { useGroupStore } from '../../stores';
import { fullName } from '../../utils/apiFormat';
import Avatar from '../common/Avatar';
import SearchInput from '../common/SearchInput';

export default function Header({
  supervisor,
  searchQuery = '',
  onSearchChange,
  onOpenMobileMenu,
  onLogout,
  alerts = [],
  onMarkAlertRead,
  onMarkAllAlertsRead,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const groups = useGroupStore((state) => state.groups);
  const fetchGroups = useGroupStore((state) => state.fetchGroups);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const pageTitle = ROUTE_TITLES[location.pathname] || 'لوحة التحكم';
  const isDashboard = location.pathname === ROUTES.DASHBOARD;
  const unreadCount = alerts.filter((item) => item.unread).length;
  const assignedTeacher = groups
    .flatMap((group) => (Array.isArray(group.teachers) ? group.teachers : []))
    .find(
      (teacher) => String(teacher.id) === String(supervisor?.teacherId)
    );
  const displayName =
    fullName(assignedTeacher) || supervisor?.name || 'المستخدم';

  useEffect(() => {
    if (supervisor?.teacherId != null) {
      fetchGroups({ limit: 100 });
    }
  }, [fetchGroups, supervisor?.teacherId]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <header className="bg-canvas px-4 pt-4 pb-2 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-3">
        {/* Right side (RTL start): mobile menu + page title (subtle on desktop non-dashboard) */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="فتح القائمة الجانبية"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-white text-ink transition-colors hover:border-brand/40 hover:text-brand lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <h2
            className={`text-base font-bold text-ink sm:text-lg ${isDashboard ? 'lg:hidden' : ''
              }`}
          >
            {pageTitle}
          </h2>
        </div>

        {/* Center search bar matching design/index.png */}
        <div className="order-3 w-full md:order-2 md:max-w-md md:flex-1">
          <SearchInput
            value={searchQuery}
            onChange={onSearchChange}
            placeholder="ابحث عن طالب، معلم، مجموعة..."
            ariaLabel="البحث في لوحة التحكم"
          />
        </div>

        {/* Left side (RTL end): notifications + borderless supervisor profile */}
        <div className="order-2 flex items-center gap-4 md:order-3">
          {/* Notification button */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setProfileOpen(false);
              }}
              aria-label="الإشعارات"
              aria-expanded={notifOpen}
              className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-[#EAE6DC] bg-white text-ink shadow-[0_1px_2px_rgba(14,61,38,0.03)] transition-colors hover:border-brand/35"
            >
              <Bell className="h-5 w-5 text-gold" aria-hidden="true" />
              {unreadCount > 0 ? (
                <span className="tabular-nums absolute -top-1 -left-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-danger px-1 text-[11px] font-bold text-white">
                  {unreadCount}
                </span>
              ) : null}
            </button>

            {notifOpen ? (
              <div className="absolute left-0 z-30 mt-2 w-80 rounded-2xl border border-line bg-white p-3 shadow-lg">
                <div className="flex items-center justify-between border-b border-line px-2 pb-2.5">
                  <span className="text-sm font-bold text-ink">التنبيهات</span>
                  {unreadCount > 0 ? (
                    <button
                      type="button"
                      onClick={onMarkAllAlertsRead}
                      className="text-[11px] font-semibold text-brand hover:underline"
                    >
                      تحديد الكل كمقروء
                    </button>
                  ) : (
                    <span className="text-[11px] text-muted">الكل مقروء</span>
                  )}
                </div>
                <ul className="mt-2 max-h-64 space-y-1 overflow-y-auto">
                  {alerts.slice(0, 4).map((alert) => (
                    <li key={alert.id}>
                      <button
                        type="button"
                        onClick={() => onMarkAlertRead?.(alert.id)}
                        className={`w-full rounded-xl p-2.5 text-right transition-colors hover:bg-canvas ${alert.unread ? 'bg-brand-soft/35' : ''
                          }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 text-xs font-bold text-ink">
                            {alert.unread ? (
                              <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                            ) : null}
                            {alert.title}
                          </span>
                          <span className="text-[11px] text-muted">
                            {alert.time}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-muted">
                          {alert.description}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          {/* Borderless supervisor profile trigger matching design/index.png */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => {
                setProfileOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              aria-expanded={profileOpen}
              className="flex items-center gap-2.5 rounded-xl py-1 px-1.5 text-right transition-colors hover:bg-black/[0.03]"
            >
              <Avatar variant="supervisor" size="md" />
              <div className="hidden sm:block">
                <div className="text-sm font-bold leading-tight text-ink">
                  {displayName}
                </div>
                <div className="text-xs text-muted">
                  {supervisor?.role || 'مستخدم'}
                </div>
              </div>
              <ChevronDown
                className="hidden h-4 w-4 text-muted sm:block"
                aria-hidden="true"
              />
            </button>

            {profileOpen ? (
              <div className="absolute left-0 z-30 mt-2 w-56 rounded-2xl border border-line bg-white p-2 shadow-lg">
                <div className="border-b border-line px-3 py-2.5">
                  <div className="text-sm font-bold text-ink">
                    {displayName}
                  </div>
                  <div className="truncate text-xs text-muted">
                    {supervisor?.username || supervisor?.email || '—'}
                  </div>
                </div>
                <div className="mt-1.5 space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate(ROUTES.DASHBOARD);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-ink transition-colors hover:bg-canvas"
                  >
                    <User className="h-4 w-4 text-muted" aria-hidden="true" />
                    <span>لوحة التحكم</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate(ROUTES.SETTINGS);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-ink transition-colors hover:bg-canvas"
                  >
                    <Settings className="h-4 w-4 text-muted" aria-hidden="true" />
                    <span>الإعدادات</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout?.();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-danger transition-colors hover:bg-danger-soft"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>تسجيل الخروج</span>
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
