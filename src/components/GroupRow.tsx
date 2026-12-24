import Link from 'next/link';
import { formatDay, formatTime, rupees, seatsLeft, splitPlace } from '@/lib/format';
import type { Group } from '@/types';
import CabSeats from './CabSeats';

const STATUS: Partial<Record<Group['status'], string>> = {
  DRAFT: 'Not live yet',
  CANCELLED: 'Cancelled',
  DEPARTED: 'Left',
};

export default function GroupRow({ group, reasons }: { group: Group; reasons?: string[] }) {
  const from = splitPlace(group.origin);
  const to = splitPlace(group.destination);
  const status = STATUS[group.status];
  return (
    <li className="border-b border-line last:border-0">
      <Link
        href={`/groups/${group.id}`}
        className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 px-4 py-4 hover:bg-ground sm:grid-cols-[6.5rem_1fr_9rem_6rem] sm:gap-x-6 sm:px-6"
      >
        <div className="order-1 sm:order-none">
          <div className="sign text-2xl">{formatTime(group.departureTime)}</div>
          <div className="text-soft">{formatDay(group.departureTime)}</div>
        </div>
        <div className="order-3 col-span-2 min-w-0 sm:order-none sm:col-span-1">
          <div className="break-words text-lg font-semibold leading-snug">
            {from.name} <span className="font-normal text-soft">to</span> {to.name}
          </div>
          {group.womenOnly && <div className="font-semibold text-rose">Women only</div>}
          {reasons ? (
            <div className="text-go">{reasons.join(', ')}</div>
          ) : (
            <div className="text-soft">{group.isOrganizer ? 'You organise this cab' : `With ${group.organizer.name}`}</div>
          )}
        </div>
        <div className="order-4 flex items-center gap-3 sm:order-none sm:flex-col sm:items-start sm:gap-1">
          <CabSeats total={group.totalSlots} taken={group.totalSlots - group.availableSlots} className="h-12 w-auto" />
          <span className={status ? 'font-semibold text-stop' : 'text-soft'}>{status ?? seatsLeft(group.availableSlots)}</span>
        </div>
        <div className="order-2 text-right sm:order-none">
          <div className="sign text-2xl">{rupees(group.share)}</div>
          <div className="text-soft">each</div>
        </div>
      </Link>
    </li>
  );
}
