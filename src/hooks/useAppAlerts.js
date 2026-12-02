import { useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import {
  useAttendanceStore,
  useAuthStore,
  useGroupStore,
  useReportStore,
} from '../stores';
import { todayISO } from '../utils/apiFormat';
import { buildAlerts } from '../utils/alerts';

export function useAppAlerts() {
  const { pathname } = useLocation();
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
  }, [fetchGroups]);

  // Refresh dashboard metrics on navigation so attendance and income reflect
  // records saved on other pages without requiring a full app reload.
  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard, pathname]);

  const groupIdsKey = groups.map((group) => group.id).join(',');

  useEffect(() => {
    if (!groupIdsKey) return;

    fetchGroupsAttendanceStats(
      groups.map((group) => group.id),
      { from: todayISO(), to: todayISO() }
    );
  }, [fetchGroupsAttendanceStats, groupIdsKey, pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  return useMemo(
    () => buildAlerts({ dashboard, groups, groupStatsById, role }),
    [dashboard, groups, groupStatsById, role]
  );
}