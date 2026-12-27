import { Suspense } from "react";

interface TripItineraryPageProps {
  params: Promise<{ tripId: string }>;
}

async function TripItineraryContent({ params }: TripItineraryPageProps) {
  const { tripId } = await params;

  return (
    <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
      Day-by-day schedule and activities for trip {tripId}.
    </p>
  );
}

export default function TripItineraryPage({ params }: TripItineraryPageProps) {
  return (
    <section>
      <h1 className="text-2xl font-semibold tracking-tight">Itinerary</h1>
      <Suspense fallback={<p className="mt-2 text-sm text-zinc-500">Loading itinerary…</p>}>
        <TripItineraryContent params={params} />
      </Suspense>
    </section>
  );
}
