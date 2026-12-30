import { AuthCard } from "@/features/auth/components/auth-card";
import { RegisterForm } from "@/features/auth/components/register-form";

export default function RegisterPage() {
  return (
    <AuthCard
      activeTab="register"
      title="Tạo tài khoản mới"
      subtitle="Bắt đầu hành trình khám phá thế giới cùng cộng đồng TripMate."
    >
      <RegisterForm />
    </AuthCard>
  );
}
