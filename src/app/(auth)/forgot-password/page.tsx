import Link from "next/link";
import { AuthCard } from "@/features/auth/components/auth-card";
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Quên mật khẩu?"
      subtitle="Chúng tôi sẽ gửi cho bạn liên kết đặt lại mật khẩu dùng một lần."
      footer={
        <Link
          href="/login"
          className="font-medium text-teal-700 hover:underline"
        >
          ← Quay lại đăng nhập
        </Link>
      }
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
