'use client';

import { useEffect, useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { Field, TextField } from '@/components/Field';
import { Loading } from '@/components/States';
import { useAuth } from '@/context/AuthContext';
import { api, fieldsOf, messageOf } from '@/lib/api';
import { useRequiredUser } from '@/lib/hooks';
import { detectCity } from '@/lib/places';
import type { User } from '@/types';

function Details({ user }: { user: User }) {
  const { setUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, phone: user.phone ?? '', city: user.city ?? '', gender: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [finding, setFinding] = useState(false);
  const bind = (key: keyof typeof form) => ({
    value: form[key],
    onChange: (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value }),
  });

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const { gender, ...rest } = form;
      const res = await api.patch<{ user: User }>('/auth/profile', gender ? form : rest);
      setUser(res.user);
      toast.success('Changes saved');
    } catch (err) {
      setErrors(fieldsOf(err));
      toast.error(messageOf(err));
    } finally {
      setBusy(false);
    }
  };

  const locate = async () => {
    setFinding(true);
    const city = await detectCity().catch(() => undefined);
    setFinding(false);
    if (city) setForm((f) => ({ ...f, city }));
    else toast.error("Couldn't find your city. Type it instead.");
  };

  return (
    <form onSubmit={save} noValidate className="grid gap-5">
      <h2>Your details</h2>
      <p>Signed in as <strong className="break-all">{user.email}</strong></p>
      <TextField label="Full name" autoComplete="name" error={errors.name} {...bind('name')} />
      <TextField label="Phone (optional)" type="tel" autoComplete="tel" error={errors.phone} hint="Only people sharing a cab with you can see it" {...bind('phone')} />
      <div>
        <TextField label="City (optional)" error={errors.city} hint="Find a cab opens on cabs from this city" {...bind('city')} />
        <button type="button" className="link mt-1" disabled={finding} onClick={locate}>{finding ? 'Finding your city' : 'Use my location'}</button>
      </div>
      {user.gender ? (
        <p>Gender: {user.gender}</p>
      ) : (
        <Field label="Gender" error={errors.gender} hint="Used for women-only cabs. You can't change it later.">
          {(props) => (
            <select {...props} className="input" {...bind('gender')}>
              <option value="">Not set</option>
              {['Female', 'Male', 'Other', 'Prefer not to say'].map((g) => <option key={g}>{g}</option>)}
            </select>
          )}
        </Field>
      )}
      <button className="btn btn-main justify-self-start" disabled={busy}>{busy ? 'Saving' : 'Save changes'}</button>
    </form>
  );
}

function Telegram({ user }: { user: User }) {
  const { setUser, refresh } = useAuth();
  const [link, setLink] = useState<string | null>(null);

  // Coming back from Telegram shows the new state without a reload.
  useEffect(() => {
    if (!link || user.telegramConnected) return;
    const check = () => void refresh().catch(() => undefined);
    window.addEventListener('focus', check);
    return () => window.removeEventListener('focus', check);
  }, [link, user.telegramConnected, refresh]);

  const connect = async () => {
    try {
      setLink((await api.post<{ link: string }>('/auth/telegram')).link);
    } catch (err) {
      toast.error(messageOf(err));
    }
  };
  const disconnect = async () => {
    try {
      setUser((await api.delete<{ user: User }>('/auth/telegram')).user);
      setLink(null);
      toast.success('Telegram disconnected');
    } catch (err) {
      toast.error(messageOf(err));
    }
  };

  return (
    <section>
      <h2 className="mb-2">Telegram alerts</h2>
      {user.telegramConnected ? (
        <>
          <p className="mb-4">Connected. Updates about your cabs go to Telegram instead of email.</p>
          <button className="btn btn-plain" onClick={disconnect}>Disconnect Telegram</button>
        </>
      ) : link ? (
        <>
          <p className="mb-4">Open Telegram and press Start. The link works for 10 minutes.</p>
          <a className="btn btn-main" href={link} target="_blank" rel="noreferrer">Open Telegram</a>
        </>
      ) : (
        <>
          <p className="mb-4">Hear right away when someone joins or leaves your cab. Without Telegram, we email you.</p>
          <button className="btn btn-plain" onClick={connect}>Connect Telegram</button>
        </>
      )}
    </section>
  );
}

function Security() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const change = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      await api.post('/auth/change-password', { currentPassword: current, newPassword: next });
      setCurrent('');
      setNext('');
      toast.success('Password changed');
    } catch (err) {
      const fields = fieldsOf(err);
      setErrors(Object.keys(fields).length ? fields : { currentPassword: messageOf(err) });
    } finally {
      setBusy(false);
    }
  };
  const signOut = async (path: string) => {
    try {
      await api.post(path);
      // A full load clears everything held in memory for this account.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign('/');
    } catch (err) {
      toast.error(messageOf(err));
    }
  };

  return (
    <section className="grid gap-8">
      <form onSubmit={change} noValidate className="grid gap-5">
        <h2>Change password</h2>
        <TextField label="Current password" type="password" autoComplete="current-password" value={current} error={errors.currentPassword} onChange={(e) => setCurrent(e.target.value)} />
        <TextField label="New password" type="password" autoComplete="new-password" value={next} error={errors.newPassword} hint="At least 8 characters. This signs you out everywhere else." onChange={(e) => setNext(e.target.value)} />
        <button className="btn btn-plain justify-self-start" disabled={busy}>{busy ? 'Saving' : 'Change password'}</button>
      </form>
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-plain" onClick={() => signOut('/auth/logout')}>Sign out</button>
        <button className="btn btn-stop" onClick={() => signOut('/auth/logout-everywhere')}>Sign out everywhere</button>
      </div>
    </section>
  );
}

export default function ProfilePage() {
  const user = useRequiredUser();
  return (
    <div className="page-narrow">
      <h1 className="mb-8">Profile</h1>
      {user ? (
        <div className="grid gap-12">
          <Details user={user} />
          <Telegram user={user} />
          <Security />
        </div>
      ) : (
        <Loading label="Loading your profile" />
      )}
    </div>
  );
}
