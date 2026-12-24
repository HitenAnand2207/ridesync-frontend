import type { ReactNode } from 'react';

export function Loading({ label }: { label: string }) {
  return <p role="status" className="py-12 text-soft">{label}</p>;
}

export function Failed({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="panel p-6">
      <p className="mb-4">{message}</p>
      <button className="btn btn-plain" onClick={onRetry}>Try again</button>
    </div>
  );
}

export function Empty({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="panel p-6 sm:p-8">
      <h2 className="mb-2">{title}</h2>
      {children}
    </div>
  );
}
