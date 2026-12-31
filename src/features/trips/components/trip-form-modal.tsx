"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { ApiClientError } from "@/shared/lib/api-client";
import { tripFormSchema, type TripFormInput } from "../schemas/trip.schemas";
import type {
  CreateTripPayload,
  ShrinkDatesConflictPayload,
  Trip,
  UpdateTripPayload,
} from "../types/trip.types";
import { ShrinkDatesWarningModal } from "./shrink-dates-warning-modal";

interface TripFormModalProps {
  mode: "create" | "edit";
  initialTrip?: Trip;
  isSubmitting: boolean;
  onClose: () => void;
  onCreate?: (payload: CreateTripPayload) => Promise<unknown>;
  onUpdate?: (payload: UpdateTripPayload) => Promise<unknown>;
}

const VND_PRESETS = [
  { label: "2tr", value: "2000000" },
  { label: "5tr", value: "5000000" },
  { label: "10tr", value: "10000000" },
  { label: "20tr", value: "20000000" },
  { label: "50tr", value: "50000000" },
];

function formatInitialBudget(raw: string | null | undefined, currency: string): string {
  if (!raw) return "";
  const num = Number(raw);
  if (!Number.isFinite(num)) return "";
  if (currency.toUpperCase() === "VND") {
    return String(Math.round(num));
  }
  return Number.isInteger(num) ? String(num) : num.toFixed(2).replace(/0$/, "");
}

function sanitizeBudgetInput(raw: string, currency: string): string {
  if (currency.toUpperCase() === "VND") {
    return raw.replace(/\D/g, "");
  }
  const normalized = raw.replace(",", ".").replace(/[^\d.]/g, "");
  const [intPart = "", ...rest] = normalized.split(".");
  if (rest.length === 0) return intPart;
  return `${intPart}.${rest.join("").slice(0, 2)}`;
}

