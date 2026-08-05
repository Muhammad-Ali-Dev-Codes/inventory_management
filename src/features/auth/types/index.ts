export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  storeId: string;
  createdAt: string;
}

export interface AuthResponse {
  success: boolean;
  error?: string;
  redirectTo?: string;
}
