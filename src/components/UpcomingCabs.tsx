'use client';

import Link from 'next/link';
import { useApi } from '@/lib/hooks';
import type { Group } from '@/types';
import GroupRow from './GroupRow';

export default function UpcomingCabs() {
  const { data } = useApi<{ groups: Group[] }>('/groups');
  if (!data?.groups.length) return null;
  return (
    <section>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2>Leaving soon</h2>
        <Link href="/board" className="link">See all cabs</Link>
      </div>
      <ul className="panel overflow-hidden">
        {data.groups.slice(0, 4).map((g) => <GroupRow key={g.id} group={g} />)}
      </ul>
    </section>
  );
}
