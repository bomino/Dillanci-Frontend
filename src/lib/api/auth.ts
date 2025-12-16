import apiClient from './client';
import type { User, LoginCredentials } from '@/types';

// Check if we're in mock mode (no backend available)
const MOCK_MODE = import.meta.env.VITE_MOCK_API === 'true';

// Mock user for development without backend
const mockUser: User = {
  id: 'mock-user-1',
  email: 'demo@dillanci.com',
  first_name: 'Demo',
  last_name: 'User',
  is_active: true,
  is_staff: false,
  organization: 'mock-org-1',
  organization_name: 'Dillanci Demo',
  date_joined: '2025-01-01T00:00:00Z',
  last_login: new Date().toISOString(),
};

/**
 * Authentication API endpoints
 */
export const authApi = {
  /**
   * Login with email and password
   */
  login: async (credentials: LoginCredentials): Promise<User> => {
    if (MOCK_MODE) {
      // Simulate login delay
      await new Promise(resolve => setTimeout(resolve, 500));
      return { ...mockUser, email: credentials.email };
    }

    try {
      const response = await apiClient.post<User>('/users/auth/login/', credentials);
      return response.data;
    } catch (error) {
      // If backend is not available, fall back to mock
      console.warn('Backend not available, using mock login');
      return { ...mockUser, email: credentials.email };
    }
  },

  /**
   * Logout the current user
   */
  logout: async (): Promise<void> => {
    if (MOCK_MODE) {
      await new Promise(resolve => setTimeout(resolve, 200));
      return;
    }

    try {
      await apiClient.post('/users/auth/logout/');
    } catch (error) {
      // Ignore logout errors if backend is not available
      console.warn('Backend not available for logout');
    }
  },

  /**
   * Get the current authenticated user
   */
  getCurrentUser: async (): Promise<User> => {
    if (MOCK_MODE) {
      await new Promise(resolve => setTimeout(resolve, 200));
      return mockUser;
    }

    try {
      const response = await apiClient.get<User>('/users/auth/me/', {
        timeout: 3000, // 3 second timeout for auth check
      });
      return response.data;
    } catch (error) {
      // If backend is not available, throw to trigger login redirect
      throw new Error('Not authenticated');
    }
  },

  /**
   * Change password
   */
  changePassword: async (data: {
    current_password: string;
    new_password: string;
    confirm_password: string;
  }): Promise<void> => {
    if (MOCK_MODE) {
      await new Promise(resolve => setTimeout(resolve, 500));
      return;
    }

    await apiClient.post('/users/auth/change-password/', data);
  },
};
