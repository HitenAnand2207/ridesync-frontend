'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api, messageOf } from './api';

/** Loads a path, or nothing while path is null. Keeps old data on screen during a reload. */
export function useApi<T>(path: string | null) {
  const [state, setState] = useState<{ path: string | null; data?: T; error?: string }>({ path: null });

  const reload = useCallback(async () => {
    if (!path) return;
    try {
      const data = await api.get<T>(path);
      setState({ path, data });
    } catch (err) {
      setState((s) => (s.path === path && s.data ? s : { path, error: messageOf(err) }));
    }
  }, [path]);

  useEffect(() => {
    let active = true;
    if (path) {
      api.get<T>(path).then(
        (data) => active && setState({ path, data }),
        (err) => active && setState({ path, error: messageOf(err) }),
      );
    }
    return () => {
      active = false;
    };
  }, [path]);

  const current = state.path === path ? state : { data: undefined, error: undefined };
  return {
    data: current.data,
    error: current.error,
    reload,
    setData: (data: T) => setState({ path, data }),
  };
}

/** Sends signed-out visitors to sign in, then back here. */
export function useRequiredUser() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    if (!loading && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [loading, user, router, pathname]);
  return user;
}
