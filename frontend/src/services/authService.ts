
import api from './api';
import { User, AuthToken } from '../types/user';

export const authService = {
  // Login using OAuth2 form data
  login: async (email: string, password: string): Promise<AuthToken> => {
    const params = new URLSearchParams();
    params.append('username', email);
    params.append('password', password);

    const response = await api.post<AuthToken>(
      '/auth/login',
      params,
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );

    // Save token for this browser tab only
    sessionStorage.setItem(
      'access_token',
      response.data.access_token
    );

    return response.data;
  },

  // Register customer
  register: async (
    name: string,
    email: string,
    password: string
  ): Promise<User> => {
    const response = await api.post<User>(
      '/auth/register',
      { name, email, password }
    );

    return response.data;
  },

  // Get logged-in user
  getCurrentUser: async (): Promise<User> => {
    const response = await api.get<User>('/auth/me');
    return response.data;
  },

  // Logout current tab
  logout: (): void => {
    sessionStorage.removeItem('access_token');
  },
};
