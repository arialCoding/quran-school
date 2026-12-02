import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, Settings, User } from 'lucide-react';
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
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const groups = useGroupStore((state) => state.groups);
  const fetchGroups = useGroupStore((state) => state.fetchGroups);
  const [profileOpen, setProfileOpen] = useState(false);

  const profileRef = useRef(null);

  const pageTitle = ROUTE_TITLES[location.pathname] || 'لوحة التحكم';
  const isDashboard = location.pathname === ROUTES.DASHBOARD;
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
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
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

        {/* Left side (RTL end): borderless supervisor profile */}
        <div className="order-2 flex items-center gap-4 md:order-3">
          {/* Borderless supervisor profile trigger matching design/index.png */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => {
                setProfileOpen((prev) => !prev);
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
