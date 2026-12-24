'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { TextField } from '@/components/Field';
import { api, messageOf } from '@/lib/api';
import { savePending } from '@/lib/verification';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { verificationId } = await api.post<{ verificationId: string }>('/auth/forgot-password', { email });
      savePending({ verificationId, email: email.trim() });
      router.push('/reset-password');
    } catch (err) {
      setError(messageOf(err));
      setBusy(false);
    }
  };

  return (
    <div className="page-narrow">
      <h1 className="mb-3">Reset your password</h1>
      <p className="mb-8">Enter your email and we&apos;ll send you a code.</p>
      <form onSubmit={submit} noValidate className="grid gap-5">
        <TextField label="Email" type="email" autoComplete="email" value={email} error={error} onChange={(e) => setEmail(e.target.value)} />
        <button className="btn btn-main" disabled={busy}>{busy ? 'Sending' : 'Send code'}</button>
      </form>
      <p className="mt-6"><Link href="/login" className="link">Back to sign in</Link></p>
    </div>
  );
}
