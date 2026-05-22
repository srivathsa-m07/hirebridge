import { AxiosError } from 'axios';

export function getApiErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (error instanceof AxiosError) {
    const msg = error.response?.data?.message;
    if (typeof msg === 'string' && msg.trim()) return msg;
    if (error.code === 'ERR_NETWORK') return 'Unable to reach the server. Check your connection and try again.';
    if (error.response?.status === 429) return 'Too many requests. Please wait a moment and retry.';
    if (error.response?.status === 503) return 'Service temporarily unavailable.';
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
