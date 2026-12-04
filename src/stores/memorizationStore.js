import { create } from 'zustand';
import { api } from '../services/api/client';
import { summarizeNewRecords } from '../utils/quran';
import {
  normalizeList,
  sameId,
  toApiError,
  updateItemIfPresent,
} from './storeHelpers';


// ---------------------------------------------------------------------------
// Quran progress page (متابعة الحفظ): board data + sessions, real API only
// ---------------------------------------------------------------------------
const MAX_LIMIT = 100; // backend maximum page size

// The shared api client may or may not strip the { success, data } envelope: accept both.
const unwrap = (response) => {
  const body = response?.data;
  return body && typeof body === "object" && "success" in body && "data" in body ? body.data : body;
};

const qs = (params) => {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") q.set(k, String(v));
  });
  const s = q.toString();
  return s ? `?${s}` : "";
};

// Backend list shape: { items, page, limit, total, totalPages } (the contract text also
// shows a nested `pagination` object — both are handled).
function toPaged(body, fallback = {}) {
  const p = body?.pagination ?? body ?? {};
  return {
    items: Array.isArray(body) ? body : (body?.items ?? []),
    page: p.page ?? fallback.page ?? 1,
    limit: p.limit ?? fallback.limit ?? 12,
    total: p.total ?? (Array.isArray(body) ? body.length : body?.items?.length) ?? 0,
    totalPages: p.totalPages ?? 1,
  };
}

const toStudent = (s) => ({
  id: s.id,
  firstName: s.firstName,
  lastName: s.lastName,
  groupId: s.currentGroup?.id ?? s.groupId ?? null,
  groupName: s.currentGroup?.name ?? s.groupName ?? null,
});


// Data access (the only place that talks to the backend).
const repository = {
  // GET /groups?limit=100&isActive=true -> { data: { items } }  (teachers only see their own)
  async getGroups() {
    const response = await api.get(`/groups${qs({ limit: MAX_LIMIT, isActive: true })}`);
    return toPaged(unwrap(response)).items.map((g) => ({ id: g.id, name: g.name }));
  },

  // GET /students?page&limit&search&groupId
  async getStudents({ page = 1, limit = 12, search = "", groupId } = {}) {
    const response = await api.get(
      `/students${qs({ page, limit, search: search.trim(), groupId })}`
    );
    const paged = toPaged(unwrap(response), { page, limit });
    return { ...paged, items: paged.items.map(toStudent) };
  },

  // GET /groups/:id/students?limit=100
  async getGroupStudents(groupId) {
    const response = await api.get(`/groups/${groupId}/students${qs({ limit: MAX_LIMIT })}`);
    return toPaged(unwrap(response)).items.map(toStudent);
  },

  // GET /students/:id/memorization?type=NEW — every page (newest first), then summarised here.
  // The backend /progress endpoints count activity, not unique verses, so they are not used.
  async getStudentSummary(studentId) {
    const records = [];
    let page = 1;
    let totalPages = 1;
    do {
      const response = await api.get(
        `/students/${studentId}/memorization${qs({ type: "NEW", page, limit: MAX_LIMIT })}`
      );
      const paged = toPaged(unwrap(response), { page, limit: MAX_LIMIT });
      records.push(...paged.items);
      totalPages = paged.totalPages;
      page += 1;
    } while (page <= totalPages);
    return summarizeNewRecords(records);
  },

  // GET /students/:id/memorization?page&limit
  async getStudentHistory(studentId, { page = 1, limit = 10 } = {}) {
    const response = await api.get(`/students/${studentId}/memorization${qs({ page, limit })}`);
    return toPaged(unwrap(response), { page, limit });
  },

  // POST /memorization  body keys: studentId, groupId, type, startSurahNumber, startVerse,
  //   endSurahNumber, endVerse, evaluation, notes, sessionDate  -> 201 { data: record }
  // Errors: 409 STUDENT_NOT_IN_GROUP, 422/400 validation.
  async create(payload) {
    const response = await api.post("/memorization", payload);
    return unwrap(response);
  },

  // PATCH /memorization/:id  (only type, start/end surah+verse, evaluation, notes, sessionDate)
  async update(id, payload) {
    const response = await api.patch(`/memorization/${id}`, payload);
    return unwrap(response);
  },
};


const emptySessionHistory = {
  studentId: null,
  items: [],
  pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
  loading: false,
  error: null,
};

