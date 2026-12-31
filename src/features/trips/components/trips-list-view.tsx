"use client";

import { useEffect, useRef, useState } from "react";
import { ApiClientError } from "@/shared/lib/api-client";
import { useCreateTrip, useTrips } from "../hooks/use-trips";
import { TripCard } from "./trip-card";
import { TripFormModal } from "./trip-form-modal";

type RoleFilter = "ALL" | "OWNER" | "JOINED";

const ROLE_TABS = [
  { key: "ALL", label: "Tất cả" },
  { key: "OWNER", label: "Của tôi (Owner)" },
  { key: "JOINED", label: "Đang tham gia" },
] as const;

const PAGE_SIZE = 50;

export function TripsListView() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("ALL");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const tabRefs = useRef<Partial<Record<RoleFilter, HTMLButtonElement | null>>>(
    {},
  );
  const [pillStyle, setPillStyle] = useState({
    left: 0,
    width: 0,
    ready: false,
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const updatePill = () => {
      const activeEl = tabRefs.current[roleFilter];
      if (!activeEl) return;
      setPillStyle({
        left: activeEl.offsetLeft,
        width: activeEl.offsetWidth,
        ready: true,
      });
    };

    updatePill();
    window.addEventListener("resize", updatePill);
    return () => window.removeEventListener("resize", updatePill);
  }, [roleFilter]);

  const { data, isLoading, isError, error } = useTrips({
    page,
    limit: PAGE_SIZE,
    search: debouncedSearch,
  });
  const createTrip = useCreateTrip();

  const allTrips = data?.data ?? [];
  const totalTrips = data?.meta?.total ?? allTrips.length;
  const totalPages = Math.max(1, Math.ceil(totalTrips / PAGE_SIZE));
  const trips = allTrips.filter((trip) => {
    if (roleFilter === "OWNER") return trip.myRole === "OWNER";
    if (roleFilter === "JOINED") return trip.myRole !== "OWNER";
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Chuyến đi của bạn
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Quản lý lịch trình, thành viên, địa điểm và chi phí cho từng chuyến
            đi.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
        >
          <span>+</span>
          <span>Tạo chuyến đi</span>
        </button>
      </div>

      {/* Search + Role Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4 w-4"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Tìm chuyến đi theo tên hoặc điểm đến"
            placeholder="Tìm theo tên hoặc điểm đến..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
          />
        </div>

        <div
          role="group"
          aria-label="Lọc chuyến đi theo vai trò"
          className="relative inline-flex items-center gap-1 rounded-2xl border border-slate-200 bg-slate-100/90 p-1.5 text-sm font-semibold"
        >
          <span
            aria-hidden="true"
            style={{
              transform: `translateX(${pillStyle.left}px)`,
              width: `${pillStyle.width}px`,
            }}
            className={`pointer-events-none absolute top-1.5 bottom-1.5 left-0 rounded-xl bg-white shadow-sm ring-1 ring-slate-200/80 transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[transform,width] ${
              pillStyle.ready ? "opacity-100" : "opacity-0"
            }`}
          />
          {ROLE_TABS.map((tab) => {
            const isActive = roleFilter === tab.key;
            return (
              <button
                key={tab.key}
                ref={(el) => {
                  tabRefs.current[tab.key] = el;
                }}
                type="button"
                aria-pressed={isActive}
                onClick={() => setRoleFilter(tab.key)}
                className={`relative z-10 cursor-pointer rounded-xl px-5 py-2 transition-[color,transform] duration-200 ease-out active:scale-95 ${
                  isActive
                    ? "text-teal-700"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
            />
          ))}
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error instanceof ApiClientError
            ? error.message
            : "Không thể tải danh sách chuyến đi."}
        </div>
      ) : trips.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <h2 className="text-base font-semibold text-slate-800">
            {search.trim() || roleFilter !== "ALL"
              ? "Không tìm thấy chuyến đi phù hợp"
              : "Chưa có chuyến đi nào"}
          </h2>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            {search.trim() || roleFilter !== "ALL"
              ? "Thử đổi từ khóa hoặc bộ lọc vai trò."
              : "Tạo chuyến đi đầu tiên để bắt đầu lập lịch trình cùng nhóm bạn."}
          </p>
          {!search.trim() && roleFilter === "ALL" ? (
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="mt-5 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
            >
              + Tạo chuyến đi đầu tiên
            </button>
          ) : null}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {trips.map((trip) => (
              <TripCard key={trip.id} trip={trip} />
            ))}
          </div>

          {totalPages > 1 ? (
            <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 sm:flex-row">
              <span>
                Đang hiển thị trang{" "}
                <strong className="text-slate-900">{page}</strong> /{" "}
                {totalPages} (tổng {totalTrips} chuyến đi)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Trang trước
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Trang sau
                </button>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {isCreateOpen ? (
        <TripFormModal
          mode="create"
          isSubmitting={createTrip.isPending}
          onClose={() => setIsCreateOpen(false)}
          onCreate={(payload) => createTrip.mutateAsync(payload)}
        />
      ) : null}
    </div>
  );
}
