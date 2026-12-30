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
        className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
      >
        Missing verification token. Please open the full link from your email.
      </div>
    );
  }

  if (verify.isPending || verify.isIdle) {
    return (
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Verifying your email address...
      </p>
    );
  }

  if (verify.isError) {
    const message =
      verify.error instanceof ApiClientError
        ? verify.error.message
        : "This verification link is invalid or has expired.";
    return (
      <div className="space-y-4">
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
        >
          {message}
        </div>
        <Link
          href="/login"
          className="block w-full rounded-lg border border-zinc-300 px-4 py-2.5 text-center text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-800 dark:border-teal-900/60 dark:bg-teal-950/40 dark:text-teal-200">
        Your email has been verified! You can now sign in to TripMate.
      </div>
      <Link
        href="/login"
        className="block w-full rounded-lg bg-teal-600 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-teal-700"
      >
        Sign in
      </Link>
    </div>
  );
}
