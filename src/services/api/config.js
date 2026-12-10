// Production builds are served by the backend itself, so the API lives on the
// same origin. This also makes the same build work from the host (localhost),
// from a LAN IP, or from a phone without rebuilding.
const RAW_DEFAULT_API_BASE_URL = '/api/v1';

const ENV_API_BASE_URL = import.meta.env?.VITE_API_BASE_URL;
const ENV_DEFAULT_PAGE_SIZE = import.meta.env?.VITE_DEFAULT_PAGE_SIZE;

export const API_BASE_URL_STORAGE_KEY = 'quran_school_api_base_url';

function parsePageSize(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 20;
}

export const DEFAULT_PAGE_SIZE = parsePageSize(ENV_DEFAULT_PAGE_SIZE);

let cachedBaseUrl = null;

function getStorage() {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function normalizeBaseUrl(value, fallback = RAW_DEFAULT_API_BASE_URL) {
  const raw = String(value ?? '').trim();
  if (!raw) return fallback;

  // Relative base (the default): resolved by the browser against the current
  // origin, so the host, LAN clients and phones all work unchanged.
  if (raw.startsWith('/')) {
    const path = raw.replace(/\/+$/, '');
    return path || '/api/v1';
  }

  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `http://${raw}`;

  try {
    const url = new URL(withProtocol);
    const path = url.pathname.replace(/\/+$/, '');

    if (!path) {
      url.pathname = '/api/v1';
    }

    return url.toString().replace(/\/+$/, '');
  } catch {
    return fallback;
  }
}

/**
 * A previously stored "http://localhost:3000" override is only meaningful on
 * the host itself. Ignore it when the page is opened from another device.
 */
function isStaleLocalhostUrl(value) {
  if (typeof window === 'undefined') return false;

  try {
    const url = new URL(value, window.location.origin);
    const storedIsLocal = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
    if (!storedIsLocal) return false;

    const pageIsLocal =
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1' ||
      window.location.hostname === '::1';

    return !pageIsLocal;
  } catch {
    return false;
  }
}

export const DEFAULT_API_BASE_URL = normalizeBaseUrl(
  ENV_API_BASE_URL || RAW_DEFAULT_API_BASE_URL
);

export function getApiBaseUrl() {
  if (cachedBaseUrl) return cachedBaseUrl;

  const storage = getStorage();
  if (storage) {
    try {
      const stored = storage.getItem(API_BASE_URL_STORAGE_KEY);
      if (stored) {
        if (isStaleLocalhostUrl(stored)) {
          storage.removeItem(API_BASE_URL_STORAGE_KEY);
        } else {
          cachedBaseUrl = normalizeBaseUrl(stored, DEFAULT_API_BASE_URL);
          return cachedBaseUrl;
        }
      }
    } catch {
      // Ignore storage access errors.
    }
  }

  cachedBaseUrl = DEFAULT_API_BASE_URL;
  return cachedBaseUrl;
}

export function setApiBaseUrl(value) {
  cachedBaseUrl = normalizeBaseUrl(value, DEFAULT_API_BASE_URL);

  const storage = getStorage();
  if (storage) {
    try {
      storage.setItem(API_BASE_URL_STORAGE_KEY, cachedBaseUrl);
    } catch {
      // Ignore storage access errors.
    }
  }

  return cachedBaseUrl;
}

export function resetApiBaseUrl() {
  cachedBaseUrl = DEFAULT_API_BASE_URL;

  const storage = getStorage();
  if (storage) {
    try {
      storage.removeItem(API_BASE_URL_STORAGE_KEY);
    } catch {
      // Ignore storage access errors.
    }
  }

  return cachedBaseUrl;
}
