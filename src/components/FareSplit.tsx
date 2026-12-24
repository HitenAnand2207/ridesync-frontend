'use client';

import { useState } from 'react';
import { rupees } from '@/lib/format';
import CabSeats from './CabSeats';

const FARE = 900;

/** Add people to the cab and watch the fare drop. */
export default function FareSplit() {
  const [people, setPeople] = useState(3);
  return (
    <div>
      <CabSeats total={4} taken={people} className="w-full" />
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <p aria-live="polite">
          <span className="sign block text-6xl">{rupees(Math.ceil(FARE / people))}</span>
          <span className="block text-lg">each, on a {rupees(FARE)} cab</span>
        </p>
        <fieldset>
          <legend className="mb-1 font-semibold">People sharing</legend>
          <div className="flex gap-2">
            {[1, 2, 3, 4].map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={n === people}
                onClick={() => setPeople(n)}
                className={`h-12 w-12 rounded-md border-2 border-black text-lg font-bold ${n === people ? 'bg-black text-white' : 'bg-white text-black'}`}
              >
                {n}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
    </div>
  );
}
