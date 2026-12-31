"use client";

import { useEffect, useState } from "react";
import { ApiClientError } from "@/shared/lib/api-client";
import { useCreateTrip, useTrips } from "../hooks/use-trips";
import { TripCard } from "./trip-card";
import { TripFormModal } from "./trip-form-modal";

type RoleFilter = "ALL" | "OWNER" | "JOINED";

export function TripsListView() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("ALL");
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, isLoading, isError, error } = useTrips({
    page: 1,
    limit: 50,
    search: debouncedSearch,
  });
  const createTrip = useCreateTrip();

  const allTrips = data?.data ?? [];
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

        <div className="inline-flex items-center gap-1 rounded-2xl border border-slate-200 bg-slate-100/90 p-1.5 text-sm font-medium">
          {(
            [
              { key: "ALL", label: "Tất cả" },
              { key: "OWNER", label: "Của tôi (Owner)" },
              { key: "JOINED", label: "Đang tham gia" },
            ] as const
          ).map((tab) => {
            const isActive = roleFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => setRoleFilter(tab.key)}
                className={
                  isActive
                    ? "cursor-pointer rounded-xl bg-white px-5 py-2 font-semibold text-teal-700 shadow-sm ring-1 ring-slate-200/80 transition-all duration-200 ease-out active:scale-95"
                    : "cursor-pointer rounded-xl px-5 py-2 text-slate-600 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-white/60 hover:text-slate-900 active:scale-95"
                }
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
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {trips.map((trip) => (
            <TripCard key={trip.id} trip={trip} />
          ))}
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
