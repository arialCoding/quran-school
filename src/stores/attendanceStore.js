import { create } from 'zustand';
import { api } from '../services/api/client';
import {
  getItems,
  normalizeList,
  sameId,
  toApiError,
  updateItemIfPresent,
} from './storeHelpers';
import { mapWithConcurrency } from '../utils/async';

const createInitialState = () => ({
  sessions: [],
  sessionsPagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
  currentSession: null,
  groupSessionsGroupId: null,

  attendance: [],
  currentAttendanceSessionId: null,

  studentAttendance: [],
  studentAttendancePagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  },
  studentAttendanceStudentId: null,

  groupStats: null,
  groupStatsGroupId: null,
  groupStatsById: {},
  attendanceSeries: {},

  loading: false,
  saving: false,
  error: null,
});

export const useAttendanceStore = create((set) => ({
  ...createInitialState(),

  clearError: () => set({ error: null }),
  clearCurrentSession: () => set({ currentSession: null }),

  createSession: async (payload) => {
    set({ saving: true, error: null });

    try {
      const response = await api.post('/sessions', payload);
      const session = { ...payload, ...(response.data ?? {}) };

      set((state) => ({
        currentSession: session,
        sessions: sameId(state.groupSessionsGroupId, session.groupId)
          ? [session, ...state.sessions]
          : state.sessions,
      }));

      return session;
    } catch (error) {
      set({ error: toApiError(error) });
      throw error;
    } finally {
      set({ saving: false });
    }
  },

  fetchGroupSessions: async (groupId, params = {}) => {
    set({ loading: true, error: null });

    try {
      const response = await api.get(`/groups/${groupId}/sessions`, {
        params,
      });
      const { items, pagination } = normalizeList(response.data);

      set({
        sessions: items,
        sessionsPagination: pagination,
        groupSessionsGroupId: groupId,
      });

      return items;
    } catch (error) {
      set({ error: toApiError(error) });
      return [];
    } finally {
      set({ loading: false });
    }
  },

  recordAttendance: async (sessionId, records) => {
    set({ saving: true, error: null });

    try {
      const response = await api.post(`/sessions/${sessionId}/attendance`, {
        records,
      });
      const items = getItems(response.data);

      set({
        attendance: items,
        currentAttendanceSessionId: sessionId,
      });

      return items;
    } catch (error) {
      set({ error: toApiError(error) });
      throw error;
    } finally {
      set({ saving: false });
    }
  },

  fetchSessionAttendance: async (sessionId) => {
    set({ loading: true, error: null });

    try {
      const response = await api.get(`/sessions/${sessionId}/attendance`);
      const items = getItems(response.data);

      set({
        attendance: items,
        currentAttendanceSessionId: sessionId,
      });

      return items;
    } catch (error) {
      set({ error: toApiError(error) });
      return [];
    } finally {
      set({ loading: false });
    }
  },

  updateAttendance: async (attendanceId, payload) => {
    set({ saving: true, error: null });

    try {
      const response = await api.patch(`/attendance/${attendanceId}`, payload);
      const record = {
        ...payload,
        ...(response.data ?? {}),
        id: response.data?.id ?? attendanceId,
      };

      set((state) => ({
        attendance: updateItemIfPresent(state.attendance, record),
        studentAttendance: updateItemIfPresent(
          state.studentAttendance,
          record
        ),
      }));

      return record;
    } catch (error) {
      set({ error: toApiError(error) });
      throw error;
    } finally {
      set({ saving: false });
    }
  },

  fetchStudentAttendance: async (studentId, params = {}) => {
    set({ loading: true, error: null });

    try {
      const response = await api.get(`/students/${studentId}/attendance`, {
        params,
      });
      const { items, pagination } = normalizeList(response.data);

      set({
        studentAttendance: items,
        studentAttendancePagination: pagination,
        studentAttendanceStudentId: studentId,
      });

      return items;
    } catch (error) {
      set({ error: toApiError(error) });
      return [];
    } finally {
      set({ loading: false });
    }
  },

  fetchGroupAttendanceStats: async (groupId, params = {}) => {
    set({ loading: true, error: null });

    try {
      const response = await api.get(`/groups/${groupId}/attendance/stats`, {
        params,
      });

      set((state) => ({
        groupStats: response.data,
        groupStatsGroupId: groupId,
        groupStatsById: {
          ...state.groupStatsById,
          [String(groupId)]: response.data,
        },
      }));

      return response.data;
    } catch (error) {
      set({ error: toApiError(error) });
      return null;
    } finally {
      set({ loading: false });
    }
  },

  fetchGroupsAttendanceStats: async (groupIds = [], params = {}) => {
    const ids = [...new Set(groupIds.map((id) => String(id)))];
    if (ids.length === 0) return {};

    set({ loading: true, error: null });

    try {
      const results = await Promise.allSettled(
        ids.map(async (groupId) => {
          const response = await api.get(
            `/groups/${groupId}/attendance/stats`,
            { params }
          );
          return [groupId, response.data];
        })
      );

      const next = {};

      results.forEach((result) => {
        if (result.status === 'fulfilled') {
          const [groupId, stats] = result.value;
          next[groupId] = stats;
        }
      });

      set((state) => ({
        groupStatsById: { ...state.groupStatsById, ...next },
      }));

      return next;
    } catch (error) {
      set({ error: toApiError(error) });
      return {};
    } finally {
      set({ loading: false });
    }
  },

  /**
   * Fetches one attendance-stats result per group per day.
   * Used by the dashboard weekly chart.
   */
  fetchAttendanceSeries: async (groupIds = [], days = []) => {
    const ids = [...new Set(groupIds.map((id) => String(id)))];
    const dayKeys = [...new Set(days)];

    if (ids.length === 0 || dayKeys.length === 0) {
      set({ attendanceSeries: {} });
      return {};
    }

    set({ loading: true, error: null });

    try {
      const pairs = dayKeys.flatMap((day) =>
        ids.map((groupId) => ({ day, groupId }))
      );

      const results = await mapWithConcurrency(pairs, 4, async (pair) => {
        try {
          const response = await api.get(
            `/groups/${pair.groupId}/attendance/stats`,
            { params: { from: pair.day, to: pair.day } }
          );

          return { ...pair, stats: response.data };
        } catch {
          return { ...pair, stats: null };
        }
      });

      const series = {};

      results.forEach(({ day, groupId, stats }) => {
        if (!series[day]) series[day] = {};
        series[day][groupId] = stats;
      });

      set({ attendanceSeries: series });
      return series;
    } catch (error) {
      set({ error: toApiError(error) });
      return {};
    } finally {
      set({ loading: false });
    }
  },

  reset: () => set({ ...createInitialState() }),
}));