export const SESSION_STORAGE_KEY = 'quran_school_session_v1';

function getStorage(kind = 'local') {
  if (typeof window === 'undefined') return null;
  try {
    return kind === 'session' ? window.sessionStorage : window.localStorage;
  } catch {
    return null;
  }
}

function readFrom(storage) {
  if (!storage) return null;

  try {
    const raw = storage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.token) return null;

    return parsed;
  } catch {
    return null;
  }
}

export function readSession() {
  return readFrom(getStorage('local')) ?? readFrom(getStorage('session'));
}

export function writeSession(session, remember) {
  const local = getStorage('local');
  const sessionStore = getStorage('session');

  if (!local && !sessionStore) return;

  try {
    if (remember === true) {
      sessionStore?.removeItem(SESSION_STORAGE_KEY);
      local?.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
      return;
    }

    if (remember === false) {
      local?.removeItem(SESSION_STORAGE_KEY);
      sessionStore?.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
      return;
    }

    // No preference supplied: keep the session in its current storage.
    const target = local?.getItem(SESSION_STORAGE_KEY) ? local : sessionStore;
    target?.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage access errors.
  }
}

export function clearSession() {
  [getStorage('local'), getStorage('session')].forEach((storage) => {
    if (!storage) return;

    try {
      storage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage access errors.
    }
  });
}

export function isSessionExpired(session) {
  if (!session || !session.token) return true;
  if (!session.expiresAt) return false;

  const expiresAt = new Date(session.expiresAt).getTime();
  if (Number.isNaN(expiresAt)) return false;

  return expiresAt <= Date.now();
}