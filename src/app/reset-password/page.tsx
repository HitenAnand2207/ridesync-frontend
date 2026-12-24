'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { CodeField, ResendCode, WithPending } from '@/components/CodeEntry';
import { TextField } from '@/components/Field';
import { useAuth } from '@/context/AuthContext';
import { api, fieldsOf, messageOf } from '@/lib/api';
import { clearPending, type PendingCode } from '@/lib/verification';
import type { User } from '@/types';

function Reset({ pending }: { pending: PendingCode }) {
  const router = useRouter();
  const { setUser } = useAuth();
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const { user } = await api.post<{ user: User }>('/auth/reset-password', { verificationId: pending.verificationId, code, password });
      setUser(user);
      toast.success('Password changed');
      router.push('/board');
      clearPending();
    } catch (err) {
      const fields = fieldsOf(err);
      setErrors(Object.keys(fields).length ? fields : { code: messageOf(err) });
      setBusy(false);
    }
  };

  return (
    <div className="page-narrow">
      <h1 className="mb-3">Choose a new password</h1>
      <p className="mb-8">If <strong className="break-all">{pending.email}</strong> has an account, a code is on its way there.</p>
      <form onSubmit={submit} noValidate className="grid gap-5">
        <CodeField value={code} error={errors.code} onChange={setCode} />
        <TextField label="New password" type="password" autoComplete="new-password" value={password} error={errors.password} hint="At least 8 characters. This signs you out everywhere else." onChange={(e) => setPassword(e.target.value)} />
        <button className="btn btn-main" disabled={busy || code.length < 6}>{busy ? 'Saving' : 'Change password'}</button>
        <ResendCode verificationId={pending.verificationId} />
      </form>
    </div>
  );
}

export default function ResetPage() {
  return <WithPending restart={{ href: '/forgot-password', label: 'Reset password' }}>{(p) => <Reset pending={p} />}</WithPending>;
}
