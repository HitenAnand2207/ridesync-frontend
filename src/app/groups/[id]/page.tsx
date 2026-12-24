'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import CabSeats from '@/components/CabSeats';
import { Failed, Loading } from '@/components/States';
import { useAuth } from '@/context/AuthContext';
import { messageOf, api } from '@/lib/api';
import { formatDay, formatTime, rupees, seatsLeft, splitPlace } from '@/lib/format';
import { useApi } from '@/lib/hooks';
import { payForGroup } from '@/lib/pay';
import type { Group } from '@/types';

type Action = 'join' | 'leave' | 'cancel';
const DONE: Record<Action, string> = { join: "You're in", leave: 'You left the cab', cancel: 'Cab cancelled' };

const CLOSED: Partial<Record<Group['status'], string>> = {
  CANCELLED: 'The organiser cancelled this cab.',
  DEPARTED: 'This cab has left.',
  FULL: 'This cab is full.',
};

export default function GroupPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { data, error, reload, setData } = useApi<{ group: Group }>(`/groups/${id}`);
  const { data: config } = useApi<{ platformFee: number }>('/config');
  const [busy, setBusy] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  if (error) return <div className="page-narrow"><Failed message={error} onRetry={reload} /></div>;
  if (!data) return <div className="page-narrow"><Loading label="Loading this cab" /></div>;

  const { group } = data;
  const from = splitPlace(group.origin);
  const to = splitPlace(group.destination);
  const active = ['DRAFT', 'OPEN', 'FULL'].includes(group.status);
  const signInUrl = `/login?next=${encodeURIComponent(`/groups/${id}`)}`;

  const run = async (action: Action) => {
    dialog.current?.close();
    setBusy(true);
    try {
      setData(await api.post<{ group: Group }>(`/groups/${id}/${action}`));
      toast.success(DONE[action]);
    } catch (err) {
      toast.error(messageOf(err));
      void reload();
    } finally {
      setBusy(false);
    }
  };

  const pay = async () => {
    if (!user) return;
    setBusy(true);
    try {
      if (await payForGroup(id, user)) toast.success('Your group is live');
      await reload();
    } catch (err) {
      toast.error(messageOf(err));
    } finally {
      setBusy(false);
    }
  };

  const share = async () => {
    const text = `${from.name} to ${to.name}, ${formatDay(group.departureTime)} at ${formatTime(group.departureTime)}. ${rupees(group.share)} each.`;
    try {
      if (navigator.share) await navigator.share({ title: 'Share a cab', text, url: location.href });
      else {
        await navigator.clipboard.writeText(`${text} ${location.href}`);
        toast.success('Link copied');
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') toast.error("Couldn't share. Copy the address from your browser instead.");
    }
  };

  return (
    <div className="page grid gap-8 md:grid-cols-[1.4fr_1fr] md:items-start">
      <div>
        <p className="mb-2 text-lg font-semibold">{formatDay(group.departureTime)} at {formatTime(group.departureTime)}</p>
        <h1 className="mb-3">{from.name} to {to.name}</h1>
        <p className="mb-6 text-soft">
          {from.area && <span className="block">Pickup: {from.name}, {from.area}</span>}
          {to.area && <span className="block">Drop: {to.name}, {to.area}</span>}
        </p>
        {group.womenOnly && <p className="mb-6 font-semibold text-rose">Women only</p>}
        {group.description && <p className="mb-8 max-w-prose whitespace-pre-line border-l-4 border-taxi pl-4">{group.description}</p>}

        <h2 className="mb-3">In the cab</h2>
        <ul className="panel divide-y divide-line">
          {group.members.map((m) => (
            <li key={m.id} className="flex flex-wrap items-baseline justify-between gap-x-4 px-4 py-3">
              <span className="font-semibold">{m.name}{m.isOrganizer && <span className="font-normal text-soft"> (organiser)</span>}</span>
              {group.isMember && (
                <span className="flex flex-wrap gap-x-4">
                  {m.phone && <a className="link" href={`tel:${m.phone}`}>{m.phone}</a>}
                  <a className="link break-all" href={`mailto:${m.email}`}>{m.email}</a>
                </span>
              )}
            </li>
          ))}
        </ul>
        {!group.isMember && active && <p className="mt-3 text-soft">Full names and contact details appear when you join. Yours are shared with the cab too.</p>}
      </div>

      <aside className="panel grid gap-5 p-5">
        <CabSeats total={group.totalSlots} taken={group.totalSlots - group.availableSlots} className="w-full max-w-72" />
        <div className="flex items-end justify-between gap-4">
          <p><span className="sign block text-5xl">{rupees(group.share)}</span> each, of about {rupees(group.estimatedFare)}</p>
          {active && <p className="font-semibold">{seatsLeft(group.availableSlots)}</p>}
        </div>

        {CLOSED[group.status] && <p className="font-semibold">{CLOSED[group.status]}</p>}

        {group.status === 'DRAFT' && (
          <>
            <p>Only you can see this group. {config?.platformFee ? `Pay ${rupees(config.platformFee)} to make it visible.` : 'Make it visible when you are ready.'}</p>
            <button className="btn btn-main" disabled={busy || !config} onClick={pay}>
              {config?.platformFee ? `Pay ${rupees(config.platformFee)} and go live` : 'Go live'}
            </button>
          </>
        )}

        {group.status === 'OPEN' && !group.isMember && (
          user || authLoading ? (
            <button className="btn btn-main" disabled={busy || authLoading} onClick={() => run('join')}>
              {busy ? 'Joining' : `Join for ${rupees(group.share)}`}
            </button>
          ) : (
            <button className="btn btn-main" onClick={() => router.push(signInUrl)}>Sign in to join</button>
          )
        )}

        {group.isMember && !group.isOrganizer && active && (
          <p>Pay your share to {group.organizer.name} directly, by UPI or cash.</p>
        )}

        {group.isOrganizer && ['OPEN', 'FULL'].includes(group.status) && (
          <div className="grid gap-2">
            <p>When it&apos;s time, book the cab for everyone:</p>
            <div className="grid grid-cols-2 gap-2">
              <a className="btn btn-plain" href={group.uberLink ?? '#'} target="_blank" rel="noreferrer">Open Uber</a>
              <a className="btn btn-plain" href={group.olaLink ?? '#'} target="_blank" rel="noreferrer">Open Ola</a>
            </div>
          </div>
        )}

        {group.status === 'OPEN' && <button className="btn btn-plain" onClick={share}>Share this cab</button>}
        {group.isMember && active && (
          <button className="btn btn-stop" disabled={busy} onClick={() => dialog.current?.showModal()}>
            {group.isOrganizer ? 'Cancel this cab' : 'Leave this cab'}
          </button>
        )}
        {group.isMember && <Link href="/trips" className="link justify-self-start">All my trips</Link>}
      </aside>

      <dialog ref={dialog} aria-labelledby="confirm-title" className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-lg border-2 border-ink bg-surface p-6 text-ink backdrop:bg-black/60">
        <h2 id="confirm-title" className="mb-2">{group.isOrganizer ? 'Cancel this cab?' : 'Leave this cab?'}</h2>
        <p className="mb-5">
          {group.isOrganizer ? 'Everyone in the cab will be told. You can’t reopen it.' : 'Your seat opens up for someone else, and the others will be told.'}
        </p>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-stop" onClick={() => run(group.isOrganizer ? 'cancel' : 'leave')}>
            {group.isOrganizer ? 'Cancel this cab' : 'Leave this cab'}
          </button>
          <button className="btn btn-plain" onClick={() => dialog.current?.close()}>{group.isOrganizer ? 'Keep it' : 'Stay'}</button>
        </div>
      </dialog>
    </div>
  );
}
