const RAZORPAY_SCRIPT_SRC = 'https://checkout.razorpay.com/v1/checkout.js';

let scriptPromise = null;

export function resolveRazorpayKeyId(overrideKey) {
  const custom = (overrideKey || '').trim();
  if (custom) return { keyId: custom, source: 'settings' };
  const envKey = (import.meta.env.VITE_RAZORPAY_KEY_ID || '').trim();
  if (envKey) return { keyId: envKey, source: 'env' };
  return { keyId: '', source: 'none' };
}

export function loadRazorpayScript() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Razorpay requires a browser environment.'));
  }
  if (window.Razorpay) {
    return Promise.resolve(true);
  }
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${RAZORPAY_SCRIPT_SRC}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(true), { once: true });
      existing.addEventListener('error', () => {
        scriptPromise = null;
        reject(new Error('Failed to load Razorpay Checkout SDK.'));
      }, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = RAZORPAY_SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error('Could not load Razorpay Checkout (check internet or ad-blocker).'));
    };
    document.body.appendChild(script);
  });

  return scriptPromise;
}

async function tryCreateServerOrder({ amountINR, receipt, notes }) {
  try {
    const res = await fetch('/api/razorpay/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amountINR, receipt, notes }),
    });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return null;
    const data = await res.json();
    if (!data?.orderId) return null;
    return data;
  } catch {
    // Pure static Vite dev / offline hosting has no /api/razorpay endpoint
    return null;
  }
}

async function tryVerifyServerPayment(payload) {
  try {
    const res = await fetch('/api/razorpay/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { verified: false, serverChecked: false };
    const data = await res.json();
    return { verified: Boolean(data?.verified), serverChecked: true };
  } catch {
    return { verified: false, serverChecked: false };
  }
}

/**
 * Opens Razorpay Checkout popup.
 * Uses server-side /api/razorpay/* order + signature verification automatically when deployed
 * with RAZORPAY_KEY_SECRET on Vercel; falls back cleanly to client-side Test Mode Checkout
 * when running purely in Vite without a backend.
 */
export async function launchRazorpayCheckout({
  keyIdOverride,
  amountINR,
  orderRef,
  itemCount,
  customerName,
  customerPhone,
  customerEmail,
  address,
  onSuccess,
  onDismiss,
  onError,
}) {
  const { keyId } = resolveRazorpayKeyId(keyIdOverride);
  if (!keyId) {
    const err = new Error('No Razorpay Key ID configured. Add rzp_test_... in Settings or .env.');
    onError?.(err);
    return;
  }

  try {
    await loadRazorpayScript();
  } catch (err) {
    onError?.(err);
    return;
  }

  const serverOrder = await tryCreateServerOrder({
    amountINR,
    receipt: orderRef,
    notes: {
      orderRef,
      address: (address || '').slice(0, 120),
      itemCount: String(itemCount || 1),
    },
  });

  const options = {
    key: serverOrder?.keyId || keyId,
    amount: serverOrder?.amount || Math.round(Number(amountINR) * 100),
    currency: serverOrder?.currency || 'INR',
    name: 'TawiKart',
    description: `Order #${orderRef} • ${itemCount} item${itemCount === 1 ? '' : 's'}`,
    order_id: serverOrder?.orderId || undefined,
    prefill: {
      name: customerName || 'TawiKart Buyer',
      contact: (customerPhone || '').replace(/\D/g, '').slice(-10) || undefined,
      email: customerEmail || undefined,
    },
    notes: {
      order_ref: orderRef,
      delivery_address: (address || 'Not provided').slice(0, 200),
    },
    theme: {
      color: '#C2410C',
    },
    modal: {
      ondismiss: () => onDismiss?.(),
    },
    handler: async (response) => {
      let verified = false;
      let mode = serverOrder ? 'server_order' : 'client_test';

      if (response.razorpay_order_id && response.razorpay_signature) {
        const verification = await tryVerifyServerPayment({
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
        });
        verified = verification.verified;
        if (verified) mode = 'verified';
      }

      onSuccess?.({
        paymentId: response.razorpay_payment_id,
        orderId: response.razorpay_order_id || null,
        signature: response.razorpay_signature || null,
        verified,
        mode,
      });
    },
  };

  try {
    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', (resp) => {
      const desc = resp?.error?.description || 'Razorpay payment failed.';
      onError?.(new Error(desc));
    });
    rzp.open();
  } catch (err) {
    onError?.(err);
  }
}
