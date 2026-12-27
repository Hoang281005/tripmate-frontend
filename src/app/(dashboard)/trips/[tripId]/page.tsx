import { Suspense } from "react";

interface TripOverviewPageProps {
  params: Promise<{ tripId: string }>;
}

async function TripOverviewContent({ params }: TripOverviewPageProps) {
  const { tripId } = await params;

  return (
    <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
      Summary, dates, destination, and budget for trip {tripId}.
    </p>
  );
}

export default function TripOverviewPage({ params }: TripOverviewPageProps) {
  return (
    <section>
      <h1 className="text-2xl font-semibold tracking-tight">Trip Overview</h1>
      <Suspense fallback={<p className="mt-2 text-sm text-zinc-500">Loading trip…</p>}>
        <TripOverviewContent params={params} />
      </Suspense>
    </section>
  );
}
