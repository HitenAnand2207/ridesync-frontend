'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';
import { TextField } from '@/components/Field';
import { useAuth } from '@/context/AuthContext';
import { api, fieldsOf, messageOf } from '@/lib/api';
import { safeNext } from '@/lib/format';
import type { User } from '@/types';

function Login() {
  const router = useRouter();
  const params = useSearchParams();
  const { setUser } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<{ message: string; fields: Record<string, string> } | null>(null);
  const [busy, setBusy] = useState(false);
  const next = params.get('next');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { user } = await api.post<{ user: User }>('/auth/login', { email, password });
      setUser(user);
      router.push(safeNext(next));
    } catch (err) {
      setError({ message: messageOf(err), fields: fieldsOf(err) });
      setBusy(false);
    }
  };

  return (
    <div className="page-narrow">
      <h1 className="mb-8">Sign in</h1>
      <form onSubmit={submit} noValidate className="grid gap-5">
        {error && Object.keys(error.fields).length === 0 && <p role="alert" className="border-l-4 border-stop pl-3 font-semibold text-stop">{error.message}</p>}
        <TextField label="Email" type="email" autoComplete="email" value={email} error={error?.fields.email} onChange={(e) => setEmail(e.target.value)} />
        <TextField label="Password" type="password" autoComplete="current-password" value={password} error={error?.fields.password} onChange={(e) => setPassword(e.target.value)} />
        <button className="btn btn-main" disabled={busy}>{busy ? 'Signing in' : 'Sign in'}</button>
      </form>
      <p className="mt-6"><Link href="/forgot-password" className="link">Forgot your password?</Link></p>
      <p className="mt-2">New here? <Link href={`/register${next ? `?next=${encodeURIComponent(next)}` : ''}`} className="link">Create an account</Link></p>
    </div>
  );
}

export default function LoginPage() {
  return <Suspense><Login /></Suspense>;
}
