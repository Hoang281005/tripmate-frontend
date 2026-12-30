import type { ReactNode } from "react";
import { AuthGuard } from "@/features/auth/components/auth-guard";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return <AuthGuard>{children}</AuthGuard>;
}
