import { useOutletContext } from 'react-router-dom';
import AlertsPanel from '../../components/dashboard/AlertsPanel';
import DailyAttendanceStatus from '../../components/dashboard/DailyAttendanceStatus';
import QuickActions from '../../components/dashboard/QuickActions';
import RecentStudentsList from '../../components/dashboard/RecentStudentsList';
import StatCard from '../../components/dashboard/StatCard';
import WeeklyAttendanceChart from '../../components/dashboard/WeeklyAttendanceChart';
import PageBanner from '../../components/layout/PageBanner';
import {
  mockAlerts,
  mockCurrentDate,
  mockDailyAttendance,
  mockDashboardStats,
} from '../../data/mockData';

export default function Dashboard() {
  const outletContext = useOutletContext() || {};
  const supervisor = outletContext.supervisor;
  const searchQuery = outletContext.searchQuery || '';
  const alerts = outletContext.alerts || mockAlerts;
  const markAlertRead = outletContext.markAlertRead;
  const markAllAlertsRead = outletContext.markAllAlertsRead;

  const firstName = supervisor?.firstName || 'أحمد';

  return (
    <div className="space-y-5">
      {/* Hero Banner */}
      <PageBanner
        title={`السلام عليكم، ${firstName}`}
        subtitle={`اليوم ${mockDailyAttendance.present} طالباً حاضرون من أصل ${mockDailyAttendance.total}، وتنتظرك 3 مدفوعات متأخرة.`}
        dateInfo={mockCurrentDate}
      />

      {/* KPI Summary Cards */}
      <section aria-label="ملخص الإحصائيات">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {mockDashboardStats.map((stat) => (
            <StatCard key={stat.id} stat={stat} />
          ))}
        </div>
      </section>

      {/* Charts & Analytics Row */}
      <section
        aria-label="الرسوم البيانية وإحصائيات الحضور"
        className="grid grid-cols-1 gap-5 lg:grid-cols-12"
      >
        <div className="lg:col-span-8">
          <WeeklyAttendanceChart />
        </div>
        <div className="lg:col-span-4">
          <DailyAttendanceStatus />
        </div>
      </section>

      {/* Recent Activity, Quick Actions & Alerts Row */}
      <section
        aria-label="الأنشطة الحديثة والمهام السريعة والتنبيهات"
        className="grid grid-cols-1 gap-5 lg:grid-cols-12"
      >
        <div className="lg:col-span-5">
          <RecentStudentsList searchQuery={searchQuery} />
        </div>
        <div className="lg:col-span-3">
          <QuickActions />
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
