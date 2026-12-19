import axios from 'axios';

const rawApiUrl = process.env.NEXT_PUBLIC_API_URL?.trim();

if (!rawApiUrl && process.env.NODE_ENV === 'production') {
  throw new Error(
    'Configuration error: NEXT_PUBLIC_API_URL is required in production builds and runtime.'
  );
}

export const API_BASE_URL = (rawApiUrl || 'http://localhost:5193/api').replace(/\/+$/, '');
export const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

// Explicit Demo Mode flag (true if NEXT_PUBLIC_DEMO_MODE is explicitly 'true')
export const IS_DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === 'true';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request Interceptor for JWT Bearer Token Injection
apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('fixmyarea_jwt_token');
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor for Global Error Handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('fixmyarea_jwt_token');
    }
    return Promise.reject(error);
  }
);
