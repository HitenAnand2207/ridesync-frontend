'use client';

import Link from 'next/link';
import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import toast from 'react-hot-toast';
import { api, messageOf } from '@/lib/api';
import { pendingStore, type PendingCode } from '@/lib/verification';
import { TextField } from './Field';

/** Reads the request saved by the previous page, or offers a way to start again. */
export function WithPending({ restart, children }: { restart: { href: string; label: string }; children: (p: PendingCode) => ReactNode }) {
  const raw = useSyncExternalStore(pendingStore.subscribe, pendingStore.get, pendingStore.getServer);
  if (raw === undefined) return null;
  if (!raw) {
    return (
      <div className="page-narrow">
        <h1 className="mb-3">Start again</h1>
        <p className="mb-6">This page needs a code request from the same browser tab.</p>
        <Link href={restart.href} className="btn btn-main">{restart.label}</Link>
      </div>
    );
  }
  return children(JSON.parse(raw) as PendingCode);
}

export function CodeField({ value, error, onChange }: { value: string; error?: string; onChange: (code: string) => void }) {
  return (
    <TextField
      label="6-digit code"
      inputMode="numeric"
      autoComplete="one-time-code"
      autoFocus
      maxLength={9}
      value={value}
      error={error}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
      style={{ fontSize: '1.75rem', letterSpacing: '0.3em', fontWeight: 700 }}
    />
  );
}

export function ResendCode({ verificationId }: { verificationId: string }) {
  const [wait, setWait] = useState(60);
  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const resend = async () => {
    setWait(60);
    try {
      await api.post('/auth/resend-code', { verificationId });
      toast.success('New code sent. The old one no longer works.');
    } catch (err) {
      toast.error(messageOf(err));
    }
  };
  return (
    <button type="button" className="link justify-self-start disabled:text-soft disabled:no-underline" disabled={wait > 0} onClick={resend}>
      {wait > 0 ? `Send a new code in ${wait} s` : 'Send a new code'}
    </button>
  );
}
