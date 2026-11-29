import { create } from 'zustand';
import { api } from '../services/api/client';
import {
  normalizeList,
  sameId,
  toApiError,
  updateItemIfPresent,
  upsertItem,
} from './storeHelpers';

const createInitialState = () => ({
  enrollments: [],
  pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
  currentEnrollment: null,
  activeStudentId: null,
  loading: false,
  saving: false,
  error: null,
});

export const useEnrollmentStore = create((set) => ({
  ...createInitialState(),

  clearError: () => set({ error: null }),
  clearCurrentEnrollment: () => set({ currentEnrollment: null }),

  enrollStudent: async ({ studentId, groupId, startDate }) => {
    set({ saving: true, error: null });

    try {
      const response = await api.post('/enrollments', {
        studentId,
        groupId,
        startDate,
      });

      const enrollment = {
        studentId,
        groupId,
        startDate,
        ...(response.data ?? {}),
      };

      set((state) => ({
        currentEnrollment: enrollment,
        enrollments: sameId(state.activeStudentId, enrollment.studentId)
          ? upsertItem(state.enrollments, enrollment)
          : state.enrollments,
      }));

      return enrollment;
    } catch (error) {
      set({ error: toApiError(error) });
      throw error;
    } finally {
      set({ saving: false });
    }
  },

  fetchStudentEnrollments: async (studentId, params = {}) => {
    set({ loading: true, error: null });

    try {
      const response = await api.get(`/students/${studentId}/enrollments`, {
        params,
      });
      const { items, pagination } = normalizeList(response.data);

      set({
        enrollments: items,
        pagination,
        activeStudentId: studentId,
      });

      return items;
    } catch (error) {
      set({ error: toApiError(error) });
      return [];
    } finally {
      set({ loading: false });
    }
  },

  endEnrollment: async (id, { endDate }) => {
    set({ saving: true, error: null });

    try {
      const response = await api.patch(`/enrollments/${id}/end`, {
        endDate,
      });

      const enrollment = {
        endDate,
        status: 'COMPLETED',
        ...(response.data ?? {}),
        id: response.data?.id ?? id,
      };

      set((state) => ({
        currentEnrollment: enrollment,
        enrollments: updateItemIfPresent(state.enrollments, enrollment),
      }));

      return enrollment;
    } catch (error) {
      set({ error: toApiError(error) });
      throw error;
    } finally {
      set({ saving: false });
    }
  },

  reset: () => set({ ...createInitialState() }),
}));