function formatBudgetDisplay(raw: string, currency: string): string {
  if (!raw) return "";
  if (currency.toUpperCase() !== "VND") return raw;
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function formatVietnameseAmountHint(raw: string, currency: string): string {
  if (!raw) return "";
  const num = Number(raw);
  if (!Number.isFinite(num) || num <= 0) return "";
  if (currency.toUpperCase() !== "VND") {
    return `${num.toLocaleString("vi-VN")} ${currency.toUpperCase()}`;
  }
  if (num >= 1_000_000_000) {
    return `≈ ${(num / 1_000_000_000).toLocaleString("vi-VN", { maximumFractionDigits: 2 })} tỷ VND`;
  }
  if (num >= 1_000_000) {
    return `≈ ${(num / 1_000_000).toLocaleString("vi-VN", { maximumFractionDigits: 2 })} triệu VND`;
  }
  if (num >= 1_000) {
    return `≈ ${(num / 1_000).toLocaleString("vi-VN", { maximumFractionDigits: 2 })} nghìn VND`;
  }
  return `${num.toLocaleString("vi-VN")} VND`;
}

function isShrinkDatesConflict(
  err: unknown,
): ShrinkDatesConflictPayload | null {
  if (!(err instanceof ApiClientError) || err.statusCode !== 409) return null;
  const p = err.payload;
  if (
    p.requiresConfirmation === true &&
    Array.isArray(p.affectedDays) &&
    typeof p.totalAffectedActivities === "number"
  ) {
    return {
      requiresConfirmation: true,
      affectedDays: p.affectedDays as ShrinkDatesConflictPayload["affectedDays"],
      totalAffectedActivities: p.totalAffectedActivities,
      message: err.message,
    };
  }
  return null;
}

export function TripFormModal({
  mode,
  initialTrip,
  isSubmitting,
  onClose,
  onCreate,
  onUpdate,
}: TripFormModalProps) {
  const [apiError, setApiError] = useState<string | null>(null);
  const [previewFailed, setPreviewFailed] = useState(false);
  const [pendingUpdate, setPendingUpdate] = useState<UpdateTripPayload | null>(
    null,
  );
  const [shrinkWarning, setShrinkWarning] =
    useState<ShrinkDatesConflictPayload | null>(null);

  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<TripFormInput>({
    resolver: zodResolver(tripFormSchema),
    defaultValues: {
      title: initialTrip?.title ?? "",
      destination: initialTrip?.destination ?? "",
      description: initialTrip?.description ?? "",
      coverImageUrl: initialTrip?.coverImageUrl ?? "",
      startDate: initialTrip?.startDate ?? "",
      endDate: initialTrip?.endDate ?? "",
      budgetAmount: formatInitialBudget(
        initialTrip?.budgetAmount,
        initialTrip?.currency ?? "VND",
      ),
      currency: initialTrip?.currency ?? "VND",
    },
  });

  const watchedCover = useWatch({ control, name: "coverImageUrl" }) ?? "";
  const watchedBudget = useWatch({ control, name: "budgetAmount" }) ?? "";
  const watchedCurrency = useWatch({ control, name: "currency" }) ?? "VND";
  const budgetHint = formatVietnameseAmountHint(watchedBudget, watchedCurrency);
  const canPreviewCover =
    (watchedCover.startsWith("http://") ||
      watchedCover.startsWith("https://")) &&
    !previewFailed;

  useEffect(() => {
    if (shrinkWarning) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSubmitting, onClose, shrinkWarning]);

  const onSubmit = handleSubmit(async (values) => {
    setApiError(null);
    const common = {
      title: values.title,
      destination: values.destination,
      description: values.description || (mode === "edit" ? null : undefined),
      coverImageUrl: values.coverImageUrl || (mode === "edit" ? null : undefined),
      startDate: values.startDate,
      endDate: values.endDate,
      budgetAmount:
        values.budgetAmount === ""
          ? mode === "edit"
            ? null
            : undefined
          : Number(values.budgetAmount),
      currency: values.currency.toUpperCase(),
    };

    try {
      if (mode === "create" && onCreate) {
        await onCreate(common as CreateTripPayload);
        onClose();
      } else if (mode === "edit" && onUpdate) {
        await onUpdate(common as UpdateTripPayload);
        onClose();
      }
    } catch (err) {
      const conflict = isShrinkDatesConflict(err);
      if (conflict) {
        setPendingUpdate(common as UpdateTripPayload);
        setShrinkWarning(conflict);
        return;
      }
      setApiError(
        err instanceof ApiClientError
          ? err.message
          : "Không thể lưu chuyến đi. Vui lòng thử lại.",
      );
    }
  });

  const handleConfirmShrink = async () => {
    if (!pendingUpdate || !onUpdate) return;
    setApiError(null);
    try {
      await onUpdate({ ...pendingUpdate, confirmShrinkDates: true });
      setShrinkWarning(null);
      setPendingUpdate(null);
      onClose();
    } catch (err) {
      setShrinkWarning(null);
      setApiError(
        err instanceof ApiClientError
          ? err.message
          : "Không thể cập nhật ngày chuyến đi.",
      );
    }
  };

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="trip-form-modal-title"
        aria-hidden={Boolean(shrinkWarning)}
        className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
      >
        <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
          <div className="flex items-center justify-between">
            <h2
              id="trip-form-modal-title"
              className="text-xl font-bold text-slate-900"
            >
              {mode === "create" ? "Tạo chuyến đi mới" : "Chỉnh sửa chuyến đi"}
            </h2>
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              aria-label="Đóng"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              ✕
            </button>
          </div>

          <form onSubmit={onSubmit} className="mt-5 space-y-4" noValidate>
            {apiError ? (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
              >
                {apiError}
              </div>
            ) : null}

            {/* Live Cover Preview */}
            <div className="relative h-32 w-full overflow-hidden rounded-xl bg-gradient-to-br from-[#0f8c82] via-[#0d6f7a] to-[#084c75]">
              {canPreviewCover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={watchedCover}
                  alt="Xem trước ảnh bìa"
                  onError={() => setPreviewFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs text-white/80">
                  Nhập URL ảnh bìa bên dưới để xem trước
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="coverImageUrl"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                URL ảnh bìa (tùy chọn)
              </label>
              <input
                id="coverImageUrl"
                type="url"
                placeholder="https://images.unsplash.com/..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/15"
                {...register("coverImageUrl", {
                  onChange: () => setPreviewFailed(false),
                })}
              />
              {errors.coverImageUrl ? (
                <p className="mt-1 text-xs text-red-600">
                  {errors.coverImageUrl.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="title"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Tên chuyến đi
              </label>
              <input
                id="title"
                type="text"
                placeholder="Đà Lạt 4 ngày 3 đêm"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/15"
                {...register("title")}
              />
              {errors.title ? (
                <p className="mt-1 text-xs text-red-600">
                  {errors.title.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="destination"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Điểm đến
              </label>
              <input
                id="destination"
                type="text"
                placeholder="Đà Lạt, Lâm Đồng"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/15"
                {...register("destination")}
              />
              {errors.destination ? (
                <p className="mt-1 text-xs text-red-600">
                  {errors.destination.message}
                </p>
              ) : null}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="startDate"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Ngày đi
                </label>
                <input
                  id="startDate"
                  type="date"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/15"
                  {...register("startDate")}
                />
                {errors.startDate ? (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.startDate.message}
                  </p>
                ) : null}
              </div>
              <div>
                <label
                  htmlFor="endDate"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Ngày về
                </label>
                <input
                  id="endDate"
                  type="date"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/15"
                  {...register("endDate")}
                />
                {errors.endDate ? (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.endDate.message}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label
                  htmlFor="budgetAmount"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Ngân sách (tùy chọn)
                </label>
                <div className="relative">
                  <input
                    id="budgetAmount"
                    type="text"
                    inputMode={
                      watchedCurrency.toUpperCase() === "VND"
                        ? "numeric"
                        : "decimal"
                    }
                    autoComplete="off"
                    placeholder={
                      watchedCurrency.toUpperCase() === "VND"
                        ? "10.000.000"
                        : "150.50"
                    }
                    value={formatBudgetDisplay(watchedBudget, watchedCurrency)}
                    onChange={(e) => {
                      const nextValue = sanitizeBudgetInput(
                        e.target.value,
                        watchedCurrency,
                      );
                      setValue("budgetAmount", nextValue, {
                        shouldValidate: true,
                        shouldDirty: true,
                      });
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 pr-14 text-sm font-medium tabular-nums text-slate-900 outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/15"
                  />
                  {watchedBudget ? (
                    <button
                      type="button"
                      onClick={() =>
                        setValue("budgetAmount", "", {
                          shouldValidate: true,
                          shouldDirty: true,
                        })
                      }
                      aria-label="Xóa ngân sách"
                      className="absolute inset-y-0 right-2.5 flex items-center text-xs text-slate-400 hover:text-slate-700"
                    >
                      Xóa
                    </button>
                  ) : null}
                </div>
                {budgetHint ? (
                  <p className="mt-1 text-xs font-medium text-teal-700">
                    {budgetHint}
                  </p>
                ) : null}
                {watchedCurrency.toUpperCase() === "VND" ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {VND_PRESETS.map((preset) => (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() =>
                          setValue("budgetAmount", preset.value, {
                            shouldValidate: true,
                            shouldDirty: true,
                          })
                        }
                        className={
                          watchedBudget === preset.value
                            ? "rounded-lg border border-teal-500 bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700"
                            : "rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:border-teal-300 hover:text-teal-700"
                        }
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                ) : null}
                {errors.budgetAmount ? (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.budgetAmount.message}
                  </p>
                ) : null}
              </div>
              <div>
                <label
                  htmlFor="currency"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Tiền tệ
                </label>
                <input
                  id="currency"
                  type="text"
                  maxLength={3}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm uppercase text-slate-900 outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/15"
                  {...register("currency")}
                />
                {errors.currency ? (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.currency.message}
                  </p>
                ) : null}
              </div>
            </div>

            <div>
              <label
                htmlFor="description"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Mô tả (tùy chọn)
              </label>
              <textarea
                id="description"
                rows={2}
                placeholder="Ghi chú chung cho chuyến đi..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/15"
                {...register("description")}
              />
              {errors.description ? (
                <p className="mt-1 text-xs text-red-600">
                  {errors.description.message}
                </p>
              ) : null}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-xl bg-gradient-to-r from-[#0d9488] to-[#0369a1] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
              >
                {isSubmitting
                  ? "Đang lưu..."
                  : mode === "create"
                    ? "Tạo chuyến đi"
                    : "Lưu thay đổi"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {shrinkWarning ? (
        <ShrinkDatesWarningModal
          warning={shrinkWarning}
          isSubmitting={isSubmitting}
          onCancel={() => {
            setShrinkWarning(null);
            setPendingUpdate(null);
          }}
          onConfirm={handleConfirmShrink}
        />
      ) : null}
    </>
  );
}
