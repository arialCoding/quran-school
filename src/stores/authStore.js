import { create } from 'zustand';
import { api, setUnauthorizedHandler } from '../services/api/client';
import {
    clearSession,
    isSessionExpired,
    readSession,
    writeSession,
} from '../services/api/session';
import { toApiError } from './storeHelpers';

function getInitialAuthState() {
    const session = readSession();

    if (!session || isSessionExpired(session)) {
        if (session) clearSession();

        return {
            user: null,
            token: null,
            expiresAt: null,
            isAuthenticated: false,
        };
    }

    return {
        user: session.user ?? null,
        token: session.token,
        expiresAt: session.expiresAt ?? null,
        isAuthenticated: true,
    };
}

export const useAuthStore = create((set) => ({
    ...getInitialAuthState(),
    isInitializing: false,
    loading: false,
    error: null,

    clearError: () => set({ error: null }),

    initializeAuth: async () => {
        const session = readSession();

        if (!session || isSessionExpired(session)) {
            if (session) clearSession();

            set({
                user: null,
                token: null,
                expiresAt: null,
                isAuthenticated: false,
                isInitializing: false,
            });

            return null;
        }

        set({ isInitializing: true, error: null });

        try {
            const response = await api.get('/auth/me');
            const user = response.data;

            writeSession({ ...session, user });

            set({
                user,
                token: session.token,
                expiresAt: session.expiresAt ?? null,
                isAuthenticated: true,
            });

            return user;
        } catch (error) {
            const normalized = toApiError(error);

            if (normalized.status === 401) {
                set({
                    user: null,
                    token: null,
                    expiresAt: null,
                    isAuthenticated: false,
                    error: null,
                });
            } else {
                set({ error: normalized });
            }

            return null;
        } finally {
            set({ isInitializing: false });
        }
    },

    login: async ({ username, password, rememberMe = true }) => {
        set({ loading: true, error: null });

        try {
            const response = await api.post(
                '/auth/login',
                { username, password },
                { auth: false }
            );

            const { token, expiresAt = null, user } = response.data;

            writeSession({ token, expiresAt, user }, rememberMe);
            
            set({
                user,
                token,
                expiresAt,
                isAuthenticated: true,
            });

            return user;
        } catch (error) {
            set({ error: toApiError(error) });
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    logout: async () => {
        set({ loading: true, error: null });

        try {
            await api.post('/auth/logout');
        } catch {
            // Clear the local session even if the server is unreachable.
        } finally {
            clearSession();

            set({
                user: null,
                token: null,
                expiresAt: null,
                isAuthenticated: false,
                loading: false,
                error: null,
            });
        }
    },

    fetchCurrentUser: async () => {
        set({ loading: true, error: null });

        try {
            const response = await api.get('/auth/me');
            const user = response.data;
            const session = readSession();

            if (session) {
                writeSession({ ...session, user });
            }

            set({ user, isAuthenticated: true });
            return user;
        } catch (error) {
            set({ error: toApiError(error) });
            return null;
        } finally {
            set({ loading: false });
        }
    },

    changePassword: async ({ currentPassword, newPassword }) => {
        set({ loading: true, error: null });

        try {
            const response = await api.post('/auth/change-password', {
                currentPassword,
                newPassword,
            });

            return response?.data ?? null;
        } catch (error) {
            set({ error: toApiError(error) });
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    reset: () => {
        clearSession();

        set({
            ...getInitialAuthState(),
            isInitializing: false,
            loading: false,
            error: null,
        });
    },
}));

// Any 401 from the API client clears the central auth state.
setUnauthorizedHandler(() => {
    useAuthStore.setState({
        user: null,
        token: null,
        expiresAt: null,
        isAuthenticated: false,
        error: null,
    });
});

export const selectIsAdmin = (state) => state.user?.role === 'ADMIN';
export const selectIsTeacher = (state) => state.user?.role === 'TEACHER';
export const selectTeacherId = (state) => state.user?.teacherId ?? null;