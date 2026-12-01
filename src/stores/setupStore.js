import { create } from 'zustand';
import { api } from '../services/api/client';
import { toApiError } from './storeHelpers';

/**
 * First-run setup: the supervisor creates their account and the school
 * profile once. The backend permanently disables setup afterwards.
 *
 * needsSetup: null = unknown (not checked yet), true / false once checked.
 */
export const useSetupStore = create((set) => ({
  needsSetup: null,
  checking: false,
  submitting: false,
  error: null,

  checkSetupStatus: async () => {
    set({ checking: true, error: null });

    try {
      const response = await api.get('/setup/status', { auth: false });
      const needsSetup = Boolean(response?.data?.needsSetup);
      set({ needsSetup });
      return needsSetup;
    } catch (error) {
      set({ error: toApiError(error) });
      return null;
    } finally {
      set({ checking: false });
    }
  },

  /**
   * @param {{ admin: { username: string, password: string },
   *           school: { name: string, directorName?: string, phone?: string, address?: string } }} payload
   */
  completeSetup: async (payload) => {
    set({ submitting: true, error: null });

    try {
      const response = await api.post('/setup', payload, { auth: false });
      set({ needsSetup: false });
      return response?.data ?? null;
    } catch (error) {
      const normalized = toApiError(error);
      if (normalized.code === 'SETUP_ALREADY_COMPLETED') set({ needsSetup: false });
      set({ error: normalized });
      throw normalized;
    } finally {
      set({ submitting: false });
    }
  },
}));
