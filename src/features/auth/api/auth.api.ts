import { apiClient } from "@/shared/lib/api-client";
import type {
  ChangePasswordInput,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  UpdateProfileInput,
} from "../schemas/auth.schemas";
import type {
  AuthUser,
  LoginResponse,
  MessageResponse,
  RefreshResponse,
  RegisterResponse,
} from "../types/auth.types";

export function registerApi(input: RegisterInput) {
  return apiClient<RegisterResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function loginApi(input: LoginInput) {
  return apiClient<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function refreshApi() {
  return apiClient<RefreshResponse>("/auth/refresh", {
    method: "POST",
  });
}

export function logoutApi() {
  return apiClient<MessageResponse>("/auth/logout", {
    method: "POST",
  });
}

export function verifyEmailApi(token: string) {
  return apiClient<MessageResponse>("/auth/verify-email", {
    method: "POST",
    body: JSON.stringify({ token }),
  });
}

export function forgotPasswordApi(input: ForgotPasswordInput) {
  return apiClient<MessageResponse>("/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function resetPasswordApi(token: string, newPassword: string) {
  return apiClient<MessageResponse>("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ token, newPassword }),
  });
}

export function getMeApi() {
  return apiClient<AuthUser>("/users/me");
}

export function updateMeApi(input: UpdateProfileInput) {
  const payload: { fullName: string; avatarUrl?: string } = {
    fullName: input.fullName,
  };
  if (input.avatarUrl !== "") {
    payload.avatarUrl = input.avatarUrl;
  }
  return apiClient<AuthUser>("/users/me", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function changePasswordApi(input: ChangePasswordInput) {
  return apiClient<MessageResponse>("/users/me/password", {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}
