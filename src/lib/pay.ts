import type { User } from '@/types';
import { api } from './api';

type Order = { paid: true } | { paid: false; orderId: string; amount: number; currency: string; keyId: string };

const loadCheckout = () =>
  new Promise<void>((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error('checkout failed to load'));
    };
    document.body.append(script);
  });

/** Resolves true once the group is live, or false if the person closed the payment window. */
export const payForGroup = async (groupId: string, user: User): Promise<boolean> => {
  const order = await api.post<Order>(`/groups/${groupId}/pay`);
  if (order.paid) return true;
  await loadCheckout();
  return new Promise((resolve, reject) => {
    new window.Razorpay({
      key: order.keyId,
      amount: order.amount,
      currency: order.currency,
      order_id: order.orderId,
      name: 'RideSync',
      description: 'Platform fee',
      prefill: { name: user.name, email: user.email, contact: user.phone ?? undefined },
      theme: { color: '#000000' },
      handler: (r) =>
        void api
          .post('/payments/verify', { orderId: r.razorpay_order_id, paymentId: r.razorpay_payment_id, signature: r.razorpay_signature })
          .then(() => resolve(true), reject),
      modal: { ondismiss: () => resolve(false) },
    }).open();
  });
};
