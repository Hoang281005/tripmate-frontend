"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { refreshAccessToken } from "@/shared/lib/api-client";
import { useAuthStore } from "@/shared/stores/auth-store";
import { getMeApi } from "../api/auth.api";
import { useLogout } from "../hooks/use-auth";

interface AuthGuardProps {
  children: ReactNode;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "TM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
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
      <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] text-sm text-slate-500">
        Đang tải không gian làm việc...
      </div>
    );
  }

  const isTripsActive = pathname.startsWith("/trips");
  const isSettingsActive = pathname.startsWith("/settings");

  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc]">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 px-4 py-3 backdrop-blur-sm sm:px-6">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link href="/trips" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0f9f8f] to-[#087f8c] text-white shadow-xs">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-5 w-5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="9" />
                  <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
                </svg>
              </span>
              <span className="text-xl font-bold tracking-tight text-slate-900">
                Trip<span className="text-teal-600">Mate</span>
              </span>
            </Link>

            <nav className="flex items-center gap-1 text-sm">
              <Link
                href="/trips"
                className={
                  isTripsActive
                    ? "rounded-xl bg-teal-50 px-3.5 py-1.5 font-semibold text-teal-700"
                    : "rounded-xl px-3.5 py-1.5 font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                }
              >
                Chuyến đi
              </Link>
              <Link
                href="/settings"
                className={
                  isSettingsActive
                    ? "rounded-xl bg-teal-50 px-3.5 py-1.5 font-semibold text-teal-700"
                    : "rounded-xl px-3.5 py-1.5 font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                }
              >
                Cài đặt
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 text-sm">
            {user ? (
              <Link
                href="/settings"
                className="hidden items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-3 text-slate-700 transition hover:border-teal-200 sm:inline-flex"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-600 text-[11px] font-bold text-white">
                  {getInitials(user.fullName)}
                </span>
                <span className="font-medium">{user.fullName}</span>
              </Link>
            ) : null}
            <button
              type="button"
              onClick={handleLogout}
              disabled={logout.isPending}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-4 w-4 text-slate-500"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>
    </div>
  );
}
