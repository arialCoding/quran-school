import { formatNumber, groupCapacityPercent } from './apiFormat';

export function buildAlerts({
  dashboard,
  groups = [],
  groupStatsById = {},
  role,
}) {
  const alerts = [];
  const isAdmin = role === 'ADMIN';

  if (dashboard) {
    if (isAdmin && Number(dashboard.monthlyIncomeMinor) === 0) {
      alerts.push({
        id: 'income-empty',
        title: 'لا توجد مدفوعات هذا الشهر',
        description: 'لم يُسجّل أي مدخول حتى الآن. راجع صفحة المدفوعات.',
        time: 'هذا الشهر',
        type: 'warning',
        unread: true,
      });
    }

    if (Number(dashboard.memorizationSessionsThisMonth) > 0) {
      alerts.push({
        id: 'memorization-progress',
        title: 'جلسات الحفظ هذا الشهر',
        description: `${formatNumber(
          dashboard.memorizationSessionsThisMonth
        )} جلسة مسجلة حتى الآن.`,
        time: 'هذا الشهر',
        type: 'success',
        unread: false,
      });
    }
  }

  groups.forEach((group) => {
    if (groupCapacityPercent(group) >= 100) {
      alerts.push({
        id: `capacity-${group.id}`,
        title: 'المجموعة وصلت إلى سعتها',
        description: `${group.name}: ${group.currentCapacity}/${group.maxCapacity}.`,
        time: 'الآن',
        type: 'warning',
        unread: true,
      });
    }

    if (!Array.isArray(group.teachers) || group.teachers.length === 0) {
      alerts.push({
        id: `no-teacher-${group.id}`,
        title: 'مجموعة بدون معلم',
        description: `${group.name} لا يوجد لها معلم مسند حالياً.`,
        time: 'الآن',
        type: 'info',
        unread: false,
      });
    }

    const stats = groupStatsById[String(group.id)];

    if (
      stats &&
      Number(stats.eligible) > 0 &&
      Number(stats.attendanceRate) < 75
    ) {
      alerts.push({
        id: `attendance-${group.id}`,
        title: 'انخفاض نسبة الحضور',
        description: `${group.name}: ${formatNumber(
          stats.attendanceRate
        )}% اليوم.`,
        time: 'اليوم',
        type: 'danger',
        unread: true,
      });
    }
  });

  return alerts.slice(0, 8);
}