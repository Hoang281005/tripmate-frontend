import { Suspense } from "react";

interface TripMembersPageProps {
  params: Promise<{ tripId: string }>;
}

async function TripMembersContent({ params }: TripMembersPageProps) {
  const { tripId } = await params;

  return (
    <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
      Collaborators, invitations, and roles for trip {tripId}.
    </p>
  );
}

export default function TripMembersPage({ params }: TripMembersPageProps) {
  return (
    <section>
      <h1 className="text-2xl font-semibold tracking-tight">Members</h1>
      <Suspense fallback={<p className="mt-2 text-sm text-zinc-500">Loading members…</p>}>
        <TripMembersContent params={params} />
      </Suspense>
    </section>
  );
}
