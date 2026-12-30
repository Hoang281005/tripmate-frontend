import Link from "next/link";
import { Suspense } from "react";
import { AuthCard } from "@/features/auth/components/auth-card";
import { VerifyEmailCard } from "@/features/auth/components/verify-email-card";

export default function VerifyEmailPage() {
  return (
    <AuthCard
      title="Email verification"
      subtitle="Confirming your TripMate email address"
      footer={
        <Link
          href="/login"
          className="font-medium text-teal-600 hover:underline dark:text-teal-400"
        >
          Go to sign in
        </Link>
      }
    >
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading...</p>}>
        <VerifyEmailCard />
      </Suspense>
    </AuthCard>
  );
}
