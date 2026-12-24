'use client';

import { useSyncExternalStore } from 'react';
import { wakeStore } from '@/lib/api';

export default function WakingNotice() {
  const slow = useSyncExternalStore(wakeStore.subscribe, wakeStore.get, wakeStore.getServer);
  return (
    <div role="status">
      {slow && <p className="bg-taxi px-4 py-2 text-center font-semibold text-black">Starting the server. This can take up to a minute.</p>}
    </div>
  );
}
