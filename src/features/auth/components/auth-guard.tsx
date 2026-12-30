"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { refreshAccessToken } from "@/shared/lib/api-client";
import { useAuthStore } from "@/shared/stores/auth-store";
import { getMeApi } from "../api/auth.api";
import { useLogout } from "../hooks/use-auth";

interface AuthGuardProps {
  children: ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const accessToken = useAuthStore((s) => s.accessToken);
  const user = useAuthStore((s) => s.user);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const logout = useLogout();

  useEffect(() => {
    let active = true;

    async function bootstrapSession() {
      const store = useAuthStore.getState();
      if (store.accessToken) {
        if (!store.user) {
          try {
            const me = await getMeApi();
            if (active) store.setUser(me.data);
          } catch {
            if (active) {
              store.clearSession();
              router.replace("/login");
            }
          }
        }
        if (active) store.setHydrated(true);
        return;
      }

      const refreshed = await refreshAccessToken();
      if (!refreshed) {
        if (active) router.replace("/login");
        return;
      }
      try {
        const me = await getMeApi();
        if (active) store.setSession(refreshed, me.data);
      } catch {
        if (active) {
          store.clearSession();
          router.replace("/login");
        }
      }
    }

    void bootstrapSession();
    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    if (isHydrated && !accessToken) {
      router.replace("/login");
    }
  }, [isHydrated, accessToken, router]);

  const handleLogout = async () => {
    try {
      await logout.mutateAsync();
    } catch {
      // Session is cleared in useLogout onSettled.
    } finally {
      router.replace("/login");
    }
  };

  if (!isHydrated || !accessToken) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-sm text-zinc-500 dark:bg-zinc-950 dark:text-zinc-400">
        Loading your workspace...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-zinc-200 bg-white px-6 py-4 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link
              href="/trips"
              className="text-lg font-semibold tracking-tight text-teal-600 dark:text-teal-400"
            >
              TripMate
            </Link>
            <nav className="flex items-center gap-4 text-sm text-zinc-600 dark:text-zinc-300">
              <Link href="/trips" className="hover:text-zinc-900 dark:hover:text-white">
                Trips
              </Link>
              <Link href="/settings" className="hover:text-zinc-900 dark:hover:text-white">
                Settings
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-4 text-sm">
            {user ? (
              <span className="hidden text-zinc-600 sm:inline dark:text-zinc-300">
                {user.fullName}
              </span>
            ) : null}
            <button
              type="button"
              onClick={handleLogout}
              disabled={logout.isPending}
              className="rounded-lg border border-zinc-300 px-3 py-1.5 font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">
        {children}
      </main>
    </div>
  );
}
