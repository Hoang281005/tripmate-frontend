"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiClientError } from "@/shared/lib/api-client";
import { useDeleteTrip, useTrip, useUpdateTrip } from "../hooks/use-trips";
import { formatBudget, formatShortDate } from "./trip-card";
import { TripFormModal } from "./trip-form-modal";

interface TripDetailViewProps {
  tripId: string;
}

export function TripDetailView({ tripId }: TripDetailViewProps) {
  const router = useRouter();
  const { data: trip, isLoading, isError, error } = useTrip(tripId);
  const updateTrip = useUpdateTrip(tripId);
  const deleteTrip = useDeleteTrip();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!isDeleteOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !deleteTrip.isPending) {
        setIsDeleteOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [deleteTrip.isPending, isDeleteOpen]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-64 animate-pulse rounded-3xl bg-slate-200" />
        <div className="h-28 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    );
  }

  if (isError || !trip) {
    return (
      <div className="space-y-4">
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error instanceof ApiClientError
            ? error.message
            : "Không tìm thấy chuyến đi hoặc bạn không có quyền truy cập."}
        </div>
        <Link
          href="/trips"
          className="inline-block text-sm font-medium text-teal-700 hover:underline"
        >
          ← Quay lại danh sách chuyến đi
        </Link>
      </div>
    );
  }

  const isOwner = trip.myRole === "OWNER";
  const showImage =
    Boolean(trip.coverImageUrl) && failedUrl !== trip.coverImageUrl;

  const handleConfirmDelete = async () => {
    setDeleteError(null);
    try {
      await deleteTrip.mutateAsync(trip.id);
      router.replace("/trips");
    } catch (err) {
      setDeleteError(
        err instanceof ApiClientError
          ? err.message
          : "Không thể xóa chuyến đi.",
      );
    }
  };

  return (
    <div className="space-y-6">
      <Link
        href="/trips"
        className="group inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-2xs transition duration-200 hover:border-teal-300 hover:bg-teal-50/70 hover:text-teal-700 hover:shadow-sm active:scale-[0.97]"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M19 12H5" />
          <path d="m12 19-7-7 7-7" />
        </svg>
        <span>Danh sách chuyến đi</span>
      </Link>

      {/* Hero Cover Card */}
      <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_8px_30px_-14px_rgba(15,23,42,0.12)]">
        <div className="relative h-64 w-full bg-gradient-to-br from-[#0f8c82] via-[#0d6f7a] to-[#084c75] sm:h-72">
          {showImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={trip.coverImageUrl ?? undefined}
              alt={trip.title}
              onError={() => setFailedUrl(trip.coverImageUrl)}
              className="h-full w-full object-cover"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-900/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-4 p-6 text-white sm:flex-row sm:items-end sm:justify-between sm:p-8">
            <div>
              <span className="inline-block rounded-full bg-teal-600/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide backdrop-blur-sm">
                Vai trò: {trip.myRole}
              </span>
              <h1 className="mt-2.5 text-3xl font-bold tracking-tight sm:text-4xl">
                {trip.title}
              </h1>
              <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-100">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-4 w-4"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10Z" />
                  <circle cx="12" cy="11" r="2" />
                </svg>
                <span>{trip.destination}</span>
              </p>
            </div>
            {isOwner ? (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(true)}
                  className="group inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-teal-50 hover:text-teal-700 hover:shadow-md active:translate-y-0 active:scale-[0.96]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-4 w-4 text-slate-600 transition duration-200 group-hover:-rotate-12 group-hover:scale-110 group-hover:text-teal-600"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                  Chỉnh sửa
                </button>
                <button
                  type="button"
                  onClick={() => setIsDeleteOpen(true)}
                  className="group inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-rose-700 hover:shadow-md active:translate-y-0 active:scale-[0.96]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-4 w-4 transition duration-200 group-hover:scale-110"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M3 6h18" />
                    <path d="M8 6V4h8v2" />
                    <path d="M19 6l-1 14H6L5 6" />
                  </svg>
                  Xóa
                </button>
              </div>
            ) : null}
          </div>
        </div>

        {/* 4-column Icon Metadata Strip */}
        <div className="grid divide-y divide-slate-100 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="flex items-center gap-3.5 p-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5"
                stroke="currentColor"
                strokeWidth="1.9"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
            </span>
            <div>
              <p className="text-xs text-slate-500">Thời gian</p>
              <p className="mt-0.5 text-sm font-bold text-slate-900">
                {formatShortDate(trip.startDate)} →{" "}
                {formatShortDate(trip.endDate)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5"
                stroke="currentColor"
                strokeWidth="1.9"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            </span>
            <div>
              <p className="text-xs text-slate-500">Số ngày</p>
              <p className="mt-0.5 text-sm font-bold text-slate-900">
                {trip.dayCount} ngày
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5"
                stroke="currentColor"
                strokeWidth="1.9"
              >
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              </svg>
            </span>
            <div>
              <p className="text-xs text-slate-500">Thành viên</p>
              <p className="mt-0.5 text-sm font-bold text-slate-900">
                {trip.memberCount} người
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5"
                stroke="currentColor"
                strokeWidth="1.9"
              >
                <path d="M3 7h18v12H3z" />
                <path d="M16 13h2" />
              </svg>
            </span>
            <div>
              <p className="text-xs text-slate-500">Ngân sách</p>
              <p className="mt-0.5 text-sm font-bold text-teal-600">
                {formatBudget(trip.budgetAmount, trip.currency)}
              </p>
            </div>
          </div>
        </div>

        {trip.description ? (
          <div className="flex items-center gap-2.5 border-t border-slate-100 px-6 py-4 text-sm text-slate-600">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4 w-4 shrink-0 text-slate-400"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M4 6h16M4 12h16M4 18h10" />
            </svg>
            <span>{trip.description}</span>
          </div>
        ) : null}
      </div>

      {/* 4 Sub-module Navigation Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href={`/trips/${trip.id}/itinerary`}
          className="rounded-2xl border-2 border-teal-500 bg-white p-5 shadow-xs transition hover:shadow-sm"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5"
              stroke="currentColor"
              strokeWidth="1.9"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
          </span>
          <p className="mt-4 text-base font-bold text-slate-900">Lịch trình</p>
          <p className="mt-1 text-xs text-slate-500">
            Sắp xếp hoạt động theo {trip.dayCount} ngày
          </p>
        </Link>

        <Link
          href={`/trips/${trip.id}/places`}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 transition hover:border-rose-200 hover:shadow-sm"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5"
              stroke="currentColor"
              strokeWidth="1.9"
            >
              <path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10Z" />
              <circle cx="12" cy="11" r="2" />
            </svg>
          </span>
          <p className="mt-4 text-base font-bold text-slate-900">Địa điểm</p>
          <p className="mt-1 text-xs text-slate-500">
            Tìm kiếm &amp; lưu địa điểm bản đồ
          </p>
        </Link>

        <Link
          href={`/trips/${trip.id}/members`}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 transition hover:border-purple-200 hover:shadow-sm"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5"
              stroke="currentColor"
              strokeWidth="1.9"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <line x1="19" y1="8" x2="19" y2="14" />
              <line x1="22" y1="11" x2="16" y2="11" />
            </svg>
          </span>
          <p className="mt-4 text-base font-bold text-slate-900">Thành viên</p>
          <p className="mt-1 text-xs text-slate-500">
            {trip.memberCount} người tham gia &amp; phân quyền
          </p>
        </Link>

        <Link
          href={`/trips/${trip.id}/expenses`}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 transition hover:border-amber-200 hover:shadow-sm"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5"
              stroke="currentColor"
              strokeWidth="1.9"
            >
              <rect x="4" y="3" width="16" height="18" rx="2" />
              <path d="M8 8h8M8 12h8M8 16h5" />
            </svg>
          </span>
          <p className="mt-4 text-base font-bold text-slate-900">Chi phí</p>
          <p className="mt-1 text-xs text-slate-500">
            Ghi nhận &amp; chia đều minh bạch
          </p>
        </Link>
      </div>

      {/* Itinerary Preview Section (links cleanly to upcoming Itinerary module) */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Lịch trình chi tiết
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Các hoạt động dự kiến cho chuyến đi {trip.destination}.
            </p>
          </div>
          <Link
            href={`/trips/${trip.id}/itinerary`}
            className="inline-flex items-center justify-center rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-700"
          >
            Xem lịch trình →
          </Link>
        </div>

        <div className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-5 py-6 text-sm text-slate-500">
          Chuyến đi hiện đã sẵn sàng{" "}
          <strong className="text-slate-700">{trip.dayCount} ngày</strong> (
          {formatShortDate(trip.startDate)} → {formatShortDate(trip.endDate)}).
          Tính năng thêm/sắp xếp hoạt động trực tiếp sẽ hoàn thiện ở module{" "}
          <strong className="text-teal-700">Lịch trình (Itinerary)</strong> kế
          tiếp.
        </div>
      </section>

      {isEditOpen ? (
        <TripFormModal
          mode="edit"
          initialTrip={trip}
          isSubmitting={updateTrip.isPending}
          onClose={() => setIsEditOpen(false)}
          onUpdate={(payload) => updateTrip.mutateAsync(payload)}
        />
      ) : null}

      {isDeleteOpen ? (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="delete-trip-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3
              id="delete-trip-title"
              className="text-lg font-bold text-slate-900"
            >
              Xác nhận xóa chuyến đi
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Bạn có chắc muốn xóa chuyến đi <strong>{trip.title}</strong>? Toàn
              bộ lịch trình, địa điểm và chi phí bên trong sẽ bị xóa vĩnh viễn.
            </p>
            {deleteError ? (
              <p role="alert" className="mt-3 text-sm text-red-600">
                {deleteError}
              </p>
            ) : null}
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsDeleteOpen(false)}
                disabled={deleteTrip.isPending}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleteTrip.isPending}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {deleteTrip.isPending ? "Đang xóa..." : "Xóa chuyến đi"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
