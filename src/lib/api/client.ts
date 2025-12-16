import axios from 'axios';
import type { ApiError } from '@/types';

// API base URL - uses proxy in development
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/v1';

/**
 * Create Axios instance with default configuration
 * Uses session-based authentication (cookies)
 */
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Required for session cookies
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    // Get CSRF token from cookie if available
    const csrfToken = document.cookie
      .split('; ')
      .find((row) => row.startsWith('csrftoken='))
      ?.split('=')[1];

    if (csrfToken) {
      config.headers['X-CSRFToken'] = csrfToken;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 Unauthorized - redirect to login
    if (error.response?.status === 401) {
      // Only redirect if not already on login page
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }

    // Handle 403 Forbidden
    if (error.response?.status === 403) {
      console.error('Access denied:', error.response.data);
    }

    // Handle network errors
    if (!error.response) {
      console.error('Network error:', error.message);
    }

    return Promise.reject(error);
  }
);

/**
 * Extract error message from API error response
 */
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiError | undefined;

    // Check for detail message (DRF standard)
    if (data?.detail) {
      return data.detail;
    }

    // Check for message field
    if (data?.message) {
      return data.message;
    }

    // Check for field-level errors
    if (data?.errors) {
      const firstField = Object.keys(data.errors)[0];
      if (firstField && data.errors[firstField].length > 0) {
        return data.errors[firstField][0];
      }
    }

    // Fall back to status text or generic message
    return error.response?.statusText || 'An error occurred';
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'An unexpected error occurred';
}

export default apiClient;
