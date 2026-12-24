'use client';

import Link from 'next/link';
import GroupRow from '@/components/GroupRow';
import { Empty, Failed, Loading } from '@/components/States';
import { useApi, useRequiredUser } from '@/lib/hooks';
import type { Group } from '@/types';

export default function TripsPage() {
  const user = useRequiredUser();
  const { data, error, reload } = useApi<{ groups: Group[] }>(user ? '/groups/mine' : null);
  const isPast = (g: Group) => g.status === 'DEPARTED' || g.status === 'CANCELLED';
  const upcoming = data?.groups.filter((g) => !isPast(g)).reverse() ?? [];
  const past = data?.groups.filter(isPast) ?? [];

  return (
    <div className="page">
      <h1 className="mb-8">My trips</h1>
      {error ? (
        <Failed message={error} onRetry={reload} />
      ) : !data ? (
        <Loading label="Loading your trips" />
      ) : (
        <div className="grid gap-10">
          {upcoming.length ? (
            <section>
              <h2 className="mb-4">Coming up</h2>
              <ul className="panel overflow-hidden">{upcoming.map((g) => <GroupRow key={g.id} group={g} />)}</ul>
            </section>
          ) : (
            <Empty title="No trips coming up">
              <p className="mb-5 text-soft">Cabs you join or start will be listed here.</p>
              <Link href="/board" className="btn btn-main">Find a cab</Link>
            </Empty>
          )}
          {past.length > 0 && (
            <section>
              <h2 className="mb-4">Past and cancelled</h2>
              <ul className="panel overflow-hidden">{past.map((g) => <GroupRow key={g.id} group={g} />)}</ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
