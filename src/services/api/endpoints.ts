import { apiClient, parseApiError } from './client';
import type { User } from '../../types/user';
import type { Photo } from '../../types/photo';
import type { AnalysisResult, AIMessage, Pose } from '../../types/ai';

// ── Auth ──────────────────────────────────────────────────────────────────────

export const authApi = {
  register: (email: string, password: string, name: string) =>
    apiClient.post<{ user: User; accessToken: string; refreshToken: string }>('/auth/register', {
      email,
      password,
      name,
    }),

  login: (email: string, password: string) =>
    apiClient.post<{ user: User; accessToken: string; refreshToken: string }>('/auth/login', {
      email,
      password,
    }),

  refresh: (refreshToken: string) =>
    apiClient.post<{ accessToken: string; refreshToken: string }>('/auth/refresh', {
      refreshToken,
    }),

  logout: () => apiClient.post('/auth/logout'),
};

// ── Photos ────────────────────────────────────────────────────────────────────

export const photosApi = {
  analyze: async (imageUri: string, imageBase64: string): Promise<AnalysisResult> => {
    const { data } = await apiClient.post<AnalysisResult>('/photos/analyze', {
      imageBase64,
      mimeType: 'image/jpeg',
    });
    return data;
  },

  edit: (photoId: string, settings: Record<string, number>) =>
    apiClient.post<{ editedUri: string }>(`/photos/${photoId}/edit`, { settings }),

  getHistory: (page = 1, limit = 20) =>
    apiClient.get<{ photos: Photo[]; total: number; page: number }>('/photos/history', {
      params: { page, limit },
    }),

  getById: (id: string) => apiClient.get<Photo>(`/photos/${id}`),

  delete: (id: string) => apiClient.delete(`/photos/${id}`),
};

// ── AI ────────────────────────────────────────────────────────────────────────

export const aiApi = {
  chat: (message: string, conversationId?: string, imageBase64?: string) =>
    apiClient.post<{ reply: string; conversationId: string }>('/ai/chat', {
      message,
      conversationId,
      imageBase64,
    }),

  getPoseRecommendation: (imageBase64: string, context: string) =>
    apiClient.post<{ poseIds: string[]; reasons: string[] }>('/ai/pose-recommendation', {
      imageBase64,
      context,
    }),
};

// ── Poses ─────────────────────────────────────────────────────────────────────

export const posesApi = {
  getAll: (categoryId?: string) =>
    apiClient.get<Pose[]>('/poses', { params: categoryId ? { categoryId } : {} }),

  getById: (id: string) => apiClient.get<Pose>(`/poses/${id}`),

  getCategories: () => apiClient.get('/poses/categories'),
};

// ── User ──────────────────────────────────────────────────────────────────────

export const userApi = {
  getMe: () => apiClient.get<User>('/users/me'),
  updateMe: (data: Partial<User>) => apiClient.patch<User>('/users/me', data),
  deleteMe: () => apiClient.delete('/users/me'),
};
