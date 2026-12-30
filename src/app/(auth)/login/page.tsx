import { AuthCard } from "@/features/auth/components/auth-card";
import { LoginForm } from "@/features/auth/components/login-form";

export default function LoginPage() {
  return (
    <AuthCard
      activeTab="login"
      title="Chào mừng trở lại!"
      subtitle="Đăng nhập để tiếp tục lên kế hoạch cho chuyến đi sắp tới của bạn."
    >
      <LoginForm />
    </AuthCard>
  );
}
