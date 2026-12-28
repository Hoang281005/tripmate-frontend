# TripMate Frontend

Web application for **TripMate** — Collaborative Travel Planning and Management Platform, built with **Next.js (App Router)**, TypeScript, and Tailwind CSS using a **Feature-sliced** architecture.

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS 4
- **Data Fetching & State:** TanStack Query 5, Zustand 5
- **Forms & Validation:** React Hook Form 7, Zod 4
- **E2E Testing:** Playwright

## Project Structure

```text
src/
├── app/                              # Thin App Router layouts & route shells
│   ├── layout.tsx
│   ├── providers.tsx                 # QueryClientProvider (TanStack Query)
│   ├── page.tsx                      # Landing page
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   └── (dashboard)/
│       ├── layout.tsx
│       ├── settings/page.tsx
│       └── trips/
│           ├── page.tsx
│           └── [tripId]/
│               ├── page.tsx
│               ├── itinerary/page.tsx
│               ├── places/page.tsx
│               ├── members/page.tsx
│               └── expenses/page.tsx
├── features/                         # Phase 1 MVP domains (mirrors backend modules)
│   ├── auth/
│   ├── trips/
│   ├── members/
│   ├── itinerary/
│   ├── places/
│   └── expenses/
│       # each contains: api/, components/, hooks/, schemas/, types/
└── shared/
    ├── components/
    ├── hooks/
    ├── lib/
    │   ├── api-client.ts             # fetch wrapper (credentials: 'include', ApiClientError)
    │   └── utils.ts                  # cn() class helper
    ├── stores/
    └── types/
        └── api.ts                    # ApiResponse<T> & ApiError envelopes
tests/
└── e2e/                              # Playwright E2E specs
```

## Prerequisites

- **Node.js** 20+ (tested on Node 24)
- Running **TripMate Backend** (`tripmate-backend` on http://localhost:4000)

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   ```powershell
   Copy-Item .env.example .env.local
   ```
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```
   Open http://localhost:3000 in your browser.

## Connecting to the Backend

- All API calls go through `src/shared/lib/api-client.ts`, which uses `NEXT_PUBLIC_API_URL` (default `http://localhost:4000/api/v1`) and sends `credentials: 'include'` for `httpOnly` refresh-token cookies.
- Expected response envelopes match the backend:
  - Success: `ApiResponse<T>` (`{ data: T, meta?: Record<string, unknown> }`)
  - Error: `ApiError` (`{ statusCode, message, error, timestamp, path }`)

## Scripts

```bash
npm run dev      # Start Next.js dev server on http://localhost:3000
npm run lint     # Run ESLint
npm run build    # Create production build
npm run start    # Serve production build
```

For Playwright E2E tests (once specs are added under `tests/e2e/`):
```bash
npx playwright test
```
