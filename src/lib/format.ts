const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

export const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });

export const formatDay = (iso: string) => {
  const date = new Date(iso);
  const days = Math.round((day(date) - day(new Date())) / 86_400_000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days === -1) return 'Yesterday';
  return date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
};

export const rupees = (amount: number) => `₹${Math.round(amount).toLocaleString('en-IN')}`;

/** "Biju Patnaik Airport, Bhubaneswar, Odisha" becomes a name and its area. */
export const splitPlace = (place: string) => {
  const [name, ...area] = place.split(',').map((p) => p.trim());
  return { name, area: area.slice(0, 2).join(', ') };
};

export const seatsLeft = (n: number) => (n === 0 ? 'Full' : n === 1 ? '1 seat left' : `${n} seats left`);

/** Only paths on this site, so a crafted link can't send people elsewhere after sign-in. */
export const safeNext = (next: string | null) => (next && /^\/(?![/\\])/.test(next) ? next : '/board');
