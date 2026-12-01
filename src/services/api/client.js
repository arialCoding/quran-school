import { getApiBaseUrl } from './config';
import { clearSession, isSessionExpired, readSession } from './session';

export class ApiError extends Error {
  constructor({ message, code = 'UNKNOWN_ERROR', status = 0, details = null }) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

function notifyUnauthorized() {
  clearSession();

  if (typeof unauthorizedHandler === 'function') {
    try {
      unauthorizedHandler();
    } catch {
      // Ignore handler errors.
    }
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('quran-school:unauthorized'));
  }
}

function buildQuery(params) {
  if (!params) return '';

  const search = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    search.append(key, String(value));
  });

  const query = search.toString();
  return query ? `?${query}` : '';
}

function buildUrl(path, params) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${getApiBaseUrl()}${normalizedPath}${buildQuery(params)}`;
}

function buildHeaders({ body, token, headers, accept = 'application/json' }) {
  const nextHeaders = { Accept: accept, ...headers };

  if (body !== undefined && body !== null) {
    nextHeaders['Content-Type'] = 'application/json';
  }

  if (token) {
    nextHeaders.Authorization = `Bearer ${token}`;
  }

  return nextHeaders;
}

async function send(
  path,
  {
    method = 'GET',
    body,
    params,
    signal,
    auth = true,
    headers,
    accept,
  } = {}
) {
  const session = auth ? readSession() : null;

  if (auth && session && isSessionExpired(session)) {
    notifyUnauthorized();

    throw new ApiError({
      message: 'Your session has expired. Please sign in again.',
      code: 'SESSION_EXPIRED',
      status: 401,
    });
  }

  let response;

  try {
    response = await fetch(buildUrl(path, params), {
      method,
      headers: buildHeaders({
        body,
        token: session?.token,
        headers,
        accept,
      }),
      body:
        body === undefined || body === null ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error?.name === 'AbortError') throw error;

    throw new ApiError({
      message:
        'Unable to reach the server. Check the connection and the API address.',
      code: 'NETWORK_ERROR',
      status: 0,
    });
  }

  return response;
}

async function parseJson(response) {
  if (response.status === 204) return null;

  const text = await response.text();
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function toApiError(response, payload) {
  const error = payload?.error;

  return new ApiError({
    message: error?.message || `Request failed with status ${response.status}`,
    code: error?.code || 'HTTP_ERROR',
    status: response.status,
    details: error?.details ?? null,
  });
}

export async function request(path, options = {}) {
  const { auth = true } = options;
  const response = await send(path, options);

  if (!response.ok) {
    const payload = await parseJson(response);

    if (response.status === 401 && auth) {
      notifyUnauthorized();
    }

    throw toApiError(response, payload);
  }

  return parseJson(response);
}

function getFilenameFromDisposition(disposition, fallback) {
  if (!disposition) return fallback;

  const utf8Match = disposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match) {
    try {
      return decodeURIComponent(utf8Match[1].trim().replace(/^"|"$/g, ''));
    } catch {
      return fallback;
    }
  }

  const match = disposition.match(/filename="?([^";]+)"?/i);
  return match ? match[1].trim() : fallback;
}

export async function download(
  path,
  { params, fallbackFilename = 'report.pdf', signal } = {}
) {
  const response = await send(path, {
    method: 'GET',
    params,
    signal,
    accept: '*/*',
  });

  if (!response.ok) {
    let payload = null;

    try {
      payload = await response.json();
    } catch {
      // Ignore non-JSON error bodies.
    }

    if (response.status === 401) {
      notifyUnauthorized();
    }

    throw toApiError(response, payload);
  }

  const blob = await response.blob();
  const filename = getFilenameFromDisposition(
    response.headers.get('Content-Disposition'),
    fallbackFilename
  );

  if (typeof document !== 'undefined' && typeof URL !== 'undefined') {
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');

    anchor.href = objectUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }

  return { blob, filename };
}

export const api = {
  get: (path, options = {}) => request(path, { ...options, method: 'GET' }),
  post: (path, body, options = {}) =>
    request(path, { ...options, method: 'POST', body }),
  patch: (path, body, options = {}) =>
    request(path, { ...options, method: 'PATCH', body }),
  delete: (path, options = {}) =>
    request(path, { ...options, method: 'DELETE' }),
  download,
};