'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { Empty, Failed, Loading } from '@/components/States';
import { api } from '@/lib/api';
import { formatDay, formatTime } from '@/lib/format';
import { useApi, useRequiredUser } from '@/lib/hooks';
import type { Alert } from '@/types';

export default function AlertsPage() {
  const user = useRequiredUser();
  const { data, error, reload } = useApi<{ notifications: Alert[]; unread: number }>(user ? '/notifications' : null);

  useEffect(() => {
    if (data?.unread) api.post('/notifications/read').catch(() => undefined);
  }, [data]);

  return (
    <div className="page-narrow">
      <h1 className="mb-8">Alerts</h1>
      {error ? (
        <Failed message={error} onRetry={reload} />
      ) : !data ? (
        <Loading label="Loading your alerts" />
      ) : data.notifications.length ? (
        <ul className="panel divide-y divide-line overflow-hidden">
          {data.notifications.map((n) => {
            const body = (
              <>
                <span className="block font-semibold">{n.title}{!n.read && <span className="ml-2 rounded bg-taxi px-1.5 text-base text-black">New</span>}</span>
                <span className="block break-words">{n.message}</span>
                <span className="block text-base text-soft">{formatDay(n.createdAt)} at {formatTime(n.createdAt)}</span>
              </>
            );
            return (
              <li key={n.id}>
                {n.groupId ? <Link href={`/groups/${n.groupId}`} className="block px-4 py-3 hover:bg-ground">{body}</Link> : <div className="px-4 py-3">{body}</div>}
              </li>
            );
          })}
        </ul>
      ) : (
        <Empty title="No alerts yet">
          <p className="text-soft">When someone joins or leaves your cab, you&apos;ll see it here.</p>
        </Empty>
      )}
    </div>
  );
}
