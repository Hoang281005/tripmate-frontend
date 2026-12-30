"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/shared/stores/auth-store";
import {
  changePasswordApi,
  forgotPasswordApi,
  getMeApi,
  loginApi,
  logoutApi,
  registerApi,
  resetPasswordApi,
  updateMeApi,
  verifyEmailApi,
} from "../api/auth.api";
import type {
  ChangePasswordInput,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  UpdateProfileInput,
} from "../schemas/auth.schemas";

export const AUTH_QUERY_KEYS = {
  me: ["auth", "me"] as const,
};

export function useCurrentUser() {
  const accessToken = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: AUTH_QUERY_KEYS.me,
    queryFn: async () => {
      const res = await getMeApi();
      useAuthStore.getState().setUser(res.data);
      return res.data;
    },
    enabled: Boolean(accessToken),
    retry: false,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: LoginInput) => loginApi(input),
    onSuccess: (res) => {
      useAuthStore.getState().setSession(res.data.accessToken, res.data.user);
      queryClient.setQueryData(AUTH_QUERY_KEYS.me, res.data.user);
    },
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: (input: RegisterInput) => registerApi(input),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => logoutApi(),
    onSettled: () => {
      useAuthStore.getState().clearSession();
      queryClient.clear();
    },
  });
}

export function useVerifyEmail() {
  return useMutation({
    mutationFn: (token: string) => verifyEmailApi(token),
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (input: ForgotPasswordInput) => forgotPasswordApi(input),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: ({ token, newPassword }: { token: string; newPassword: string }) =>
      resetPasswordApi(token, newPassword),
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateProfileInput) => updateMeApi(input),
    onSuccess: (res) => {
      useAuthStore.getState().setUser(res.data);
      queryClient.setQueryData(AUTH_QUERY_KEYS.me, res.data);
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (input: ChangePasswordInput) => changePasswordApi(input),
  });
}
