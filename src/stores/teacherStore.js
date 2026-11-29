import { create } from 'zustand';
import { api } from '../services/api/client';
import {
  normalizeList,
  sameId,
  toApiError,
  updateItemIfPresent,
} from './storeHelpers';

const createInitialState = () => ({
  teachers: [],
  pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
  currentTeacher: null,
  loading: false,
  saving: false,
  error: null,
});

export const useTeacherStore = create((set) => ({
  ...createInitialState(),

  clearError: () => set({ error: null }),
  clearCurrentTeacher: () => set({ currentTeacher: null }),

  fetchTeachers: async (params = {}) => {
    set({ loading: true, error: null });

    try {
      const response = await api.get('/teachers', { params });
      const { items, pagination } = normalizeList(response.data);

      set({ teachers: items, pagination });
      return items;
    } catch (error) {
      set({ error: toApiError(error) });
      return [];
    } finally {
      set({ loading: false });
    }
  },

  fetchTeacher: async (id) => {
    set({ loading: true, error: null });

    try {
      const response = await api.get(`/teachers/${id}`);
      const teacher = response.data;

      set((state) => ({
        currentTeacher: teacher,
        teachers: updateItemIfPresent(state.teachers, teacher),
      }));

      return teacher;
    } catch (error) {
      set({ error: toApiError(error) });
      return null;
    } finally {
      set({ loading: false });
    }
  },

  createTeacher: async (payload) => {
    set({ saving: true, error: null });

    try {
      const response = await api.post('/teachers', payload);
      const teacher = response.data;

      set((state) => ({
        teachers: [teacher, ...state.teachers],
        currentTeacher: teacher,
      }));

      return teacher;
    } catch (error) {
      set({ error: toApiError(error) });
      throw error;
    } finally {
      set({ saving: false });
    }
  },

  updateTeacher: async (id, payload) => {
    set({ saving: true, error: null });

    try {
      const response = await api.patch(`/teachers/${id}`, payload);
      const teacher = {
        ...payload,
        ...(response.data ?? {}),
        id: response.data?.id ?? id,
      };

      set((state) => ({
        teachers: updateItemIfPresent(state.teachers, teacher),
        currentTeacher: sameId(state.currentTeacher?.id, teacher.id)
          ? { ...state.currentTeacher, ...teacher }
          : state.currentTeacher,
      }));

      return teacher;
    } catch (error) {
      set({ error: toApiError(error) });
      throw error;
    } finally {
      set({ saving: false });
    }
  },

  deactivateTeacher: async (id) => {
    set({ saving: true, error: null });

    try {
      const response = await api.patch(`/teachers/${id}/deactivate`);
      const teacher = {
        ...(response.data ?? {}),
        id: response.data?.id ?? id,
        isActive: response.data?.isActive ?? false,
      };

      set((state) => ({
        teachers: updateItemIfPresent(state.teachers, teacher),
        currentTeacher: sameId(state.currentTeacher?.id, teacher.id)
          ? { ...state.currentTeacher, ...teacher }
          : state.currentTeacher,
      }));

      return teacher;
    } catch (error) {
      set({ error: toApiError(error) });
      throw error;
    } finally {
      set({ saving: false });
    }
  },

  resetTeacherPassword: async (id, newPassword) => {
    set({ saving: true, error: null });

    try {
      const response = await api.post(`/teachers/${id}/reset-password`, {
        newPassword,
      });

      return response?.data ?? null;
    } catch (error) {
      set({ error: toApiError(error) });
      throw error;
    } finally {
      set({ saving: false });
    }
  },

  reset: () => set({ ...createInitialState() }),
}));