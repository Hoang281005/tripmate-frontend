import { Suspense } from "react";

interface TripExpensesPageProps {
  params: Promise<{ tripId: string }>;
}

async function TripExpensesContent({ params }: TripExpensesPageProps) {
  const { tripId } = await params;

  return (
    <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
      Shared costs, splits, and settlements for trip {tripId}.
    </p>
  );
}

export default function TripExpensesPage({ params }: TripExpensesPageProps) {
  return (
    <section>
      <h1 className="text-2xl font-semibold tracking-tight">Expenses</h1>
      <Suspense fallback={<p className="mt-2 text-sm text-zinc-500">Loading expenses…</p>}>
        <TripExpensesContent params={params} />
      </Suspense>
    </section>
  );
}