// Latest-request guards: a slow older response must never overwrite a newer one.
let studentsRequestId = 0;
let historyRequestId = 0;
const summaryTokens = new Map();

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

  // Quran progress page
  groups: [],
  students: [],
  studentsPagination: { page: 1, limit: 12, total: 0, totalPages: 0 },
  loadingStudents: false,
  studentsError: null,
  summaries: {},
  groupStudents: {},
  sessionHistory: emptySessionHistory,
});

export const useMemorizationStore = create((set, get) => ({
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

  // ---- Quran progress page actions ---------------------------------------
  fetchGroups: async () => {
    try {
      set({ groups: await repository.getGroups() });
    } catch (error) {
      // The chips are optional; the board reports its own errors.
      console.error("Failed to load groups", error);
    }
  },

  fetchStudents: async ({ page = 1, limit = 12, search = "", groupId } = {}) => {
    const requestId = ++studentsRequestId;
    set({ loadingStudents: true, studentsError: null });
    try {
      const { items, ...studentsPagination } = await repository.getStudents({ page, limit, search, groupId });
      if (requestId === studentsRequestId) set({ students: items, studentsPagination });
    } catch (error) {
      if (requestId === studentsRequestId) set({ studentsError: error });
    } finally {
      if (requestId === studentsRequestId) set({ loadingStudents: false });
    }
  },

  fetchGroupStudents: async (groupId) => {
    if (get().groupStudents[groupId]) return;
    try {
      const list = await repository.getGroupStudents(groupId);
      set((s) => ({ groupStudents: { ...s.groupStudents, [groupId]: list } }));
    } catch {
      set((s) => ({ groupStudents: { ...s.groupStudents, [groupId]: [] } }));
    }
  },

  fetchStudentSummary: async (studentId, { force = false } = {}) => {
    const existing = get().summaries[studentId];
    if (!force && existing && existing.status !== "error") return;

    const token = (summaryTokens.get(studentId) ?? 0) + 1;
    summaryTokens.set(studentId, token);
    // While refreshing after a save keep showing the previous numbers.
    if (!existing) set((s) => ({ summaries: { ...s.summaries, [studentId]: { status: "loading" } } }));

    try {
      const summary = await repository.getStudentSummary(studentId);
      if (summaryTokens.get(studentId) === token) {
        set((s) => ({ summaries: { ...s.summaries, [studentId]: { status: "ready", ...summary } } }));
      }
    } catch {
      if (summaryTokens.get(studentId) === token) {
        set((s) => {
          const prev = s.summaries[studentId];
          return {
            summaries: { ...s.summaries, [studentId]: { ...prev, status: prev?.status === "ready" ? "ready" : "error" } },
          };
        });
      }
    }
  },

  fetchSessionHistory: async (studentId, { page = 1, limit = 10 } = {}) => {
    const requestId = ++historyRequestId;
    set((s) => ({ sessionHistory: { ...s.sessionHistory, studentId, loading: true, error: null } }));
    try {
      const { items, ...pagination } = await repository.getStudentHistory(studentId, { page, limit });
      if (requestId === historyRequestId) {
        set({ sessionHistory: { studentId, items, pagination, loading: false, error: null } });
      }
    } catch (error) {
      if (requestId === historyRequestId) {
        set((s) => ({ sessionHistory: { ...s.sessionHistory, loading: false, error } }));
      }
    }
  },

  clearSessionHistory: () => {
    historyRequestId += 1;
    set({ sessionHistory: emptySessionHistory });
  },

  createSession: async (payload) => {
    const record = await repository.create(payload);
    await get().refreshAfterSave(payload.studentId);
    return record;
  },

  updateSession: async (id, studentId, payload) => {
    const record = await repository.update(id, payload);
    await get().refreshAfterSave(studentId);
    return record;
  },

  // Refreshes the card numbers and, if that student's history is open, the history page.
  refreshAfterSave: async (studentId) => {
    get().fetchStudentSummary(studentId, { force: true });
    const history = get().sessionHistory;
    if (history.studentId === studentId) {
      await get().fetchSessionHistory(studentId, {
        page: history.pagination.page,
        limit: history.pagination.limit,
      });
    }
  },

  reset: () => {
    summaryTokens.clear();
    set({ ...createInitialState() });
  },
}));