import { Suspense } from "react";

interface TripPlacesPageProps {
  params: Promise<{ tripId: string }>;
}

async function TripPlacesContent({ params }: TripPlacesPageProps) {
  const { tripId } = await params;

  return (
    <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
      Saved places and points of interest for trip {tripId}.
    </p>
  );
}

export default function TripPlacesPage({ params }: TripPlacesPageProps) {
  return (
    <section>
      <h1 className="text-2xl font-semibold tracking-tight">Places</h1>
      <Suspense fallback={<p className="mt-2 text-sm text-zinc-500">Loading places…</p>}>
        <TripPlacesContent params={params} />
      </Suspense>
    </section>
  );
}
