import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 35000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('fprs_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function extractErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string | string[] } | undefined;
    if (Array.isArray(data?.message)) {
      return data.message.join(' • ');
    }
    if (typeof data?.message === 'string') {
      return data.message;
    }
    if (err.code === 'ECONNABORTED') {
      return 'الخادم السحابي يستيقظ الآن (Cold Start) — انتظر ثوانٍ ثم أعد المحاولة.';
    }
    if (err.code === 'ERR_NETWORK') {
      return 'تعذّر الاتصال بالخادم الخلفي (Backend API). تحقق من الاتصال بالإنترنت أو انتظر استيقاظ خادم Render.';
    }
  }
  return 'حدث خطأ غير متوقع، يرجى المحاولة مجدداً.';
}
