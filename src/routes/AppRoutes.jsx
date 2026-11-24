import { useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { ArrowRight, Layers } from 'lucide-react';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import MainLayout from '../components/layout/MainLayout';
import PageBanner from '../components/layout/PageBanner';
import { ROUTES } from '../constants/routes';
import Dashboard from '../pages/Dashboard/Dashboard';
import Login from '../pages/Login/Login';
import Welcome from '../pages/Login/Welcome';
import Students from '../pages/Students/Students';
import AddStudent from '../pages/Students/AddStudent';
import TeacherCreate from '../pages/Teachers/TeacherCreate';
import Teachers from '../pages/Teachers/Teachers';
import { StudentsProvider } from '../context/StudentsContext';
import { clearStoredSession, getStoredSession } from '../services/api';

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
    subtitle: 'تنظيم حلقات التحفيظ والمستويات والأوقات المقررة.',
  },
  {
    path: ROUTES.ATTENDANCE,
    title: 'الحضور والغياب',
    subtitle: 'متابعة وتسجيل الحضور اليومي للطلاب عبر المجموعات.',
  },
  {
    path: ROUTES.QURAN_PROGRESS,
    title: 'متابعة الحفظ',
    subtitle: 'رصد تقدم الطلاب في الحفظ والمراجعة اليومية.',
  },
  {
    path: ROUTES.PAYMENTS,
    title: 'المدفوعات',
    subtitle: 'متابعة الرسوم الشهرية وحالات السداد والمتأخرات.',
  },
  {
    path: ROUTES.REPORTS,
    title: 'التقارير',
    subtitle: 'استعراض وتصدير تقارير الحضور والحفظ والمدفوعات.',
  },
  {
    path: ROUTES.SETTINGS,
    title: 'الإعدادات',
    subtitle: 'إدارة بيانات المدرسة وتفضيلات النظام العامة.',
  },
];

export default function AppRoutes() {
  const [session, setSession] = useState(() => getStoredSession());
  const isAuthenticated = Boolean(session);

  const handleLoginSuccess = (nextSession) => {
    setSession(nextSession);
  };

  const handleLogout = () => {
    clearStoredSession();
    setSession(null);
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
        path={ROUTES.LOGIN}
        element={
          <PublicOnlyRoute isAuthenticated={isAuthenticated}>
            <Login onLoginSuccess={handleLoginSuccess} />
          </PublicOnlyRoute>
        }
      />

      <Route
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <StudentsProvider>
              <MainLayout supervisor={session} onLogout={handleLogout} />
            </StudentsProvider>
          </ProtectedRoute>
        }
      >
        <Route path={ROUTES.DASHBOARD} element={<Dashboard />} />
        <Route path={ROUTES.STUDENTS} element={<Students />} />
        <Route path={ROUTES.STUDENT_NEW} element={<AddStudent />} />
        <Route path={ROUTES.TEACHERS} element={<Teachers />} />
        <Route path={ROUTES.TEACHER_NEW} element={<TeacherCreate />} />
        {SECTION_ROUTES.map((section) => (
          <Route
            key={section.path}
            path={section.path}
            element={
              <SectionPlaceholder
                title={section.title}
                subtitle={section.subtitle}
              />
            }
          />
        ))}
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
