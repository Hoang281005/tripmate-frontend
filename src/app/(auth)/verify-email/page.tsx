import Link from "next/link";
import { Suspense } from "react";
import { AuthCard } from "@/features/auth/components/auth-card";
import { VerifyEmailCard } from "@/features/auth/components/verify-email-card";

export default function VerifyEmailPage() {
  return (
    <AuthCard
      title="Xác minh email"
      subtitle="Đang xác nhận địa chỉ email TripMate của bạn."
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
        <VerifyEmailCard />
      </Suspense>
    </AuthCard>
  );
}
