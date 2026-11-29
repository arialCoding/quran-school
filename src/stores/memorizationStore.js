import { create } from 'zustand';
import { api } from '../services/api/client';
import {
  normalizeList,
  sameId,
  toApiError,
  updateItemIfPresent,
} from './storeHelpers';

const createInitialState = () => ({
  records: [],
  pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
  currentRecord: null,

  studentHistory: [],
  studentHistoryPagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
  studentHistoryStudentId: null,

  groupHistory: [],
  groupHistoryPagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
  groupHistoryGroupId: null,

  studentProgress: null,
  groupProgress: null,

  loading: false,
  saving: false,
  error: null,
});

export const useMemorizationStore = create((set) => ({
  ...createInitialState(),

  clearError: () => set({ error: null }),
  clearCurrentRecord: () => set({ currentRecord: null }),

  fetchRecords: async (params = {}) => {
    set({ loading: true, error: null });

    try {
      const response = await api.get('/memorization', { params });
      const { items, pagination } = normalizeList(response.data);

      set({ records: items, pagination });
      return items;
    } catch (error) {
      set({ error: toApiError(error) });
      return [];
    } finally {
      set({ loading: false });
    }
  },

  fetchRecord: async (id) => {
    set({ loading: true, error: null });

    try {
      const response = await api.get(`/memorization/${id}`);
      const record = response.data;

      set((state) => ({
        currentRecord: record,
        records: updateItemIfPresent(state.records, record),
        studentHistory: updateItemIfPresent(state.studentHistory, record),
        groupHistory: updateItemIfPresent(state.groupHistory, record),
      }));

      return record;
    } catch (error) {
      set({ error: toApiError(error) });
      return null;
    } finally {
      set({ loading: false });
    }
  },

  createRecord: async (payload) => {
    set({ saving: true, error: null });

    try {
      const response = await api.post('/memorization', payload);
      const record = { ...payload, ...(response.data ?? {}) };

      set((state) => ({
        currentRecord: record,
        records: [record, ...state.records],
        studentHistory: sameId(
          state.studentHistoryStudentId,
          record.studentId
        )
          ? [record, ...state.studentHistory]
          : state.studentHistory,
        groupHistory: sameId(state.groupHistoryGroupId, record.groupId)
          ? [record, ...state.groupHistory]
          : state.groupHistory,
      }));

      return record;
    } catch (error) {
      set({ error: toApiError(error) });
      throw error;
    } finally {
      set({ saving: false });
    }
  },

  updateRecord: async (id, payload) => {
    set({ saving: true, error: null });

    try {
      const response = await api.patch(`/memorization/${id}`, payload);
      const record = {
        ...payload,
        ...(response.data ?? {}),
        id: response.data?.id ?? id,
      };

      set((state) => ({
        currentRecord: sameId(state.currentRecord?.id, record.id)
          ? { ...state.currentRecord, ...record }
          : state.currentRecord,
        records: updateItemIfPresent(state.records, record),
        studentHistory: updateItemIfPresent(state.studentHistory, record),
        groupHistory: updateItemIfPresent(state.groupHistory, record),
      }));

      return record;
    } catch (error) {
      set({ error: toApiError(error) });
      throw error;
    } finally {
      set({ saving: false });
    }
  },

  fetchStudentHistory: async (studentId, params = {}) => {
    set({ loading: true, error: null });

    try {
      const response = await api.get(`/students/${studentId}/memorization`, {
        params,
      });
      const { items, pagination } = normalizeList(response.data);

      set({
        studentHistory: items,
        studentHistoryPagination: pagination,
        studentHistoryStudentId: studentId,
      });

      return items;
    } catch (error) {
      set({ error: toApiError(error) });
      return [];
    } finally {
      set({ loading: false });
    }
  },

  fetchGroupHistory: async (groupId, params = {}) => {
    set({ loading: true, error: null });

    try {
      const response = await api.get(`/groups/${groupId}/memorization`, {
        params,
      });
      const { items, pagination } = normalizeList(response.data);

      set({
        groupHistory: items,
        groupHistoryPagination: pagination,
        groupHistoryGroupId: groupId,
      });

      return items;
    } catch (error) {
      set({ error: toApiError(error) });
      return [];
    } finally {
      set({ loading: false });
    }
  },

  fetchStudentProgress: async (studentId, params = {}) => {
    set({ loading: true, error: null });

    try {
      const response = await api.get(
        `/students/${studentId}/memorization/progress`,
        { params }
      );

      set({ studentProgress: response.data });
      return response.data;
    } catch (error) {
      set({ error: toApiError(error) });
      return null;
    } finally {
      set({ loading: false });
    }
  },

  fetchGroupProgress: async (groupId, params = {}) => {
    set({ loading: true, error: null });

    try {
      const response = await api.get(
        `/groups/${groupId}/memorization/progress`,
        { params }
      );

      set({ groupProgress: response.data });
      return response.data;
    } catch (error) {
      set({ error: toApiError(error) });
      return null;
    } finally {
      set({ loading: false });
    }
  },

  reset: () => set({ ...createInitialState() }),
}));