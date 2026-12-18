export type UserRole = 'USER' | 'STAFF' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'DEACTIVATED';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  avatar: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserCreate {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface UserUpdate {
  name?: string;
  role?: UserRole;
  status?: UserStatus;
  avatar?: string | null;
}

export interface LoginResponse {
  user: User;
  token: string;
  refreshToken: string;
}
