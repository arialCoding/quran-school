import { useEffect, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import AlertsPanel from '../../components/dashboard/AlertsPanel';
import DailyAttendanceStatus from '../../components/dashboard/DailyAttendanceStatus';
import QuickActions from '../../components/dashboard/QuickActions';
import RecentStudentsList from '../../components/dashboard/RecentStudentsList';
import StatCard from '../../components/dashboard/StatCard';
import WeeklyAttendanceChart from '../../components/dashboard/WeeklyAttendanceChart';
import ErrorNotice from '../../components/common/ErrorNotice';
import PageBanner from '../../components/layout/PageBanner';
import {
  useAttendanceStore,
  useAuthStore,
  useGroupStore,
  useReportStore,
  useStudentStore,
} from '../../stores';
import {
  formatMoney,
  formatNumber,
  fullName,
  sumAttendanceStats,
  todayDateInfo,
} from '../../utils/apiFormat';

export default function Dashboard() {
  const outletContext = useOutletContext() || {};
  const supervisor = outletContext.supervisor;
  const searchQuery = outletContext.searchQuery || '';
  const alerts = outletContext.alerts || [];
  const markAlertRead = outletContext.markAlertRead;
  const markAllAlertsRead = outletContext.markAllAlertsRead;

  const role = useAuthStore((state) => state.user?.role);
  const isAdmin = role === 'ADMIN';

  const dashboard = useReportStore((state) => state.dashboard);
  const dashboardError = useReportStore((state) => state.error);

  const groups = useGroupStore((state) => state.groups);
  const groupsError = useGroupStore((state) => state.error);

  const groupStatsById = useAttendanceStore(
    (state) => state.groupStatsById
  );
  const attendanceError = useAttendanceStore((state) => state.error);

  const students = useStudentStore((state) => state.students);
  const studentsLoading = useStudentStore((state) => state.loading);
  const fetchStudents = useStudentStore((state) => state.fetchStudents);

  const assignedTeacher = groups
    .flatMap((group) => (Array.isArray(group.teachers) ? group.teachers : []))
    .find((teacher) => String(teacher.id) === String(supervisor?.teacherId));
  const bannerName =
    fullName(assignedTeacher) || supervisor?.name || supervisor?.username;

  useEffect(() => {
    fetchStudents({ page: 1, limit: 5 });
  }, [fetchStudents]);

  const todayStats = useMemo(
    () =>
      sumAttendanceStats(
        groups.map((group) => groupStatsById[String(group.id)])
      ),
    [groups, groupStatsById]
  );

  const stats = useMemo(() => {
    const items = [
      {
        id: 'students',
        label: 'إجمالي الطلاب',
        value: formatNumber(dashboard?.totalStudents),
        icon: 'users',
        tone: 'emerald',
        trend: 'طالب مسجل',
        trendType: 'neutral',
      },
      {
        id: 'groups',
        label: 'المجموعات',
        value: formatNumber(dashboard?.totalGroups),
        icon: 'groups',
        tone: 'amber',
        trend: 'مجموعة نشطة',
        trendType: 'neutral',
      },
      {
        id: 'attendance',
        label: 'نسبة الحضور',
        value: `${formatNumber(dashboard?.attendanceRate)}%`,
        icon: 'attendance',
        tone: 'emerald',
        trend: 'خلال الشهر الحالي',
        trendType: 'neutral',
      },
      {
        id: 'memorization',
        label: 'جلسات الحفظ',
        value: formatNumber(dashboard?.memorizationSessionsThisMonth),
        icon: 'memorization',
        tone: 'indigo',
        trend: 'هذا الشهر',
        trendType: 'neutral',
      },
    ];

    if (isAdmin) {
      items.splice(1, 0, {
        id: 'teachers',
        label: 'المعلمون',
        value: formatNumber(dashboard?.totalTeachers),
        icon: 'teachers',
        tone: 'indigo',
        trend: 'في فريق التعليم',
        trendType: 'neutral',
      });

      items.push({
        id: 'income',
        label: 'مدخول الشهر',
        value: formatMoney(dashboard?.monthlyIncomeMinor ?? 0),
        icon: 'income',
        tone: 'rose',
        trend: 'هذا الشهر',
        trendType: 'neutral',
      });
    }

    return items;
  }, [dashboard, isAdmin]);

  const dateInfo = useMemo(() => todayDateInfo(), []);

  const subtitle = dashboard
    ? `${formatNumber(dashboard.totalStudents)} طالباً في ${formatNumber(
        dashboard.totalGroups
      )} مجموعة، وسُجّلت ${formatNumber(
        todayStats.totalRecords
      )} حالة حضور اليوم.`
    : 'جارٍ تحميل ملخص المدرسة…';

  return (
    <div className="space-y-5">
      <PageBanner
        title={
          bannerName ? `السلام عليكم، ${bannerName}` : 'السلام عليكم'
        }
        subtitle={subtitle}
        dateInfo={dateInfo}
      />

      <ErrorNotice error={dashboardError || groupsError || attendanceError} />

      <section aria-label="ملخص الإحصائيات">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <StatCard key={stat.id} stat={stat} />
          ))}
        </div>
      </section>

      <section
        aria-label="الرسوم البيانية وإحصائيات الحضور"
        className="grid grid-cols-1 gap-5 lg:grid-cols-12"
      >
        <div className="lg:col-span-8">
          <WeeklyAttendanceChart groups={groups} />
        </div>
        <div className="lg:col-span-4">
          <DailyAttendanceStatus stats={todayStats} />
        </div>
      </section>

      <section
        aria-label="الأنشطة الحديثة والمهام السريعة والتنبيهات"
        className="grid grid-cols-1 gap-5 lg:grid-cols-12"
      >
        <div className="lg:col-span-5">
          <RecentStudentsList
            students={students}
            loading={studentsLoading}
            searchQuery={searchQuery}
          />
        </div>
        <div className="lg:col-span-3">
          <QuickActions role={role} />
        </div>
        <div className="lg:col-span-4">
          <AlertsPanel
            alerts={alerts}
            onMarkAlertRead={markAlertRead}
            onMarkAllAlertsRead={markAllAlertsRead}
          />
        </div>
      </section>
    </div>
  );
}
