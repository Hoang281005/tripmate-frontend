"use client";

import Link from "next/link";
import { useState } from "react";
import type { Trip } from "../types/trip.types";

const ROLE_LABELS: Record<Trip["myRole"], string> = {
  OWNER: "Owner",
  EDITOR: "Editor",
  MEMBER: "Member",
};

const ROLE_STYLES: Record<Trip["myRole"], string> = {
  OWNER: "bg-teal-600/95 text-white",
  EDITOR: "bg-sky-600/95 text-white",
  MEMBER: "bg-blue-600/95 text-white",
};

export function formatShortDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-");
  if (!year || !month || !day) return dateStr;
  return `${day}/${month}/${year}`;
}

export function formatBudget(amount: string | null, currency: string): string {
  if (!amount) return "Chưa đặt ngân sách";
  const num = Number(amount);
  if (!Number.isFinite(num)) return `${amount} ${currency}`;
  return `${num.toLocaleString("vi-VN")} ${currency}`;
}

interface TripCardProps {
  trip: Trip;
}

export function TripCard({ trip }: TripCardProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage =
    Boolean(trip.coverImageUrl) && failedUrl !== trip.coverImageUrl;

  return (
    <Link
      href={`/trips/${trip.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_12px_-4px_rgba(15,23,42,0.06)] transition duration-200 hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-[0_12px_28px_-12px_rgba(15,23,42,0.14)]"
    >
      <div className="relative h-48 w-full overflow-hidden bg-gradient-to-br from-[#0f8c82] via-[#0d6f7a] to-[#084c75]">
        {showImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={trip.coverImageUrl ?? undefined}
            alt={trip.title}
            onError={() => setFailedUrl(trip.coverImageUrl)}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-white/80">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-10 w-10"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10Z" />
              <circle cx="12" cy="11" r="2.2" />
            </svg>
          </div>
        )}
        <span
          className={`absolute right-3 top-3 rounded-full px-3 py-1 text-[11px] font-semibold shadow-xs ${ROLE_STYLES[trip.myRole]}`}
        >
          {ROLE_LABELS[trip.myRole]}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-1 text-[17px] font-bold tracking-tight text-slate-900 group-hover:text-teal-700">
          {trip.title}
        </h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-500">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-4 w-4 shrink-0 text-teal-600"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10Z" />
            <circle cx="12" cy="11" r="2" />
          </svg>
          <span className="line-clamp-1">{trip.destination}</span>
        </p>

        <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3.5 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-3.5 w-3.5 text-slate-400"
                stroke="currentColor"
                strokeWidth="1.9"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
              {formatShortDate(trip.startDate)} → {formatShortDate(trip.endDate)}
            </span>
            <span>•</span>
            <span>{trip.dayCount} ngày</span>
          </div>
          <div className="inline-flex items-center gap-1.5">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-3.5 w-3.5 text-slate-400"
              stroke="currentColor"
              strokeWidth="1.9"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            <span>{trip.memberCount} thành viên</span>
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between pt-4">
          <p className="text-sm font-bold text-teal-600">
            {formatBudget(trip.budgetAmount, trip.currency)}
          </p>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition group-hover:bg-teal-50 group-hover:text-teal-700">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4 w-4"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </span>
        </div>
      </div>
    </Link>
  );
}
