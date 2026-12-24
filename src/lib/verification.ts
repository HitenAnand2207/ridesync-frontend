/** Carries a pending code request to the next page. Kept per tab, and holds no password. */
export interface PendingCode {
  verificationId: string;
  email: string;
  next?: string;
}

const KEY = 'pending-code';

export const savePending = (pending: PendingCode) => sessionStorage.setItem(KEY, JSON.stringify(pending));
export const clearPending = () => sessionStorage.removeItem(KEY);
const readRaw = () => sessionStorage.getItem(KEY);

export const pendingStore = { subscribe: () => () => undefined, get: readRaw, getServer: () => undefined };
