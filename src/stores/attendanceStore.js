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

  // Attendance page: one group's sessions for one day. Kept separate from the
  // shared loading/error flags above so it never affects other screens.
  // groupDay: { groupId, date, students, sessions: [{ ...session, records }] }
  groupDay: null,
  groupDayLoading: false,
  groupDaySaving: false,
  groupDayError: null,
});

const MAX_PAGE_SIZE = 100;

let groupDayRequestId = 0;

// Loads every page of a paginated list endpoint.
async function fetchAllPages(path, params = {}) {
  const all = [];
  let page = 1;
  let totalPages = 1;

  do {
    const response = await api.get(path, {
      params: { ...params, page, limit: MAX_PAGE_SIZE },
    });
    const { items, pagination } = normalizeList(response.data);
    all.push(...items);
    totalPages = pagination.totalPages || 1;
    page += 1;
  } while (page <= totalPages);

  return all;
}

/**
 * Loads, for one group and one date:
 * - the students currently enrolled in the group,
 * - every session of that day (newest first),
 * - the attendance already recorded for each of those sessions.
 */
async function loadGroupDay(groupId, date) {
  const [students, sessions] = await Promise.all([
    fetchAllPages(`/groups/${groupId}/students`),
    fetchAllPages(`/groups/${groupId}/sessions`, { from: date, to: date }),
  ]);

  const sessionsWithRecords = await mapWithConcurrency(
    sessions,
    4,
    async (session) => {
      const response = await api.get(`/sessions/${session.id}/attendance`);
      return { ...session, records: getItems(response.data) };
    }
  );

  return { groupId, date, students, sessions: sessionsWithRecords };
}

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

  /**
   * Attendance page: loads one group's sessions (with their attendance) and
   * enrolled students for one date. Only the latest request updates state,
   * so switching groups/dates quickly never shows stale data.
   */
  fetchGroupDay: async (groupId, date) => {
    const requestId = ++groupDayRequestId;

    if (!groupId || !date) {
      set({ groupDay: null, groupDayLoading: false, groupDayError: null });
      return null;
    }

    set({ groupDayLoading: true, groupDayError: null });

    try {
      const day = await loadGroupDay(groupId, date);
      if (requestId === groupDayRequestId) set({ groupDay: day });
      return day;
    } catch (error) {
      if (requestId === groupDayRequestId) {
        set({ groupDay: null, groupDayError: toApiError(error) });
      }
      return null;
    } finally {
      if (requestId === groupDayRequestId) set({ groupDayLoading: false });
    }
  },

  /**
   * Attendance page: creates a session for a group.
   * payload: { groupId, sessionDate, startTime?, endTime?, teacherId? }
   * Throws on failure so the form can show the error.
   */
  createGroupSession: async (payload) => {
    set({ groupDaySaving: true });

    try {
      const response = await api.post('/sessions', payload);
      return response.data;
    } finally {
      set({ groupDaySaving: false });
    }
  },

  /**
   * Attendance page: saves the attendance of one session.
   * toCreate: [{ studentId, status }]  -> students without a record yet
   * toUpdate: [{ id, status }]         -> existing records that changed
   * Throws on failure.
   */
  saveSessionAttendance: async (sessionId, { toCreate = [], toUpdate = [] }) => {
    set({ groupDaySaving: true });

    try {
      if (toCreate.length > 0) {
        await api.post(`/sessions/${sessionId}/attendance`, {
          records: toCreate,
        });
      }

      for (const record of toUpdate) {
        await api.patch(`/attendance/${record.id}`, { status: record.status });
      }
    } finally {
      set({ groupDaySaving: false });
    }
  },

  reset: () => set({ ...createInitialState() }),
}));