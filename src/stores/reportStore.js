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

  // Reports page. Kept separate from the shared loading/error flags above,
  // which the dashboard displays.
  // summaries: { [type]: { data, error } }
  summaries: {},
  summariesLoading: false,
});

const SUMMARY_PATHS = {
  memorization: '/reports/memorization',
  attendance: '/reports/attendance',
  income: '/reports/income',
};

let summariesRequestId = 0;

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

  /**
   * Reports page: loads several report summaries in parallel.
   * requests: { memorization?: params, attendance?: params, income?: params }
   * Each report keeps its own error, so one failure does not hide the others.
   * Only the latest call updates state.
   */
  fetchReportSummaries: async (requests = {}) => {
    const requestId = ++summariesRequestId;
    const types = Object.keys(requests).filter((type) => SUMMARY_PATHS[type]);

    set({ summariesLoading: true });

    try {
      const results = await Promise.allSettled(
        types.map((type) =>
          api.get(SUMMARY_PATHS[type], { params: requests[type] })
        )
      );

      const summaries = Object.fromEntries(
        types.map((type, index) => {
          const result = results[index];
          return [
            type,
            result.status === 'fulfilled'
              ? { data: result.value?.data ?? null, error: null }
              : { data: null, error: toApiError(result.reason) },
          ];
        })
      );

      if (requestId === summariesRequestId) set({ summaries });
      return summaries;
    } finally {
      if (requestId === summariesRequestId) set({ summariesLoading: false });
    }
  },

  /**
   * Reports page: downloads an export file without touching shared state.
   * type: "memorization" | "attendance" | "income"; format: "pdf" | "csv".
   * Throws on failure.
   */
  downloadReport: async (type, params = {}, format = 'pdf') => {
    const path = EXPORT_PATHS[type];
    if (!path) throw new Error(`Unknown report type: ${type}`);

    return api.download(path, {
      params: { ...params, format },
      fallbackFilename: `${type}-report.${format}`,
    });
  },

  reset: () => set({ ...createInitialState() }),
}));