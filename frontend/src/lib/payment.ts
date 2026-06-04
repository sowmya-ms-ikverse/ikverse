import { PaymentAPI, Token } from './api';

declare global {
  interface Window {
    Razorpay: any;
  }
}

/**
 * Initialize Razorpay payment
 */
export function loadRazorpay(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Razorpay'));
    document.body.appendChild(script);
  });
}

/**
 * Open Razorpay checkout
 */
export async function openRazorpayCheckout(options: {
  key: string;
  amount: number;
  currency: string;
  orderId: string;
  name: string;
  description: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  onSuccess: (response: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => Promise<void>;
  onError?: (error: any) => void;
}) {
  await loadRazorpay();

  const razorpayOptions = {
    key: options.key,
    amount: options.amount * 100, // Convert to paise
    currency: options.currency,
    name: options.name,
    description: options.description,
    order_id: options.orderId,
    prefill: options.prefill || {},
    handler: async (response: {
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature: string;
    }) => {
      try {
        await options.onSuccess(response);
      } catch (error) {
        if (options.onError) {
          options.onError(error);
        }
      }
    },
    modal: {
      ondismiss: () => {
        if (options.onError) {
          options.onError(new Error('Payment cancelled'));
        }
      },
    },
    theme: {
      color: '#3399cc',
    },
  };

  const razorpay = new window.Razorpay(razorpayOptions);
  razorpay.open();
}

/**
 * Process booking payment
 */
export async function processBookingPayment(
  bookingId: number,
  bookingTitle: string,
  amount: number,
  user: { name?: string; email?: string; phone?: string },
  onSuccess: () => void,
  onError: (error: string) => void
) {
  try {
    const token = Token.get();
    if (!token) {
      onError('Please login to make payment');
      return;
    }

    // Create payment order
    const orderResponse = await PaymentAPI.createBookingPayment(bookingId, token);
    
    if (!orderResponse.success || !orderResponse.order) {
      onError(orderResponse.error || 'Failed to create payment order');
      return;
    }

    const { order } = orderResponse;

    // Open Razorpay checkout
    await openRazorpayCheckout({
      key: order.key,
      amount: order.amount,
      currency: order.currency,
      orderId: order.id,
      name: 'Interiorkaro',
      description: `Payment for ${bookingTitle}`,
      prefill: {
        name: user.name,
        email: user.email,
        contact: user.phone,
      },
      onSuccess: async (response) => {
        try {
          // Verify payment
          const verifyResponse = await PaymentAPI.verifyPayment(
            {
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
            },
            token
          );

          if (verifyResponse.success) {
            onSuccess();
          } else {
            onError(verifyResponse.error || 'Payment verification failed');
          }
        } catch (error: any) {
          onError(error.message || 'Payment verification failed');
        }
      },
      onError: (error) => {
        onError(error.message || 'Payment failed');
      },
    });
  } catch (error: any) {
    onError(error.message || 'Failed to process payment');
  }
}

/**
 * Process credit purchase payment
 */
export async function processCreditPayment(
  packageId: number,
  packageName: string,
  amount: number,
  user: { name?: string; email?: string; phone?: string },
  onSuccess: () => void,
  onError: (error: string) => void
) {
  try {
    const token = Token.get();
    if (!token) {
      onError('Please login to make payment');
      return;
    }

    // Create payment order
    const orderResponse = await PaymentAPI.createCreditPayment(packageId, token);
    
    if (!orderResponse.success || !orderResponse.order) {
      onError(orderResponse.error || 'Failed to create payment order');
      return;
    }

    const { order } = orderResponse;

    // Open Razorpay checkout
    await openRazorpayCheckout({
      key: order.key,
      amount: order.amount,
      currency: order.currency,
      orderId: order.id,
      name: 'Interiorkaro',
      description: `Purchase ${packageName}`,
      prefill: {
        name: user.name,
        email: user.email,
        contact: user.phone,
      },
      onSuccess: async (response) => {
        try {
          // Verify payment
          const verifyResponse = await PaymentAPI.verifyPayment(
            {
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
            },
            token
          );

          if (verifyResponse.success) {
            onSuccess();
          } else {
            onError(verifyResponse.error || 'Payment verification failed');
          }
        } catch (error: any) {
          onError(error.message || 'Payment verification failed');
        }
      },
      onError: (error) => {
        onError(error.message || 'Payment failed');
      },
    });
  } catch (error: any) {
    onError(error.message || 'Failed to process payment');
  }
}

/**
 * Process invoice/milestone payment
 */
export async function processInvoicePayment(
  milestoneId: number,
  invoiceName: string,
  amount: number,
  user: { name?: string; email?: string; phone?: string },
  onSuccess: () => void,
  onError: (error: string) => void
) {
  try {
    const token = Token.get();
    if (!token) {
      onError('Please login to make payment');
      return;
    }

    // Create payment order
    const orderResponse = await PaymentAPI.createInvoicePayment(milestoneId, token);
    
    if (!orderResponse.success || !orderResponse.order) {
      onError(orderResponse.error || 'Failed to create payment order');
      return;
    }

    const { order } = orderResponse;

    // Open Razorpay checkout
    await openRazorpayCheckout({
      key: order.key,
      amount: order.amount,
      currency: order.currency,
      orderId: order.id,
      name: 'Interiorkaro',
      description: `Payment for ${invoiceName}`,
      prefill: {
        name: user.name,
        email: user.email,
        contact: user.phone,
      },
      onSuccess: async (response) => {
        try {
          // Verify payment
          const verifyResponse = await PaymentAPI.verifyPayment(
            {
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
            },
            token
          );

          if (verifyResponse.success) {
            onSuccess();
          } else {
            onError(verifyResponse.error || 'Payment verification failed');
          }
        } catch (error: any) {
          onError(error.message || 'Payment verification failed');
        }
      },
      onError: (error) => {
        onError(error.message || 'Payment failed');
      },
    });
  } catch (error: any) {
    onError(error.message || 'Failed to process payment');
  }
}