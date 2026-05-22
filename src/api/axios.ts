import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const API = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30_000,
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

type RetryConfig = InternalAxiosRequestConfig & { _retry?: boolean };

API.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetryConfig | undefined;
    const status = error.response?.status;

    if (status === 401) {
      localStorage.removeItem('token');
    }

    const isRetryable =
      !config?._retry &&
      (!error.response || error.code === 'ERR_NETWORK' || status === 502 || status === 503);

    if (config && isRetryable) {
      config._retry = true;
      await new Promise((r) => setTimeout(r, 800));
      return API(config);
    }

    return Promise.reject(error);
  }
);
