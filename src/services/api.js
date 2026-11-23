import { mockSupervisorProfile } from '../data/mockData';

export const AUTH_STORAGE_KEY = 'quran_school_supervisor_session';

export const DEMO_CREDENTIALS = {
  identifier: 'admin@quran-school.dz',
  username: 'ahmed',
  password: 'admin123',
};

export function getStoredSession() {
  try {
    const persistent = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (persistent) return JSON.parse(persistent);

    const session = window.sessionStorage.getItem(AUTH_STORAGE_KEY);
    if (session) return JSON.parse(session);
  } catch {
    return null;
  }
  return null;
}

export function clearStoredSession() {
  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}

export function authenticateSupervisor({ identifier, password, rememberMe = false }) {
  return new Promise((resolve, reject) => {
    window.setTimeout(() => {
      const normalized = String(identifier || '').trim().toLowerCase();
      const rawPassword = String(password || '');

      const isValidIdentifier =
        normalized === DEMO_CREDENTIALS.identifier ||
        normalized === DEMO_CREDENTIALS.username;
      const isValidPassword = rawPassword === DEMO_CREDENTIALS.password;

      if (!isValidIdentifier || !isValidPassword) {
        reject(
          new Error(
            'بيانات الدخول غير صحيحة. يرجى التحقق من البريد الإلكتروني وكلمة المرور.'
          )
        );
        return;
      }

      const session = {
        id: 1,
        name: mockSupervisorProfile.name,
        firstName: mockSupervisorProfile.firstName,
        role: mockSupervisorProfile.role,
        email: mockSupervisorProfile.email,
        initials: 'أ.ي',
        authenticatedAt: new Date().toISOString(),
      };

      try {
        clearStoredSession();
        const storage = rememberMe ? window.localStorage : window.sessionStorage;
        storage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
      } catch {
        // Proceed in-memory if storage is blocked
      }

      resolve(session);
    }, 650);
  });
}
