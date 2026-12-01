import { ApiError } from '../services/api/client';
import { DEFAULT_PAGE_SIZE } from '../services/api/config';

export const DEFAULT_PAGINATION = {
    page: 1,
    limit: DEFAULT_PAGE_SIZE,
    total: 0,
    totalPages: 0,
};

export function toApiError(error) {
    if (error instanceof ApiError) {
        return {
            code: error.code,
            message: error.message,
            details: error.details ?? null,
            status: error.status ?? 0,
        };
    }

    return {
        code: 'UNKNOWN_ERROR',
        message: error?.message || 'Unexpected error',
        details: null,
        status: 0,
    };
}

export function sameId(a, b) {
    if (a === undefined || a === null || b === undefined || b === null) {
        return false;
    }

    return String(a) === String(b);
}

/**
 * Handles both list shapes allowed by the contract:
 *
 *   { items, pagination: { page, limit, total, totalPages } }
 *   { items, page, limit, total, totalPages }
 *   [ ...items ]
 */
export function normalizeList(data) {
    if (Array.isArray(data)) {
        return {
            items: data,
            pagination: {
                ...DEFAULT_PAGINATION,
                total: data.length,
                totalPages: data.length > 0 ? 1 : 0,
            },
        };
    }

    const items = Array.isArray(data?.items) ? data.items : [];

    const pagination = data?.pagination ?? {
        page: data?.page ?? DEFAULT_PAGINATION.page,
        limit: data?.limit ?? (items.length || DEFAULT_PAGINATION.limit),
        total: data?.total ?? items.length,
        totalPages: data?.totalPages ?? (items.length > 0 ? 1 : 0),
    };

    return {
        items,
        pagination: { ...DEFAULT_PAGINATION, ...pagination },
    };
}

export function getItems(data) {
    if (Array.isArray(data)) return data;
    return Array.isArray(data?.items) ? data.items : [];
}

export function upsertItem(items, item) {
    if (!item || item.id === undefined) return items;

    const index = items.findIndex((entry) => sameId(entry.id, item.id));

    if (index === -1) {
        return [item, ...items];
    }

    const next = items.slice();
    next[index] = { ...next[index], ...item };
    return next;
}

export function updateItemIfPresent(items, item) {
    if (!item || item.id === undefined) return items;
    if (!items.some((entry) => sameId(entry.id, item.id))) return items;
    return upsertItem(items, item);
}

export function removeItem(items, id) {
    return items.filter((entry) => !sameId(entry.id, id));
}