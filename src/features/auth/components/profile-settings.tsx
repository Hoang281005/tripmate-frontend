"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { ApiClientError } from "@/shared/lib/api-client";
import { useAuthStore } from "@/shared/stores/auth-store";
import {
  useChangePassword,
  useCurrentUser,
  useLogout,
  useUpdateProfile,
} from "../hooks/use-auth";
import {
  changePasswordSchema,
  updateProfileSchema,
  type ChangePasswordInput,
  type UpdateProfileInput,
} from "../schemas/auth.schemas";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "TM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function ProfileSettings() {
  const router = useRouter();
  const storeUser = useAuthStore((s) => s.user);
  const { data: queriedUser } = useCurrentUser();
  const user = queriedUser ?? storeUser;
  const updateProfile = useUpdateProfile();
  const changePassword = useChangePassword();
  const logout = useLogout();
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);

  const profileForm = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      fullName: user?.fullName ?? "",
      avatarUrl: user?.avatarUrl ?? "",
    },
  });

  useEffect(() => {
    if (user && !profileForm.formState.isDirty) {
      profileForm.reset({
        fullName: user.fullName,
        avatarUrl: user.avatarUrl ?? "",
      });
    }
  }, [user, profileForm]);

  const watchedAvatar = useWatch({
    control: profileForm.control,
    name: "avatarUrl",
  });
  const avatarCandidate = (watchedAvatar ?? user?.avatarUrl ?? "").trim();
  const showAvatar =
    (avatarCandidate.startsWith("http://") ||
      avatarCandidate.startsWith("https://")) &&
    failedAvatarUrl !== avatarCandidate;

  const passwordForm = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "" },
  });

  const onSaveProfile = profileForm.handleSubmit(async (values) => {
    try {
      await updateProfile.mutateAsync(values);
    } catch {
      // Rendered below
    }
  });

  const onChangePassword = passwordForm.handleSubmit(async (values) => {
    try {
      await changePassword.mutateAsync(values);
    } catch {
      // Rendered below
      return;
    }
    passwordForm.reset();
    try {
      await logout.mutateAsync();
    } catch {
      // Session is cleared in useLogout onSettled.
    } finally {
      router.replace("/login");
    }
  });

  return (
    <div className="grid max-w-4xl gap-6 lg:grid-cols-2">
      {/* Profile Info Card */}
      <section className="flex flex-col rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_4px_20px_-8px_rgba(15,23,42,0.08)] sm:p-7">
        <div className="flex min-h-14 items-center gap-4">
          {showAvatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarCandidate}
              alt={user?.fullName ?? "Avatar"}
              onError={() => setFailedAvatarUrl(avatarCandidate)}
              className="h-14 w-14 rounded-full border border-slate-200 object-cover"
            />
          ) : (
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0f9f8f] to-[#087f8c] text-lg font-bold text-white shadow-xs">
              {getInitials(user?.fullName ?? "TripMate")}
            </span>
          )}
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-slate-900">
              Thông tin hồ sơ
            </h2>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="truncate">{user?.email}</span>
              <span
                className={
                  user?.isEmailVerified
                    ? "rounded-full bg-teal-50 px-2 py-0.5 font-semibold text-teal-700"
                    : "rounded-full bg-amber-50 px-2 py-0.5 font-semibold text-amber-700"
                }
              >
                {user?.isEmailVerified ? "Đã xác minh" : "Chưa xác minh"}
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={onSaveProfile} className="mt-6 space-y-4" noValidate>
          {updateProfile.isSuccess ? (
            <div className="rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2.5 text-sm text-teal-800">
              Đã lưu thông tin hồ sơ.
            </div>
          ) : null}
          {updateProfile.isError ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
            >
              {updateProfile.error instanceof ApiClientError
                ? updateProfile.error.message
                : "Không thể cập nhật hồ sơ."}
            </div>
          ) : null}

          <div>
            <label
              htmlFor="fullName"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Họ và tên
            </label>
            <input
              id="fullName"
              type="text"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/15"
              {...profileForm.register("fullName")}
            />
            {profileForm.formState.errors.fullName ? (
              <p className="mt-1 text-xs text-red-600">
                {profileForm.formState.errors.fullName.message}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="avatarUrl"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              URL ảnh đại diện (tùy chọn)
            </label>
            <input
              id="avatarUrl"
              type="url"
              placeholder="https://..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/15"
              {...profileForm.register("avatarUrl")}
            />
            {profileForm.formState.errors.avatarUrl ? (
              <p className="mt-1 text-xs text-red-600">
                {profileForm.formState.errors.avatarUrl.message}
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={updateProfile.isPending}
            className="w-full rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-60 sm:w-auto sm:px-6"
          >
            {updateProfile.isPending ? "Đang lưu..." : "Lưu thay đổi"}
          </button>
        </form>
      </section>

      {/* Change Password Card */}
      <section className="flex flex-col rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_4px_20px_-8px_rgba(15,23,42,0.08)] sm:p-7">
        <div className="flex min-h-14 items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-6 w-6"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="5" y="11" width="14" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
          </span>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Đổi mật khẩu</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Sau khi đổi, tất cả phiên đăng nhập sẽ được đăng xuất.
            </p>
          </div>
        </div>

        <form onSubmit={onChangePassword} className="mt-6 space-y-4" noValidate>
          {changePassword.isError ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
            >
              {changePassword.error instanceof ApiClientError
                ? changePassword.error.message
                : "Không thể đổi mật khẩu."}
            </div>
          ) : null}

          <div>
            <label
              htmlFor="currentPassword"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Mật khẩu hiện tại
            </label>
            <input
              id="currentPassword"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/15"
              {...passwordForm.register("currentPassword")}
            />
            {passwordForm.formState.errors.currentPassword ? (
              <p className="mt-1 text-xs text-red-600">
                {passwordForm.formState.errors.currentPassword.message}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="newPassword"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Mật khẩu mới
            </label>
            <input
              id="newPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Tối thiểu 8 ký tự"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/15"
              {...passwordForm.register("newPassword")}
            />
            {passwordForm.formState.errors.newPassword ? (
              <p className="mt-1 text-xs text-red-600">
                {passwordForm.formState.errors.newPassword.message}
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={changePassword.isPending}
            className="w-full rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-60 sm:w-auto sm:px-6"
          >
            {changePassword.isPending ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
          </button>
        </form>
      </section>
    </div>
  );
}
