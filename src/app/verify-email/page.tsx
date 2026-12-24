'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { CodeField, ResendCode, WithPending } from '@/components/CodeEntry';
import { useAuth } from '@/context/AuthContext';
import { api, messageOf } from '@/lib/api';
import { safeNext } from '@/lib/format';
import { clearPending, type PendingCode } from '@/lib/verification';
import type { User } from '@/types';

function Verify({ pending }: { pending: PendingCode }) {
  const router = useRouter();
  const { setUser } = useAuth();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { user } = await api.post<{ user: User }>('/auth/verify-email', { verificationId: pending.verificationId, code });
      setUser(user);
      toast.success('Account created');
      router.push(safeNext(pending.next ?? null));
      clearPending();
    } catch (err) {
      setError(messageOf(err));
      setBusy(false);
    }
  };

  return (
    <div className="page-narrow">
      <h1 className="mb-3">Check your email</h1>
      <p className="mb-8">We sent a code to <strong className="break-all">{pending.email}</strong>. It can take a minute, so check spam too.</p>
      <form onSubmit={submit} noValidate className="grid gap-5">
        <CodeField value={code} error={error} onChange={setCode} />
        <button className="btn btn-main" disabled={busy || code.length < 6}>{busy ? 'Checking' : 'Confirm email'}</button>
        <ResendCode verificationId={pending.verificationId} />
      </form>
      <p className="mt-6">Wrong address? <Link href="/register" className="link">Start again</Link></p>
    </div>
  );
}

export default function VerifyPage() {
  return <WithPending restart={{ href: '/register', label: 'Create account' }}>{(p) => <Verify pending={p} />}</WithPending>;
}
