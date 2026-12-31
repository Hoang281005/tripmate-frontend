import { Suspense } from "react";
import { TripDetailView } from "@/features/trips/components/trip-detail-view";

interface TripDetailPageProps {
  params: Promise<{ tripId: string }>;
}

async function TripDetailContent({ params }: TripDetailPageProps) {
  const { tripId } = await params;
  return <TripDetailView tripId={tripId} />;
}

export default function TripDetailPage({ params }: TripDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
      }
    >
      <TripDetailContent params={params} />
    </Suspense>
  );
}
