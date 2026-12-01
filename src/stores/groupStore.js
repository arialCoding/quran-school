import { create } from 'zustand';
import { api } from '../services/api/client';
import {
  normalizeList,
  sameId,
  toApiError,
  updateItemIfPresent,
} from './storeHelpers';

const createInitialState = () => ({
  groups: [],
  pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
  currentGroup: null,
  groupStudents: [],
  groupStudentsPagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
  groupStudentsGroupId: null,
  loading: false,
  saving: false,
  error: null,
});

export const useGroupStore = create((set, get) => ({
  ...createInitialState(),

  clearError: () => set({ error: null }),
  clearCurrentGroup: () => set({ currentGroup: null }),

  fetchGroups: async (params = {}) => {
    set({ loading: true, error: null });

    try {
      const response = await api.get('/groups', { params });
      const { items, pagination } = normalizeList(response.data);

      set({ groups: items, pagination });
      return items;
    } catch (error) {
      set({ error: toApiError(error) });
      return [];
    } finally {
      set({ loading: false });
    }
  },

  fetchGroup: async (id) => {
    set({ loading: true, error: null });

    try {
      const response = await api.get(`/groups/${id}`);
      const group = response.data;

      set((state) => ({
        currentGroup: group,
        groups: updateItemIfPresent(state.groups, group),
      }));

      return group;
    } catch (error) {
      set({ error: toApiError(error) });
      return null;
    } finally {
      set({ loading: false });
    }
  },

  createGroup: async (payload) => {
    set({ saving: true, error: null });

    try {
      const response = await api.post('/groups', payload);
      const group = response.data;

      set((state) => ({
        groups: [group, ...state.groups],
        currentGroup: group,
      }));

      return group;
    } catch (error) {
      set({ error: toApiError(error) });
      throw error;
    } finally {
      set({ saving: false });
    }
  },

  updateGroup: async (id, payload) => {
    set({ saving: true, error: null });

    try {
      const response = await api.patch(`/groups/${id}`, payload);
      const group = {
        ...payload,
        ...(response.data ?? {}),
        id: response.data?.id ?? id,
      };

      set((state) => ({
        groups: updateItemIfPresent(state.groups, group),
        currentGroup: sameId(state.currentGroup?.id, group.id)
          ? { ...state.currentGroup, ...group }
          : state.currentGroup,
      }));

      return group;
    } catch (error) {
      set({ error: toApiError(error) });
      throw error;
    } finally {
      set({ saving: false });
    }
  },

  deactivateGroup: async (id) => {
    set({ saving: true, error: null });

    try {
      const response = await api.patch(`/groups/${id}/deactivate`);
      const group = {
        ...(response.data ?? {}),
        id: response.data?.id ?? id,
        isActive: response.data?.isActive ?? false,
      };

      set((state) => ({
        groups: updateItemIfPresent(state.groups, group),
        currentGroup: sameId(state.currentGroup?.id, group.id)
          ? { ...state.currentGroup, ...group }
          : state.currentGroup,
      }));

      return group;
    } catch (error) {
      set({ error: toApiError(error) });
      throw error;
    } finally {
      set({ saving: false });
    }
  },

  assignTeacher: async (groupId, teacherId) => {
    set({ saving: true, error: null });

    try {
      await api.post(`/groups/${groupId}/teachers`, { teacherId });

      // The contract does not define a response body for this endpoint,
      // so refresh the group to get the updated teachers list.
      return await get().fetchGroup(groupId);
    } catch (error) {
      set({ error: toApiError(error) });
      throw error;
    } finally {
      set({ saving: false });
    }
  },

  removeTeacher: async (groupId, teacherId) => {
    set({ saving: true, error: null });

    try {
      await api.delete(`/groups/${groupId}/teachers/${teacherId}`);

      return await get().fetchGroup(groupId);
    } catch (error) {
      set({ error: toApiError(error) });
      throw error;
    } finally {
      set({ saving: false });
    }
  },

  fetchGroupStudents: async (groupId, params = {}) => {
    set({ loading: true, error: null });

    try {
      const response = await api.get(`/groups/${groupId}/students`, {
        params,
      });
      const { items, pagination } = normalizeList(response.data);

      set({
        groupStudents: items,
        groupStudentsPagination: pagination,
        groupStudentsGroupId: groupId,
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