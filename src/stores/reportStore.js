import { create } from 'zustand';
import { api } from '../services/api/client';
import { toApiError } from './storeHelpers';

const EXPORT_PATHS = {
  memorization: '/reports/memorization/export',
  attendance: '/reports/attendance/export',
  income: '/reports/income/export',
};

const createInitialState = () => ({
  dashboard: null,
  memorizationReport: null,
  attendanceReport: null,
  incomeReport: null,
  loading: false,
  exporting: false,
  error: null,
});

export const useReportStore = create((set) => ({
  ...createInitialState(),

  clearError: () => set({ error: null }),

  fetchDashboard: async () => {
    set({ loading: true, error: null });

    try {
      const response = await api.get('/reports/dashboard');
      set({ dashboard: response.data });
      return response.data;
    } catch (error) {
      set({ error: toApiError(error) });
      return null;
    } finally {
      set({ loading: false });
    }
  },

  fetchMemorizationReport: async (params = {}) => {
    set({ loading: true, error: null });

    try {
      const response = await api.get('/reports/memorization', { params });
      set({ memorizationReport: response.data });
      return response.data;
    } catch (error) {
      set({ error: toApiError(error) });
      return null;
    } finally {
      set({ loading: false });
    }
  },

  fetchAttendanceReport: async (params = {}) => {
    set({ loading: true, error: null });

    try {
      const response = await api.get('/reports/attendance', { params });
      set({ attendanceReport: response.data });
      return response.data;
    } catch (error) {
      set({ error: toApiError(error) });
      return null;
    } finally {
      set({ loading: false });
    }
  },

  fetchIncomeReport: async (params = {}) => {
    set({ loading: true, error: null });

    try {
      const response = await api.get('/reports/income', { params });
      set({ incomeReport: response.data });
      return response.data;
    } catch (error) {
      set({ error: toApiError(error) });
      return null;
    } finally {
      set({ loading: false });
    }
  },

  /**
   * type: "memorization" | "attendance" | "income"
   * params: report filters + optional { format: "pdf" | "csv" }
   */
  exportReport: async (type, params = {}) => {
    const path = EXPORT_PATHS[type];

    if (!path) {
      throw new Error(`Unknown report type: ${type}`);
    }

    const { format, ...filters } = params;
    const selectedFormat = format ?? 'pdf';

    set({ exporting: true, error: null });

    try {
      return await api.download(path, {
        params: { ...filters, format: selectedFormat },
        fallbackFilename: `${type}-report.${selectedFormat}`,
      });
    } catch (error) {
      set({ error: toApiError(error) });
      throw error;
    } finally {
      set({ exporting: false });
    }
  },

  reset: () => set({ ...createInitialState() }),
}));