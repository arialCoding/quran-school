import { useEffect, useMemo } from 'react';
import {
  useAttendanceStore,
  useAuthStore,
  useGroupStore,
  useReportStore,
} from '../stores';
import { todayISO } from '../utils/apiFormat';
import { buildAlerts } from '../utils/alerts';

export function useAppAlerts() {
  const role = useAuthStore((state) => state.user?.role);

  const groups = useGroupStore((state) => state.groups);
  const fetchGroups = useGroupStore((state) => state.fetchGroups);

  const dashboard = useReportStore((state) => state.dashboard);
  const fetchDashboard = useReportStore((state) => state.fetchDashboard);

  const groupStatsById = useAttendanceStore(
    (state) => state.groupStatsById
  );
  const fetchGroupsAttendanceStats = useAttendanceStore(
    (state) => state.fetchGroupsAttendanceStats
  );

  useEffect(() => {
    fetchGroups({ limit: 100 });
    fetchDashboard();
  }, [fetchGroups, fetchDashboard]);

  const groupIdsKey = groups.map((group) => group.id).join(',');

  useEffect(() => {
    if (!groupIdsKey) return;

    fetchGroupsAttendanceStats(
      groups.map((group) => group.id),
      { from: todayISO(), to: todayISO() }
    );
  }, [fetchGroupsAttendanceStats, groupIdsKey]); // eslint-disable-line react-hooks/exhaustive-deps

  return useMemo(
    () => buildAlerts({ dashboard, groups, groupStatsById, role }),
    [dashboard, groups, groupStatsById, role]
  );
}