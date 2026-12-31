"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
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

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-56 animate-pulse rounded-2xl bg-slate-200" />
        <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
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
        className="inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-teal-700"
      >
        ← Danh sách chuyến đi
      </Link>

      {/* Hero Cover */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="relative h-56 w-full bg-gradient-to-br from-[#0f8c82] via-[#0d6f7a] to-[#084c75] sm:h-64">
          {showImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={trip.coverImageUrl ?? undefined}
              alt={trip.title}
              onError={() => setFailedUrl(trip.coverImageUrl)}
              className="h-full w-full object-cover"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 via-slate-900/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 p-6 text-white sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-semibold backdrop-blur-sm">
                Vai trò: {trip.myRole}
              </span>
              <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                {trip.title}
              </h1>
              <p className="mt-1 text-sm text-slate-100">{trip.destination}</p>
            </div>
            {isOwner ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(true)}
                  className="rounded-xl bg-white/95 px-3.5 py-2 text-sm font-semibold text-slate-900 transition hover:bg-white"
                >
                  Chỉnh sửa
                </button>
                <button
                  type="button"
                  onClick={() => setIsDeleteOpen(true)}
                  className="rounded-xl bg-red-600/90 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
                >
                  Xóa
                </button>
              </div>
            ) : null}
          </div>
        </div>

        {/* Summary Metadata */}
        <div className="grid gap-4 p-6 sm:grid-cols-4">
          <div>
            <p className="text-xs text-slate-500">Thời gian</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {formatShortDate(trip.startDate)} → {formatShortDate(trip.endDate)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Số ngày</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {trip.dayCount} ngày
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Thành viên</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {trip.memberCount} người
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Ngân sách</p>
            <p className="mt-1 text-sm font-semibold text-teal-700">
              {formatBudget(trip.budgetAmount, trip.currency)}
            </p>
          </div>
        </div>

        {trip.description ? (
          <div className="border-t border-slate-100 px-6 py-4 text-sm leading-relaxed text-slate-600">
            {trip.description}
          </div>
        ) : null}
      </div>

      {/* Quick Navigation to Trip Sub-modules */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href={`/trips/${trip.id}/itinerary`}
          className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-teal-300 hover:shadow-sm"
        >
          <p className="text-sm font-semibold text-slate-900">Lịch trình</p>
          <p className="mt-1 text-xs text-slate-500">
            Sắp xếp hoạt động theo {trip.dayCount} ngày
          </p>
        </Link>
        <Link
          href={`/trips/${trip.id}/places`}
          className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-teal-300 hover:shadow-sm"
        >
          <p className="text-sm font-semibold text-slate-900">Địa điểm</p>
          <p className="mt-1 text-xs text-slate-500">
            Tìm kiếm &amp; lưu địa điểm bản đồ
          </p>
        </Link>
        <Link
          href={`/trips/${trip.id}/members`}
          className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-teal-300 hover:shadow-sm"
        >
          <p className="text-sm font-semibold text-slate-900">Thành viên</p>
          <p className="mt-1 text-xs text-slate-500">
            {trip.memberCount} người tham gia &amp; phân quyền
          </p>
        </Link>
        <Link
          href={`/trips/${trip.id}/expenses`}
          className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-teal-300 hover:shadow-sm"
        >
          <p className="text-sm font-semibold text-slate-900">Chi phí</p>
          <p className="mt-1 text-xs text-slate-500">
            Ghi nhận &amp; chia đều minh bạch
          </p>
        </Link>
      </div>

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
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900">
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
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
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
