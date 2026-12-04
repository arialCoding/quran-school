import { create } from 'zustand';
import { api } from '../services/api/client';
import { toApiError } from './storeHelpers';

const initialState = {
  school: null,
  loading: false,
  saving: false,
  error: null,
};

export const useSchoolStore = create((set, get) => ({
  ...initialState,

  clearError: () => set({ error: null }),

  fetchSchool: async ({ force = false } = {}) => {
    if (!force && get().school) return get().school;
    set({ loading: true, error: null });
    try {
      const response = await api.get('/school');
      set({ school: response.data });
      return response.data;
    } catch (error) {
      const normalized = toApiError(error);
      set({ error: normalized });
      return null;
    } finally {
      set({ loading: false });
    }
  },

  updateSchool: async (payload) => {
    set({ saving: true, error: null });
    try {
      const response = await api.patch('/school', payload);
      set({ school: response.data });
      return response.data;
    } catch (error) {
      const normalized = toApiError(error);
      set({ error: normalized });
      throw normalized;
    } finally {
      set({ saving: false });
    }
  },

  reset: () => set({ ...initialState }),
}));
