import axios, { AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import * as SecureStore from 'expo-secure-store';
import { API_BASE } from '../../constants/config';

const STORAGE_KEY_ACCESS = 'lensai_access_token';
const STORAGE_KEY_REFRESH = 'lensai_refresh_token';

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach auth token on every request
apiClient.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const token = await SecureStore.getItemAsync(STORAGE_KEY_ACCESS);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto refresh on 401
apiClient.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refreshToken = await SecureStore.getItemAsync(STORAGE_KEY_REFRESH);
        if (!refreshToken) throw new Error('No refresh token');

        const { data } = await axios.post(`${API_BASE}/auth/refresh`, { refreshToken });
        await SecureStore.setItemAsync(STORAGE_KEY_ACCESS, data.accessToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return apiClient(original);
      } catch {
        await clearTokens();
        // Redirect to login — handled by auth store listener
      }
    }
    return Promise.reject(error);
  },
);

export async function saveTokens(accessToken: string, refreshToken: string): Promise<void> {
  await Promise.all([
    SecureStore.setItemAsync(STORAGE_KEY_ACCESS, accessToken),
    SecureStore.setItemAsync(STORAGE_KEY_REFRESH, refreshToken),
  ]);
}

export async function clearTokens(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(STORAGE_KEY_ACCESS),
    SecureStore.deleteItemAsync(STORAGE_KEY_REFRESH),
  ]);
}

export async function getAccessToken(): Promise<string | null> {
  return SecureStore.getItemAsync(STORAGE_KEY_ACCESS);
}

export interface ApiError {
  message: string;
  code?: string;
  statusCode?: number;
}

export function parseApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { detail?: string; message?: string } | undefined;
    return {
      message: data?.detail ?? data?.message ?? error.message ?? 'Đã có lỗi xảy ra',
      statusCode: error.response?.status,
    };
  }
  if (error instanceof Error) return { message: error.message };
  return { message: 'Đã có lỗi xảy ra' };
}
