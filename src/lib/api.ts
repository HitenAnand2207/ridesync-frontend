export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

export const messageOf = (err: unknown) =>
  err instanceof ApiError ? err.message : 'Something went wrong. Try again.';
export const fieldsOf = (err: unknown) => (err instanceof ApiError ? err.fields : {});

const UNREACHABLE = "We can't reach RideSync right now. Check your connection and try again.";

// The free API host sleeps when idle and needs up to a minute to start.
const IDLE_MS = 10 * 60 * 1000;
const WAKE_LIMIT_MS = 100 * 1000;
let lastAnswer = 0;
let waking: Promise<void> | null = null;

let isSlow = false;
const listeners = new Set<() => void>();
const setSlow = (value: boolean) => {
  isSlow = value;
  listeners.forEach((l) => l());
};
export const wakeStore = {
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
  get: () => isSlow,
  getServer: () => false,
};

const wake = () => {
  waking ??= (async () => {
    const started = Date.now();
    const slowTimer = setTimeout(() => setSlow(true), 2500);
    try {
      while (Date.now() - started < WAKE_LIMIT_MS) {
        const res = await fetch('/api/health', { cache: 'no-store' }).catch(() => null);
        if (res?.ok) {
          lastAnswer = Date.now();
          return;
        }
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
      throw new ApiError(0, UNREACHABLE);
    } finally {
      clearTimeout(slowTimer);
      setSlow(false);
      waking = null;
    }
  })();
  return waking;
};

async function request<T>(method: string, path: string, body?: unknown, isRetry = false): Promise<T> {
  // Waking first means a form is never submitted twice to a server that is starting up.
  if (Date.now() - lastAnswer > IDLE_MS) await wake();

  const res = await fetch(`/api${path}`, {
    method,
    headers: body === undefined ? undefined : { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => null);
  const data = await res?.json().catch(() => null);

  if (!res || !data) {
    lastAnswer = 0;
    if (method === 'GET' && !isRetry) return request<T>(method, path, body, true);
    throw new ApiError(res?.status ?? 0, UNREACHABLE);
  }
  lastAnswer = Date.now();
  if (!res.ok) throw new ApiError(res.status, data.message ?? UNREACHABLE, data.fields);
  return data as T;
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T = unknown>(path: string, body: unknown = {}) => request<T>('POST', path, body),
  patch: <T>(path: string, body: unknown) => request<T>('PATCH', path, body),
  delete: <T>(path: string) => request<T>('DELETE', path),
};
