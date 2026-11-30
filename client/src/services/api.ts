export const BACKEND_URL =
  import.meta.env.VITE_API_URL ||
  (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1'
    ? 'https://blinksend-1.onrender.com'
    : '');

export const API_BASE = `${BACKEND_URL}/api`;

export async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('blinksend_token') || localStorage.getItem('qrshare_token');
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'API Request failed');
  }

  return data as T;
}

export const api = {
  // System
  getHealth: () => request<{ status: string; localIp: string; lanClientUrl: string }>('/health'),

  // Auth
  login: (email: string, password: string) =>
    request<{ user: any; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (name: string, email: string, password: string) =>
    request<{ user: any; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    }),
  getProfile: () => request<{ user: any }>('/auth/me'),

  // Files
  uploadFile: (formData: FormData) =>
    request<{ file: any; shareUrl: string }>('/files/upload', {
      method: 'POST',
      body: formData,
    }),
  getFileByShareId: (shareId: string) =>
    request<{ file: any; hasPassword: boolean }>(`/files/share/${shareId}`),
  verifyPassword: (shareId: string, password: string) =>
    request<{ accessJwt: string }>(`/files/share/${shareId}/verify-password`, {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),
  getMyFiles: () => request<{ files: any[] }>('/files/my-files'),
  updateFile: (id: string, updates: any) =>
    request<{ file: any }>(`/files/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }),
  deleteFile: (id: string) =>
    request<{ message: string }>(`/files/${id}`, {
      method: 'DELETE',
    }),

  // Analytics & Admin
  getAnalyticsSummary: () => request<{ summary: any }>('/analytics/summary'),
  getNotifications: () => request<{ notifications: any[] }>('/analytics/notifications'),
  markNotificationsRead: () =>
    request<{ message: string }>('/analytics/notifications/read', { method: 'POST' }),
  getAdminOverview: () => request<{ metrics: any; systemLogs: any[] }>('/admin/overview'),
  getAdminUsers: () => request<{ users: any[] }>('/admin/users'),
  adminDeleteFile: (id: string) => request<{ message: string }>(`/admin/files/${id}`, { method: 'DELETE' }),

  // Developer API V1
  generateApiKey: () =>
    request<{ apiKey: string; rateLimit: string }>('/v1/keys/generate', {
      method: 'POST',
    }),
  uploadFileV1: (formData: FormData, apiKey: string) =>
    request<any>('/v1/files/upload', {
      method: 'POST',
      headers: {
        'X-API-Key': apiKey,
      },
      body: formData,
    }),
};
