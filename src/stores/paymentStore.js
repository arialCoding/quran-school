import { create } from 'zustand';
import { api } from '../services/api/client';
import {
  normalizeList,
  sameId,
  toApiError,
  updateItemIfPresent,
} from './storeHelpers';

const createInitialState = () => ({
  payments: [],
  pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
  currentPayment: null,

  studentPayments: [],
  studentPaymentsPagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  },
  studentPaymentsStudentId: null,

  loading: false,
  saving: false,
  error: null,
});

export const usePaymentStore = create((set) => ({
  ...createInitialState(),

  clearError: () => set({ error: null }),
  clearCurrentPayment: () => set({ currentPayment: null }),

  fetchPayments: async (params = {}) => {
    set({ loading: true, error: null });

    try {
      const response = await api.get('/payments', { params });
      const { items, pagination } = normalizeList(response.data);

      set({ payments: items, pagination });
      return items;
    } catch (error) {
      set({ error: toApiError(error) });
      return [];
    } finally {
      set({ loading: false });
    }
  },

  fetchPayment: async (id) => {
    set({ loading: true, error: null });

    try {
      const response = await api.get(`/payments/${id}`);
      const payment = response.data;

      set((state) => ({
        currentPayment: payment,
        payments: updateItemIfPresent(state.payments, payment),
        studentPayments: updateItemIfPresent(state.studentPayments, payment),
      }));

      return payment;
    } catch (error) {
      set({ error: toApiError(error) });
      return null;
    } finally {
      set({ loading: false });
    }
  },

  createPayment: async (payload) => {
    set({ saving: true, error: null });

    try {
      const response = await api.post('/payments', payload);
      const payment = { ...payload, ...(response.data ?? {}) };

      set((state) => ({
        currentPayment: payment,
        payments: [payment, ...state.payments],
        studentPayments: sameId(
          state.studentPaymentsStudentId,
          payment.studentId
        )
          ? [payment, ...state.studentPayments]
          : state.studentPayments,
      }));

      return payment;
    } catch (error) {
      set({ error: toApiError(error) });
      throw error;
    } finally {
      set({ saving: false });
    }
  },

  fetchStudentPayments: async (studentId, params = {}) => {
    set({ loading: true, error: null });

    try {
      const response = await api.get(`/students/${studentId}/payments`, {
        params,
      });
      const { items, pagination } = normalizeList(response.data);

      set({
        studentPayments: items,
        studentPaymentsPagination: pagination,
        studentPaymentsStudentId: studentId,
      });

      return items;
    } catch (error) {
      set({ error: toApiError(error) });
      return [];
    } finally {
      set({ loading: false });
    }
  },

  reset: () => set({ ...createInitialState() }),
}));