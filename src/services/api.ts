import axios, { AxiosResponse } from 'axios';
import { AuthTokens, LoginCredentials, RegisterCredentials, User, Chat, ChatListResponse } from '../types';

const BASE_URL = ' http://127.0.0.1:8000';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle token expiration
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const apiService = {
  // Auth endpoints
  login: async (credentials: LoginCredentials): Promise<AuthTokens> => {
    const response: AxiosResponse<AuthTokens> = await api.post('/auth/login/', credentials);
    return response.data;
  },

  register: async (credentials: RegisterCredentials): Promise<void> => {
    await api.post('/auth/register/', credentials);
  },

  getCurrentUser: async (): Promise<User> => {
    const response: AxiosResponse<User> = await api.get('/auth/me/');
    return response.data;
  },

  // Chat endpoints
  getChats: async (): Promise<Chat[]> => {
    const response: AxiosResponse<ChatListResponse> = await api.get('/chat/');
    // Handle both paginated response with results array and direct array response
    const data = response.data;
    if (Array.isArray(data)) {
      return data;
    }
    if (data && Array.isArray(data.results)) {
      return data.results;
    }
    return [];
  },

  createChat: async (name: string, userId: number): Promise<Chat> => {
    const response: AxiosResponse<Chat> = await api.post('/chat/', {
      name,
      user: userId,
    });
    return response.data;
  },
};
