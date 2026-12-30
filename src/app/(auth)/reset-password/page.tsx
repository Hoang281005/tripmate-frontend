import Link from "next/link";
import { Suspense } from "react";
import { AuthCard } from "@/features/auth/components/auth-card";
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";

export default function ResetPasswordPage() {
  return (
    <AuthCard
      title="Đặt lại mật khẩu"
      subtitle="Chọn mật khẩu mới an toàn cho tài khoản TripMate của bạn."
      footer={
        <Link
          href="/login"
          className="font-medium text-teal-700 hover:underline"
        >
          ← Quay lại đăng nhập
        </Link>
      }
    >
      <Suspense fallback={<p className="text-sm text-slate-500">Đang tải...</p>}>
        <ResetPasswordForm />
      </Suspense>
    </AuthCard>
  );
}
