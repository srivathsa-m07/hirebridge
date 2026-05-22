import type { AxiosResponse } from 'axios';

/**
 * Reads `data` from the backend envelope `{ success, message, data }`.
 * If the body is not wrapped (legacy), returns the body as-is.
 */
export function getApiPayload<T>(response: AxiosResponse<unknown>): T {
  const body = response.data as Record<string, unknown> | null | undefined;
  if (
    body &&
    typeof body === 'object' &&
    'success' in body &&
    typeof body.success === 'boolean' &&
    'data' in body
  ) {
    return body.data as T;
  }
  return response.data as T;
}

/** Same as getApiPayload but guarantees an array (never crashes .map on wrong shape). */
export function getApiPayloadArray<T>(response: AxiosResponse<unknown>): T[] {
  const payload = getApiPayload<unknown>(response);
  return Array.isArray(payload) ? (payload as T[]) : [];
}
