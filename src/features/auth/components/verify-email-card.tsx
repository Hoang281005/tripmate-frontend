"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { ApiClientError } from "@/shared/lib/api-client";
import { useVerifyEmail } from "../hooks/use-auth";

export function VerifyEmailCard() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const verify = useVerifyEmail();
  const firedRef = useRef(false);

  useEffect(() => {
    if (!token || firedRef.current) {
      return;
    }
    firedRef.current = true;
    verify.mutate(token);
  }, [token, verify]);

  if (!token) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
      >
        Thiếu mã xác minh email. Vui lòng mở đầy đủ đường link từ email của bạn.
      </div>
    );
  }

  if (verify.isPending || verify.isIdle) {
    return (
      <p className="text-sm text-slate-500">Đang xác minh địa chỉ email...</p>
    );
  }

  if (verify.isError) {
    const message =
      verify.error instanceof ApiClientError
        ? verify.error.message
        : "Liên kết xác minh không hợp lệ hoặc đã hết hạn.";
    return (
      <div className="space-y-4">
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {message}
        </div>
        <Link
          href="/login"
          className="block w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Quay lại đăng nhập
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-800">
        Xác minh email thành công! Bạn có thể đăng nhập vào TripMate ngay bây
        giờ.
      </div>
      <Link
        href="/login"
        className="block w-full rounded-xl bg-gradient-to-r from-[#0d9488] to-[#0369a1] px-4 py-3 text-center text-sm font-semibold text-white transition hover:opacity-95"
      >
        Đăng nhập →
      </Link>
    </div>
  );
}
