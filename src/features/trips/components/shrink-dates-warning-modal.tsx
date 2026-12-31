"use client";

import { useEffect } from "react";
import type { ShrinkDatesConflictPayload } from "../types/trip.types";
import { formatShortDate } from "./trip-card";

interface ShrinkDatesWarningModalProps {
  warning: ShrinkDatesConflictPayload;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ShrinkDatesWarningModal({
  warning,
  isSubmitting,
  onCancel,
  onConfirm,
}: ShrinkDatesWarningModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) {
        onCancel();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSubmitting, onCancel]);

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="shrink-warning-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-2xl border border-amber-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
              <path d="M12 9v4M12 17h.01" />
            </svg>
          </span>
          <div>
            <h3
              id="shrink-warning-title"
              className="text-lg font-bold text-slate-900"
            >
              Cảnh báo mất lịch trình
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Việc đổi ngày sẽ xóa{" "}
              <strong className="text-amber-700">
                {warning.affectedDays.length} ngày
              </strong>{" "}
              đang có tổng cộng{" "}
              <strong className="text-amber-700">
                {warning.totalAffectedActivities} hoạt động
              </strong>
              . Hành động này không thể hoàn tác.
            </p>
          </div>
        </div>

        <ul className="mt-4 max-h-48 space-y-2 overflow-y-auto rounded-xl border border-amber-100 bg-amber-50/70 p-3 text-sm">
          {warning.affectedDays.map((day) => (
            <li
              key={day.dayId}
              className="flex items-center justify-between gap-2 text-slate-800"
            >
              <span>
                <strong>Ngày {day.dayNumber}</strong> ({formatShortDate(day.date)}
                )
              </span>
              <span className="rounded-full bg-amber-200/80 px-2 py-0.5 text-xs font-semibold text-amber-900">
                {day.activityCount} hoạt động
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
          >
            Hủy, giữ ngày cũ
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
            className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:opacity-60"
          >
            {isSubmitting ? "Đang cập nhật..." : "Vẫn đổi & xóa lịch trình thừa"}
          </button>
        </div>
      </div>
    </div>
  );
}
