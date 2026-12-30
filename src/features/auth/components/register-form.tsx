"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { ApiClientError } from "@/shared/lib/api-client";
import { useRegister } from "../hooks/use-auth";
import {
  registerFormSchema,
  type RegisterFormInput,
} from "../schemas/auth.schemas";

function getPasswordStrength(password: string): {
  score: number;
  label: string;
  color: string;
} {
  if (!password) {
    return {
      score: 0,
      label: "Nhập mật khẩu để kiểm tra độ mạnh",
      color: "bg-slate-200",
    };
  }
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score: 1, label: "Yếu", color: "bg-red-500" };
  if (score === 2)
    return { score: 2, label: "Trung bình", color: "bg-amber-500" };
  if (score === 3) return { score: 3, label: "Khá mạnh", color: "bg-sky-500" };
  return { score: 4, label: "Rất mạnh", color: "bg-emerald-500" };
}

export function RegisterForm() {
  const registerMutation = useRegister();
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormInput>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false,
    },
  });

  const watchedPassword = useWatch({ control, name: "password" }) ?? "";
  const strength = getPasswordStrength(watchedPassword);

  const onSubmit = handleSubmit(async (values) => {
    try {
      await registerMutation.mutateAsync({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
      });
    } catch {
      // Rendered from registerMutation.error
    }
  });

  if (registerMutation.isSuccess) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-800">
          Tạo tài khoản thành công! Vui lòng kiểm tra email để mở liên kết xác
          minh một lần trước khi đăng nhập.
        </div>
        <Link
          href="/login"
          className="block w-full rounded-xl bg-gradient-to-r from-[#0d9488] to-[#0369a1] px-4 py-3 text-center text-sm font-semibold text-white transition hover:opacity-95"
        >
          Chuyển đến đăng nhập →
        </Link>
      </div>
    );
  }

  const apiError =
    registerMutation.error instanceof ApiClientError
      ? registerMutation.error.message
      : registerMutation.error
        ? "Không thể tạo tài khoản. Vui lòng thử lại."
        : null;

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {apiError ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
        >
          {apiError}
        </div>
      ) : null}

      <div>
        <label
          htmlFor="fullName"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Họ và tên
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4 w-4"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20a8 8 0 0 1 16 0" />
            </svg>
          </span>
          <input
            id="fullName"
            type="text"
            autoComplete="name"
            placeholder="Nguyễn Văn A"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/15"
            {...register("fullName")}
          />
        </div>
        {errors.fullName ? (
          <p className="mt-1 text-xs text-red-600">{errors.fullName.message}</p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="email"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Email
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4 w-4"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="5" width="18" height="14" rx="2.5" />
              <path d="m4 7 8 6 8-6" />
            </svg>
          </span>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/15"
            {...register("email")}
          />
        </div>
        {errors.email ? (
          <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="password"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Mật khẩu
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4 w-4"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="5" y="11" width="14" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
          </span>
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Tối thiểu 8 ký tự"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/15"
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            className="absolute inset-y-0 right-3 flex items-center text-slate-400 transition hover:text-slate-600"
          >
            {showPassword ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-4 w-4"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-10-8-10-8a19.7 19.7 0 0 1 5.06-6.94" />
                <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 10 8 10 8a19.74 19.74 0 0 1-2.16 3.19" />
                <path d="m1 1 22 22" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-4 w-4"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>

        {/* 4-segment strength meter */}
        <div className="mt-2 grid grid-cols-4 gap-1.5">
          {[1, 2, 3, 4].map((level) => (
            <span
              key={level}
              className={`h-1 rounded-full transition-colors ${
                strength.score >= level ? strength.color : "bg-slate-200"
              }`}
            />
          ))}
        </div>
        <p className="mt-1 text-[11px] text-slate-500">{strength.label}</p>
        {errors.password ? (
          <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="confirmPassword"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Xác nhận mật khẩu
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4 w-4"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3 5 6v6c0 4.5 3 8 7 9 4-1 7-4.5 7-9V6l-7-3Z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </span>
          <input
            id="confirmPassword"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Nhập lại mật khẩu"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/15"
            {...register("confirmPassword")}
          />
        </div>
        {errors.confirmPassword ? (
          <p className="mt-1 text-xs text-red-600">
            {errors.confirmPassword.message}
          </p>
        ) : null}
      </div>

      <div>
        <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-slate-600">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
            {...register("acceptTerms")}
          />
          <span>
            Tôi đồng ý với{" "}
            <span className="font-medium text-teal-700">
              Điều khoản dịch vụ
            </span>{" "}
            và{" "}
            <span className="font-medium text-teal-700">
              Chính sách bảo mật
            </span>{" "}
            của TripMate.
          </span>
        </label>
        {errors.acceptTerms ? (
          <p className="mt-1 text-xs text-red-600">
            {errors.acceptTerms.message}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={registerMutation.isPending}
        className="w-full rounded-xl bg-gradient-to-r from-[#0d9488] to-[#0369a1] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {registerMutation.isPending ? "Đang tạo tài khoản..." : "Tạo tài khoản →"}
      </button>
    </form>
  );
}
