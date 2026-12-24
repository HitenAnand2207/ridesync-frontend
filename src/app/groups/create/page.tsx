'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import CabSeats from '@/components/CabSeats';
import { Field, TextField } from '@/components/Field';
import PlaceInput from '@/components/PlaceInput';
import { Loading } from '@/components/States';
import { api, fieldsOf, messageOf } from '@/lib/api';
import { rupees } from '@/lib/format';
import { useApi, useRequiredUser } from '@/lib/hooks';
import { payForGroup } from '@/lib/pay';
import type { Group, Place, User } from '@/types';

function CreateForm({ user }: { user: User }) {
  const router = useRouter();
  const params = useSearchParams();
  const { data: config } = useApi<{ platformFee: number }>('/config');
  const fee = config?.platformFee ?? 0;

  const initialPlace = (name: string, prefix: string): Place => {
    const lat = params.get(`${prefix}Lat`);
    const lng = params.get(`${prefix}Lng`);
    return { name: params.get(name) ?? '', ...(lat && lng ? { lat: Number(lat), lng: Number(lng) } : {}) };
  };
  const [from, setFrom] = useState(() => initialPlace('origin', 'origin'));
  const [to, setTo] = useState(() => initialPlace('destination', 'dest'));
  const [when, setWhen] = useState(() => {
    const date = new Date(params.get('departureTime') ?? NaN);
    return Number.isNaN(date.getTime()) ? '' : new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
  });
  const [seats, setSeats] = useState(4);
  const [fare, setFare] = useState('');
  const [note, setNote] = useState('');
  const [womenOnly, setWomenOnly] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErrors({});
    setBusy(true);
    let id: string;
    try {
      const { group } = await api.post<{ group: Group }>('/groups', {
        origin: from.name,
        destination: to.name,
        originLat: from.lat,
        originLng: from.lng,
        destLat: to.lat,
        destLng: to.lng,
        city: from.city,
        departureTime: when ? new Date(when).toISOString() : '',
        totalSlots: seats,
        estimatedFare: fare ? Number(fare) : undefined,
        womenOnly,
        description: note || undefined,
      });
      id = group.id;
      if (group.status === 'OPEN') toast.success('Your group is live');
    } catch (err) {
      setErrors(fieldsOf(err));
      toast.error(messageOf(err));
      setBusy(false);
      return;
    }
    if (fee) {
      try {
        const live = await payForGroup(id, user);
        toast(live ? 'Your group is live' : 'Saved. Pay the fee when you are ready to go live.');
      } catch (err) {
        toast.error(messageOf(err));
      }
    }
    router.push(`/groups/${id}`);
  };

  const share = Number(fare) > 0 ? Math.ceil(Number(fare) / seats) : null;
  return (
    <div className="page-narrow">
      <h1 className="mb-2">Start a group</h1>
      <p className="mb-8 text-soft">Tell people where you are going. They join, you book the cab.</p>
      <form onSubmit={submit} noValidate className="grid gap-6">
        <PlaceInput label="From" placeholder="Where the cab picks everyone up" value={from} error={errors.origin} onChange={setFrom} />
        <PlaceInput label="To" placeholder="Airport, station or city" value={to} error={errors.destination} onChange={setTo} />
        <TextField label="Leaving at" type="datetime-local" value={when} error={errors.departureTime} onChange={(e) => setWhen(e.target.value)} />

        <fieldset className="panel p-4 sm:p-5">
          <legend className="sr-only">Seats</legend>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="mb-2 font-semibold">People in the cab, including you</p>
              <div className="flex gap-2">
                {[2, 3, 4, 5, 6].map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={n === seats}
                    onClick={() => setSeats(n)}
                    className={`h-11 w-11 rounded-md border-[1.5px] border-ink font-bold ${n === seats ? 'bg-ink text-surface' : ''}`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <CabSeats total={seats} taken={1} className="h-24 w-auto" />
          </div>
        </fieldset>

        <TextField
          label="Expected fare for the whole cab, in rupees"
          type="number"
          inputMode="numeric"
          min={1}
          step={1}
          value={fare}
          error={errors.estimatedFare}
          hint={share ? `${rupees(share)} each when the cab is full` : 'Check Ola or Uber for an estimate'}
          onChange={(e) => setFare(e.target.value)}
        />

        <Field label="Note (optional)" error={errors.description}>
          {(props) => (
            <textarea {...props} className="input min-h-24 py-2" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Two large bags, meeting at gate 3" />
          )}
        </Field>

        {user.gender === 'Female' && (
          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-1 h-5 w-5 accent-[var(--rose)]" checked={womenOnly} onChange={(e) => setWomenOnly(e.target.checked)} />
            <span><span className="font-semibold">Women only</span><span className="block text-soft">Only women can join this cab.</span></span>
          </label>
        )}

        {fee > 0 && <p>A one-time fee of {rupees(fee)} makes your group visible to others.</p>}
        <button className="btn btn-main" disabled={busy || !config}>
          {busy ? 'Starting your group' : fee ? `Start group and pay ${rupees(fee)}` : 'Start group'}
        </button>
      </form>
    </div>
  );
}

function Create() {
  const user = useRequiredUser();
  return user ? <CreateForm user={user} /> : <div className="page-narrow"><Loading label="Loading" /></div>;
}

export default function CreatePage() {
  return <Suspense><Create /></Suspense>;
}
