'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';
import { Field, TextField } from '@/components/Field';
import { api, fieldsOf, messageOf } from '@/lib/api';
import { savePending } from '@/lib/verification';

function Register() {
  const router = useRouter();
  const next = useSearchParams().get('next');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', gender: '' });
  const [error, setError] = useState<{ message: string; fields: Record<string, string> } | null>(null);
  const [busy, setBusy] = useState(false);
  const bind = (key: keyof typeof form) => ({
    value: form[key],
    onChange: (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value }),
  });
  const fields = error?.fields ?? {};

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { verificationId } = await api.post<{ verificationId: string }>('/auth/register', form);
      savePending({ verificationId, email: form.email.trim(), next: next ?? undefined });
      router.push('/verify-email');
    } catch (err) {
      setError({ message: messageOf(err), fields: fieldsOf(err) });
      setBusy(false);
    }
  };

  return (
    <div className="page-narrow">
      <h1 className="mb-2">Create your account</h1>
      <p className="mb-8 text-soft">It&apos;s free. We&apos;ll email you a code to confirm it&apos;s you.</p>
      <form onSubmit={submit} noValidate className="grid gap-5">
        {error && Object.keys(fields).length === 0 && <p role="alert" className="border-l-4 border-stop pl-3 font-semibold text-stop">{error.message}</p>}
        <TextField label="Full name" autoComplete="name" error={fields.name} {...bind('name')} />
        <TextField label="Email" type="email" autoComplete="email" error={fields.email} {...bind('email')} />
        <TextField label="Phone (optional)" type="tel" autoComplete="tel" error={fields.phone} hint="Only people sharing a cab with you can see it" {...bind('phone')} />
        <TextField label="Password" type="password" autoComplete="new-password" error={fields.password} hint="At least 8 characters" {...bind('password')} />
        <Field label="Gender" error={fields.gender} hint="Used for women-only cabs. You can't change it later.">
          {(props) => (
            <select {...props} className="input" {...bind('gender')}>
              <option value="">Choose one</option>
              {['Female', 'Male', 'Other', 'Prefer not to say'].map((g) => <option key={g}>{g}</option>)}
            </select>
          )}
        </Field>
        <button className="btn btn-main" disabled={busy}>{busy ? 'Sending your code' : 'Create account'}</button>
      </form>
      <p className="mt-6">Already have an account? <Link href={`/login${next ? `?next=${encodeURIComponent(next)}` : ''}`} className="link">Sign in</Link></p>
    </div>
  );
}

export default function RegisterPage() {
  return <Suspense><Register /></Suspense>;
}
