'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import type { Place } from '@/types';
import { TextField } from './Field';
import PlaceInput from './PlaceInput';

/** datetime-local wants local time without an offset. */
const toLocalInput = (iso: string | null) => {
  const date = iso ? new Date(iso) : null;
  if (!date || Number.isNaN(date.getTime())) return '';
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};

const placeFrom = (params: URLSearchParams | undefined, name: string, prefix: string): Place => {
  const number = (key: string) => (params?.get(key) ? Number(params.get(key)) : undefined);
  return { name: params?.get(name) ?? '', lat: number(`${prefix}Lat`), lng: number(`${prefix}Lng`) };
};

export default function TripSearch({ initial, stacked = false }: { initial?: URLSearchParams; stacked?: boolean }) {
  const router = useRouter();
  const [from, setFrom] = useState(() => placeFrom(initial, 'origin', 'origin'));
  const [to, setTo] = useState(() => placeFrom(initial, 'destination', 'dest'));
  const [when, setWhen] = useState(() => toLocalInput(initial?.get('departureTime') ?? null));
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found: Record<string, string> = {};
    if (from.name.trim().length < 2) found.from = 'Enter where you start';
    if (to.name.trim().length < 2) found.to = 'Enter where you are going';
    if (!when) found.when = 'Choose a date and time';
    setErrors(found);
    if (Object.keys(found).length) return;

    const params = new URLSearchParams({
      origin: from.name.trim(),
      destination: to.name.trim(),
      departureTime: new Date(when).toISOString(),
    });
    for (const [prefix, place] of [['origin', from], ['dest', to]] as const) {
      if (place.lat === undefined || place.lng === undefined) continue;
      params.set(`${prefix}Lat`, String(place.lat));
      params.set(`${prefix}Lng`, String(place.lng));
    }
    router.push(`/board?${params}`);
  };

  return (
    <form onSubmit={submit} noValidate className={`grid gap-4 ${stacked ? '' : 'md:grid-cols-[1fr_1fr_auto_auto] md:items-start'}`}>
      <PlaceInput label="From" placeholder="Your campus, hotel or area" value={from} error={errors.from} onChange={setFrom} />
      <PlaceInput label="To" placeholder="Airport, station or city" value={to} error={errors.to} onChange={setTo} />
      <TextField label="Leaving around" type="datetime-local" value={when} error={errors.when} onChange={(e) => setWhen(e.target.value)} />
      <button className={`btn btn-main ${stacked ? '' : 'md:mt-[29px]'}`}>Find cabs</button>
    </form>
  );
}
