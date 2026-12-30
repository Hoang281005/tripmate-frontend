import type { AuthUser } from "@/shared/stores/auth-store";

export type { AuthUser };

export interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}

export interface RegisterResponse {
  user: AuthUser;
}

export interface RefreshResponse {
  accessToken: string;
}

export interface MessageResponse {
  message: string;
}
