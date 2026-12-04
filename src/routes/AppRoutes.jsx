import { useEffect, useMemo } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { ArrowRight, Layers } from 'lucide-react';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import MainLayout from '../components/layout/MainLayout';
import PageBanner from '../components/layout/PageBanner';
import { ROUTES } from '../constants/routes';
import Dashboard from '../pages/Dashboard/Dashboard';
import Login from '../pages/Login/Login';
import Setup from '../pages/Login/Setup';
import Welcome from '../pages/Login/Welcome';
import Students from '../pages/Students/Students';
import AddStudent from '../pages/Students/AddStudent';
import Groups from '../pages/Groups/Groups';
import Attendance from '../pages/Students/Attendance';
import Reports from '../pages/Reports/Reports';
import TeacherCreate from '../pages/Teachers/TeacherCreate';
import Teachers from '../pages/Teachers/Teachers';
import Payments from '../pages/Payments/Payments';
import QuranProgress from '../pages/QuranProgress/QuranProgress';
import Settings from '../pages/Settings/Settings';
import { StudentsProvider } from '../context/StudentsContext';
import { resetAllStores, useAuthStore, useSchoolStore } from '../stores';

const ALL_ROLES = ['ADMIN', 'TEACHER'];
const ADMIN_ONLY = ['ADMIN'];

function ProtectedRoute({ isAuthenticated, children }) {
  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }
  return children;
}

function PublicOnlyRoute({ isAuthenticated, children }) {
  if (isAuthenticated) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }
  return children;
}

function RoleRoute({ role, allowedRoles, children }) {
  if (!allowedRoles.includes(role)) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  return children;
}

function SectionPlaceholder({ title, subtitle }) {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <PageBanner title={title} subtitle={subtitle} />
      <Card className="flex flex-col items-center justify-center py-14 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <Layers className="h-7 w-7" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-lg font-bold text-ink">{title}</h3>
        <p className="mt-1.5 max-w-md text-sm text-muted">
          هذا القسم مخصص لوحدة فريق أخرى وسيتم ربطه بالواجهة الكاملة عند دمج
          بقية الوحدات.
        </p>
        <Button
          variant="primary"
          size="md"
          onClick={() => navigate(ROUTES.DASHBOARD)}
          icon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
          className="mt-6"
        >
          العودة إلى الرئيسية
        </Button>
      </Card>
    </div>
  );
}

const SECTION_ROUTES = [
  {
    path: ROUTES.GROUPS,
    title: 'المجموعات',
    subtitle: 'تنظيم حلقات التحفيظ والفئات العمرية والسعة والمعلمين.',
    roles: ALL_ROLES,
    element: <Groups />,
  },
  {
    path: ROUTES.ATTENDANCE,
    title: 'الحضور والغياب',
    subtitle: 'متابعة وتسجيل الحضور اليومي للطلاب عبر المجموعات.',
    roles: ALL_ROLES,
    element: <Attendance />,
  },
  {
    path: ROUTES.QURAN_PROGRESS,
    title: 'متابعة الحفظ',
    subtitle: 'رصد تقدم الطلاب في الحفظ والمراجعة اليومية.',
    roles: ALL_ROLES,
    element: <QuranProgress />,
  },
  {
    path: ROUTES.PAYMENTS,
    title: 'المدفوعات',
    subtitle: 'متابعة الرسوم الشهرية وحالات السداد والمتأخرات.',
    roles: ADMIN_ONLY,
    element: <Payments />,
  },
  {
    path: ROUTES.REPORTS,
    title: 'التقارير',
    subtitle: 'استعراض وتصدير تقارير الحضور والحفظ والمدفوعات.',
    roles: ALL_ROLES,
    element: <Reports />,
  },
  {
    path: ROUTES.SETTINGS,
    title: 'الإعدادات',
    subtitle: 'إدارة بيانات المدرسة وتفضيلات النظام العامة.',
    roles: ADMIN_ONLY,
    element: <Settings />,
  },
];

export default function AppRoutes() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const logout = useAuthStore((state) => state.logout);
  const school = useSchoolStore((state) => state.school);
  const fetchSchool = useSchoolStore((state) => state.fetchSchool);

  useEffect(() => {
    if (isAuthenticated) fetchSchool();
  }, [fetchSchool, isAuthenticated]);

  // Header/MainLayout currently expect name/role/email.
  // The backend user only has username/role/teacherId.
  const supervisor = useMemo(() => {
    if (!user) return null;

    return {
      ...user,
      name:
        user.role === 'ADMIN'
          ? school?.directorName || school?.name || user.username
          : user.username,
      role: user.role === 'ADMIN' ? 'مدير المدرسة' : 'معلم',
      email: '',
    };
  }, [user, school]);

  const handleLogout = async () => {
    await logout();
    resetAllStores();
  };

  return (
    <Routes>
      <Route
        path="/"
        element={
          <Navigate
            to={isAuthenticated ? ROUTES.DASHBOARD : ROUTES.WELCOME}
            replace
          />
        }
      />

      <Route
        path={ROUTES.WELCOME}
        element={
          <PublicOnlyRoute isAuthenticated={isAuthenticated}>
            <Welcome />
          </PublicOnlyRoute>
        }
      />

      <Route
        path={ROUTES.SETUP}
        element={
          <PublicOnlyRoute isAuthenticated={isAuthenticated}>
            <Setup />
          </PublicOnlyRoute>
        }
      />

      <Route
        path={ROUTES.LOGIN}
        element={
          <PublicOnlyRoute isAuthenticated={isAuthenticated}>
            <Login />
          </PublicOnlyRoute>
        }
      />

      <Route
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <StudentsProvider>
              <MainLayout
                supervisor={supervisor}
                schoolName={school?.name}
                role={user?.role}
                onLogout={handleLogout}
              />
            </StudentsProvider>
          </ProtectedRoute>
        }
      >
        <Route path={ROUTES.DASHBOARD} element={<Dashboard />} />
        <Route path={ROUTES.STUDENTS} element={<Students />} />
        <Route
          path={ROUTES.STUDENT_NEW}
          element={
            <RoleRoute role={user?.role} allowedRoles={ADMIN_ONLY}>
              <AddStudent />
            </RoleRoute>
          }
        />

        <Route
          path={ROUTES.TEACHERS}
          element={
            <RoleRoute role={user?.role} allowedRoles={ADMIN_ONLY}>
              <Teachers />
            </RoleRoute>
          }
        />

        <Route
          path={ROUTES.TEACHER_NEW}
          element={
            <RoleRoute role={user?.role} allowedRoles={ADMIN_ONLY}>
              <TeacherCreate />
            </RoleRoute>
          }
        />

        {SECTION_ROUTES.map((section) => (
          <Route
            key={section.path}
            path={section.path}
            element={
              <RoleRoute role={user?.role} allowedRoles={section.roles}>
                {section.element || (
                  <SectionPlaceholder
                    title={section.title}
                    subtitle={section.subtitle}
                  />
                )}
              </RoleRoute>
            }
          />
        ))}
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
