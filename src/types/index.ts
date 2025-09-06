export interface User {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterCredentials {
  username: string;
  first_name: string;
  last_name: string;
  password: string;
}

export interface Chat {
  id: number;
  name: string;
  user_1: number;
  user_2: number;
  created_at: string;
}

export interface ChatListResponse {
  results: Chat[];
}

export interface Message {
  id: string;
  chat_name: string;
  sender: string;
  message: string;
  timestamp: string;
}

export interface WebSocketMessage {
  type: 'message' | 'error' | 'connection';
  data: {
    message?: string;
    sender?: string;
    timestamp?: string;
    chat_name?: string;
  };
}