'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import GroupRow from '@/components/GroupRow';
import { Empty, Failed, Loading } from '@/components/States';
import TripSearch from '@/components/TripSearch';
import { useAuth } from '@/context/AuthContext';
import { useApi } from '@/lib/hooks';
import type { Group, Match } from '@/types';

function Board() {
  const params = useSearchParams();
  const query = params.toString();
  const searching = params.has('origin');
  const { user } = useAuth();
  const { data, error, reload } = useApi<{ groups?: Group[]; matches?: Match[] }>(searching ? `/match?${query}` : '/groups');
  const [chosenCity, setChosenCity] = useState<string | null>(null);

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') void reload();
    };
    const timer = setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [reload]);

  const rows: { group: Group; reasons?: string[] }[] = data?.matches ?? data?.groups?.map((group) => ({ group })) ?? [];
  const cities = [...new Set(rows.flatMap((r) => r.group.city ?? []))].sort();
  const home = cities.find((c) => c.toLowerCase() === user?.city?.toLowerCase());
  const city = searching ? '' : chosenCity ?? home ?? '';
  const visible = rows.filter((r) => !city || r.group.city === city);

  return (
    <div className="page">
      <h1 className="mb-6">Find a cab</h1>
      <section aria-label="Search" className="panel mb-10 p-4 sm:p-6">
        <TripSearch key={query} initial={new URLSearchParams(query)} />
      </section>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2>{searching ? 'Cabs on your route' : 'All open cabs'}</h2>
        {searching && <Link href="/board" className="link">Show all open cabs</Link>}
        {!searching && cities.length > 1 && (
          <label className="flex items-center gap-2 font-semibold">
            City
            <select className="input !w-auto" value={city} onChange={(e) => setChosenCity(e.target.value)}>
              <option value="">All cities</option>
              {cities.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
        )}
      </div>

      {error ? (
        <Failed message={error} onRetry={reload} />
      ) : !data ? (
        <Loading label="Looking for cabs" />
      ) : visible.length ? (
        <ul className="panel overflow-hidden">
          {visible.map(({ group, reasons }) => <GroupRow key={group.id} group={group} reasons={reasons} />)}
        </ul>
      ) : (
        <Empty title={searching ? 'Nobody is making this trip yet' : 'No open cabs right now'}>
          <p className="mb-5 max-w-prose text-soft">
            {searching
              ? 'We looked within 3 hours of your time. Start a group and people on the same route will find you.'
              : 'Start the first one and people on the same route will find you.'}
          </p>
          <Link href={searching ? `/groups/create?${query}` : '/groups/create'} className="btn btn-main">Start a group</Link>
        </Empty>
      )}
    </div>
  );
}

export default function BoardPage() {
  return <Suspense><Board /></Suspense>;
}
