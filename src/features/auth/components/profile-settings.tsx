"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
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

export function ProfileSettings() {
  const router = useRouter();
  const storeUser = useAuthStore((s) => s.user);
  const { data: queriedUser } = useCurrentUser();
  const user = queriedUser ?? storeUser;
  const updateProfile = useUpdateProfile();
  const changePassword = useChangePassword();
  const logout = useLogout();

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
    <div className="mx-auto max-w-2xl space-y-8">
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Profile information
        </h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          {user?.email}{" "}
          <span
            className={
              user?.isEmailVerified
                ? "ml-2 rounded-full bg-teal-100 px-2 py-0.5 text-xs font-medium text-teal-700 dark:bg-teal-950 dark:text-teal-300"
                : "ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-950 dark:text-amber-300"
            }
          >
            {user?.isEmailVerified ? "Verified" : "Unverified"}
          </span>
        </p>

        <form onSubmit={onSaveProfile} className="mt-5 space-y-4" noValidate>
          {updateProfile.isSuccess ? (
            <div className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-sm text-teal-800 dark:border-teal-900/50 dark:bg-teal-950/40 dark:text-teal-200">
              Profile updated.
            </div>
          ) : null}
          {updateProfile.isError ? (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
            >
              {updateProfile.error instanceof ApiClientError
                ? updateProfile.error.message
                : "Failed to update profile."}
            </div>
          ) : null}

          <div>
            <label
              htmlFor="fullName"
              className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Full name
            </label>
            <input
              id="fullName"
              type="text"
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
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
              className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Avatar URL (optional)
            </label>
            <input
              id="avatarUrl"
              type="url"
              placeholder="https://..."
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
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
            className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:opacity-60"
          >
            {updateProfile.isPending ? "Saving..." : "Save changes"}
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Change password
        </h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Changing your password signs out all active sessions.
        </p>

        <form onSubmit={onChangePassword} className="mt-5 space-y-4" noValidate>
          {changePassword.isError ? (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
            >
              {changePassword.error instanceof ApiClientError
                ? changePassword.error.message
                : "Failed to change password."}
            </div>
          ) : null}

          <div>
            <label
              htmlFor="currentPassword"
              className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Current password
            </label>
            <input
              id="currentPassword"
              type="password"
              autoComplete="current-password"
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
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
              className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              New password
            </label>
            <input
              id="newPassword"
              type="password"
              autoComplete="new-password"
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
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
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {changePassword.isPending ? "Updating..." : "Update password"}
          </button>
        </form>
      </section>
    </div>
  );
}
