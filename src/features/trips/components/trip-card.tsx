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
  OWNER: "bg-teal-600/90 text-white",
  EDITOR: "bg-sky-600/90 text-white",
  MEMBER: "bg-slate-800/75 text-white",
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
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md"
    >
      <div className="relative h-44 w-full overflow-hidden bg-gradient-to-br from-[#0f8c82] via-[#0d6f7a] to-[#084c75]">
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
          className={`absolute right-3 top-3 rounded-full px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-sm ${ROLE_STYLES[trip.myRole]}`}
        >
          {ROLE_LABELS[trip.myRole]}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 text-base font-bold text-slate-900 group-hover:text-teal-700">
          {trip.title}
        </h3>
        <p className="mt-1 line-clamp-1 text-sm text-slate-500">
          {trip.destination}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
          <span>
            {formatShortDate(trip.startDate)} → {formatShortDate(trip.endDate)}
          </span>
          <span>•</span>
          <span>{trip.dayCount} ngày</span>
          <span>•</span>
          <span>{trip.memberCount} thành viên</span>
        </div>

        <p className="mt-auto pt-3 text-xs font-medium text-teal-700">
          {formatBudget(trip.budgetAmount, trip.currency)}
        </p>
      </div>
    </Link>
  );
}
