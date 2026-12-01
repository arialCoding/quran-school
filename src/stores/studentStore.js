import { create } from 'zustand';
import { api } from '../services/api/client';
import {
  DEFAULT_PAGINATION,
  normalizeList,
  sameId,
  toApiError,
  updateItemIfPresent,
} from './storeHelpers';
import { extractItems, toISODate } from '../utils/apiFormat';
import { mapWithConcurrency } from '../utils/async';

const createInitialState = () => ({
  students: [],
  pagination: { ...DEFAULT_PAGINATION },
  currentStudent: null,
  studentDetails: {},
  loading: false,
  detailsLoading: false,
  saving: false,
  error: null,
});

export const useStudentStore = create((set) => ({
  ...createInitialState(),

  clearError: () => set({ error: null }),
  clearCurrentStudent: () => set({ currentStudent: null }),

  fetchStudents: async (params = {}) => {
    set({ loading: true, error: null });

    try {
      const response = await api.get('/students', { params });
      const { items, pagination } = normalizeList(response.data);

      set({ students: items, pagination });
      return items;
    } catch (error) {
      set({ error: toApiError(error) });
      return [];
    } finally {
      set({ loading: false });
    }
  },

  /**
   * Fetches the current page of students plus the related data needed by the
   * Students table:
   * - enrollment history -> current group
   * - memorization progress
   * - today's attendance
   *
   * This is intentionally bounded to the current page and uses a small
   * concurrency limit.
   */
  fetchStudentOverview: async (params = {}) => {
    set({ loading: true, detailsLoading: true, error: null });

    try {
      const response = await api.get('/students', { params });
      const { items, pagination } = normalizeList(response.data);
      const today = toISODate();

      const details = await mapWithConcurrency(items, 4, async (student) => {
        const [enrollmentsResult, progressResult, attendanceResult] =
          await Promise.allSettled([
            api.get(`/students/${student.id}/enrollments`),
            api.get(`/students/${student.id}/memorization/progress`),
            api.get(`/students/${student.id}/attendance`, {
              params: { from: today, to: today, limit: 20 },
            }),
          ]);

        return {
          studentId: student.id,
          enrollments:
            enrollmentsResult.status === 'fulfilled'
              ? extractItems(enrollmentsResult.value.data)
              : [],
          progress:
            progressResult.status === 'fulfilled'
              ? progressResult.value.data
              : null,
          todayAttendance:
            attendanceResult.status === 'fulfilled'
              ? extractItems(attendanceResult.value.data)
              : [],
        };
      });

      const studentDetails = Object.fromEntries(
        details.map((detail) => [String(detail.studentId), detail])
      );

      set({ students: items, pagination, studentDetails });
      return items;
    } catch (error) {
      set({ error: toApiError(error) });
      return [];
    } finally {
      set({ loading: false, detailsLoading: false });
    }
  },

  fetchStudent: async (id) => {
    set({ loading: true, error: null });

    try {
      const response = await api.get(`/students/${id}`);
      const student = response.data;

      set((state) => ({
        currentStudent: student,
        students: updateItemIfPresent(state.students, student),
      }));

      return student;
    } catch (error) {
      set({ error: toApiError(error) });
      return null;
    } finally {
      set({ loading: false });
    }
  },

  createStudent: async (payload) => {
    set({ saving: true, error: null });

    try {
      const response = await api.post('/students', payload);
      const student = response.data;

      set((state) => ({
        students: [student, ...state.students],
        currentStudent: student,
      }));

      return student;
    } catch (error) {
      set({ error: toApiError(error) });
      throw error;
    } finally {
      set({ saving: false });
    }
  },

  updateStudent: async (id, payload) => {
    set({ saving: true, error: null });

    try {
      const response = await api.patch(`/students/${id}`, payload);
      const student = {
        ...payload,
        ...(response.data ?? {}),
        id: response.data?.id ?? id,
      };

      set((state) => ({
        students: updateItemIfPresent(state.students, student),
        currentStudent: sameId(state.currentStudent?.id, student.id)
          ? { ...state.currentStudent, ...student }
          : state.currentStudent,
      }));

      return student;
    } catch (error) {
      set({ error: toApiError(error) });
      throw error;
    } finally {
      set({ saving: false });
    }
  },

  archiveStudent: async (id) => {
    set({ saving: true, error: null });

    try {
      const response = await api.patch(`/students/${id}/archive`);
      const student = {
        ...(response.data ?? {}),
        id: response.data?.id ?? id,
        isArchived: response.data?.isArchived ?? true,
      };

      set((state) => ({
        students: updateItemIfPresent(state.students, student),
        currentStudent: sameId(state.currentStudent?.id, student.id)
          ? { ...state.currentStudent, ...student }
          : state.currentStudent,
      }));

      return student;
    } catch (error) {
      set({ error: toApiError(error) });
      throw error;
    } finally {
      set({ saving: false });
    }
  },

  reset: () => set({ ...createInitialState() }),
}));