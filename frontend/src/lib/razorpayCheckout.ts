// Single helper used everywhere we charge a card via Razorpay.
// 1. Loads Razorpay's checkout.js (idempotent)
// 2. Calls the razorpay-create-order edge function for an order_id (server-side)
// 3. Opens Razorpay Checkout with that order_id
// 4. On success, calls razorpay-verify-payment to verify the signature server-side
// Returns the payment payload (order_id, payment_id, signature) when verified.
import { supabase } from '@/integrations/supabase/client';

declare global {
  interface Window {
    Razorpay: any;
  }
}

const SCRIPT_ID = 'razorpay-checkout-script';
const SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js';

function loadScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Razorpay script failed to load')), { once: true });
      return;
    }
    const s = document.createElement('script');
    s.id = SCRIPT_ID;
    s.src = SCRIPT_URL;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Razorpay script failed to load'));
    document.body.appendChild(s);
  });
}

export interface RazorpayCheckoutInput {
  /** Total amount the customer pays, in INR rupees (will be converted to paise). */
  amountInr: number;
  /** Short label shown in the Razorpay modal (e.g. "Pro Plan", "IK Coins 50"). */
  description: string;
  /** Used as Razorpay order receipt (max 40 chars). */
  receipt?: string;
  notes?: Record<string, string>;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  themeColor?: string;
}

export interface RazorpayCheckoutResult {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  amount_paise: number;
}

/**
 * Open Razorpay checkout, return the verified payment payload.
 * Throws on failure / cancel.
 */
export async function razorpayCheckout(input: RazorpayCheckoutInput): Promise<RazorpayCheckoutResult> {
  await loadScript();

  const amount_paise = Math.round(input.amountInr * 100);

  // 1. Create order on server
  const { data: order, error: orderErr } = await supabase.functions.invoke('razorpay-create-order', {
    body: {
      amount_paise,
      currency: 'INR',
      receipt: input.receipt,
      notes: input.notes || {},
    },
  });
  if (orderErr || !order?.success) {
    throw new Error(orderErr?.message || order?.error || 'Could not create payment order');
  }

  // 2. Open checkout, await user action
  const payment: RazorpayCheckoutResult = await new Promise((resolve, reject) => {
    const rzp = new window.Razorpay({
      key: order.key_id,
      order_id: order.order_id,
      amount: order.amount,
      currency: order.currency,
      name: 'ikVerse.ai',
      description: input.description,
      prefill: input.prefill || {},
      notes: input.notes || {},
      theme: { color: input.themeColor || '#f59e0b' },
      handler: (resp: any) => {
        resolve({
          razorpay_order_id: resp.razorpay_order_id,
          razorpay_payment_id: resp.razorpay_payment_id,
          razorpay_signature: resp.razorpay_signature,
          amount_paise,
        });
      },
      modal: {
        ondismiss: () => reject(new Error('Payment cancelled')),
      },
    });
    rzp.on?.('payment.failed', (resp: any) => {
      reject(new Error(resp?.error?.description || 'Payment failed'));
    });
    rzp.open();
  });

  // 3. Verify signature server-side
  const { data: verify, error: verifyErr } = await supabase.functions.invoke('razorpay-verify-payment', {
    body: {
      razorpay_order_id: payment.razorpay_order_id,
      razorpay_payment_id: payment.razorpay_payment_id,
      razorpay_signature: payment.razorpay_signature,
    },
  });
  if (verifyErr || !verify?.verified) {
    throw new Error('Payment verification failed. Please contact support.');
  }

  return payment;
}
