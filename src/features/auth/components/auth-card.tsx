import Link from "next/link";
import type { ReactNode } from "react";

interface AuthCardProps {
  title: string;
  subtitle: string;
  activeTab?: "login" | "register";
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthCard({
  title,
  subtitle,
  activeTab,
  children,
  footer,
}: AuthCardProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f1f5f9] p-4 sm:p-6">
      <div className="grid w-full max-w-[1040px] overflow-hidden rounded-[28px] bg-white shadow-[0_24px_60px_-20px_rgba(15,23,42,0.18)] lg:grid-cols-[44%_56%]">
        {/* Left brand panel */}
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0f8c82] via-[#0d6f7a] to-[#084c75] p-10 text-white lg:flex">
          {/* Subtle decorative rings */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/2 h-[340px] w-[340px] -translate-x-1/2 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-10 left-1/2 h-[220px] w-[220px] -translate-x-1/2 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-teal-300/15 blur-3xl"
          />

          <div className="relative z-10 flex flex-col items-start">
            {/* Brand logo */}
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/25 bg-white/15 backdrop-blur-sm">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-5 w-5 text-white"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10Z" />
                  <circle cx="12" cy="11" r="2.2" />
                </svg>
              </span>
              <span className="text-2xl font-bold tracking-tight">
                Trip<span className="text-teal-200">Mate</span>
              </span>
            </Link>

            {/* Badge */}
            <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-teal-50 backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-300" />
              Nền tảng đồng hành du lịch #1
            </div>

            {/* Headline */}
            <h2 className="mt-6 text-[34px] font-bold leading-[1.18] tracking-tight">
              Khám phá thế giới
              <br />
              theo cách của bạn
            </h2>
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-teal-50/90">
              Lên kế hoạch hành trình thông minh, chia sẻ chi phí nhóm minh bạch
              và lưu giữ trọn vẹn từng khoảnh khắc đáng nhớ.
            </p>

            {/* Staggered frosted feature cards */}
            <div className="mt-8 w-full space-y-3.5">
              <div className="animate-float-slow group flex items-center gap-3.5 rounded-2xl border border-white/20 bg-white/12 p-4 backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-white/35 hover:bg-white/18">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 transition duration-300 group-hover:scale-105 group-hover:bg-white/25">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-5 w-5 text-white"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="4" y="4" width="16" height="16" rx="3" />
                    <path d="M8 9h8M8 13h8M8 17h5" />
                  </svg>
                </span>
                <div>
                  <p className="text-sm font-semibold">Lịch trình thông minh</p>
                  <p className="text-xs text-teal-50/80">
                    Tự động tối ưu cung đường &amp; thời gian
                  </p>
                </div>
              </div>

              <div className="animate-float-slow-delayed group ml-5 flex items-center gap-3.5 rounded-2xl border border-white/20 bg-white/12 p-4 backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-white/35 hover:bg-white/18">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 transition duration-300 group-hover:scale-105 group-hover:bg-white/25">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-5 w-5 text-white"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="6" width="18" height="12" rx="2.5" />
                    <circle cx="12" cy="12" r="2.5" />
                  </svg>
                </span>
                <div>
                  <p className="text-sm font-semibold">Chia sẻ chi phí nhóm</p>
                  <p className="text-xs text-teal-50/80">
                    Theo dõi &amp; chia tiền minh bạch từng người
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Stats row */}
          <div className="relative z-10 mt-10 grid grid-cols-3 gap-4 border-t border-white/15 pt-6">
            <div>
              <p className="text-2xl font-bold tracking-tight">100+</p>
              <p className="mt-0.5 text-[11px] leading-snug text-teal-50/80">
                Điểm đến nổi bật
              </p>
            </div>
            <div>
              <p className="text-2xl font-bold tracking-tight">50k+</p>
              <p className="mt-0.5 text-[11px] leading-snug text-teal-50/80">
                Hành trình đã tạo
              </p>
            </div>
            <div>
              <p className="text-2xl font-bold tracking-tight">4.9/5</p>
              <p className="mt-0.5 text-[11px] leading-snug text-teal-50/80">
                Đánh giá người dùng
              </p>
            </div>
          </div>
        </aside>

        {/* Right form panel */}
        <section className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-14">
          {/* Mobile brand mark */}
          <div className="mb-6 lg:hidden">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-teal-700"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#0d9488] to-[#0369a1] text-white">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-4 w-4"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10Z" />
                  <circle cx="12" cy="11" r="2" />
                </svg>
              </span>
              TripMate
            </Link>
          </div>

          <div className="mx-auto w-full max-w-[400px]">
            <h1 className="text-[28px] font-bold tracking-tight text-slate-900">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>

            {activeTab ? (
              <div className="mt-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
                <Link
                  href="/login"
                  className={
                    activeTab === "login"
                      ? "rounded-lg bg-white py-2 text-center text-sm font-semibold text-teal-700 shadow-sm"
                      : "rounded-lg py-2 text-center text-sm font-medium text-slate-600 transition hover:text-slate-900"
                  }
                >
                  Đăng nhập
                </Link>
                <Link
                  href="/register"
                  className={
                    activeTab === "register"
                      ? "rounded-lg bg-white py-2 text-center text-sm font-semibold text-teal-700 shadow-sm"
                      : "rounded-lg py-2 text-center text-sm font-medium text-slate-600 transition hover:text-slate-900"
                  }
                >
                  Đăng ký
                </Link>
              </div>
            ) : null}

            <div className="mt-6">{children}</div>

            {footer ? (
              <div className="mt-6 border-t border-slate-100 pt-4 text-center text-sm text-slate-500">
                {footer}
              </div>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
