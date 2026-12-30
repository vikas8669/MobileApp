import { resumeApiService, ResumePaymentStatus } from '@/services/resume.service';
import { clearPendingResumePayment, getPendingPayment } from '@/utils/pendingResumePayment';
import { markResumeUnlockedLocally } from '@/utils/resumeStorage';

export type PaymentGatewayState =
  | 'paid'
  | 'captured'
  | 'authorized'
  | 'created'
  | 'pending'
  | 'failed'
  | 'refunded'
  | 'unknown';

export type PaymentFlowOutcome =
  | { status: 'confirmed'; resumeId: string; orderId?: string; message: string }
  | { status: 'pending'; resumeId: string; orderId?: string; message: string }
  | { status: 'failed'; resumeId: string; orderId?: string; message: string }
  | { status: 'refunded'; resumeId: string; orderId?: string; message: string };

const inFlightVerifications = new Map<string, Promise<PaymentFlowOutcome>>();
let paymentSuccessRouteActive = false;
let paymentCancelledAtMs = 0;

export function setPaymentSuccessRouteActive(active: boolean): void {
  paymentSuccessRouteActive = active;
}

export function isPaymentSuccessRouteActive(): boolean {
  return paymentSuccessRouteActive;
}

export function markPaymentCancelled(): void {
  paymentCancelledAtMs = Date.now();
}

export function consumePaymentCancelledFlag(): boolean {
  if (paymentCancelledAtMs > 0 && Date.now() - paymentCancelledAtMs < 15000) {
    paymentCancelledAtMs = 0;
    return true;
  }
  paymentCancelledAtMs = 0;
  return false;
}

export function parsePaymentCallbackParams(url: string): {
  orderId: string;
  paymentId: string;
  signature: string;
  resumeId: string;
  isCancel: boolean;
} {
  try {
    const parsed = new URL(url);
    const isCancel =
      url.toLowerCase().includes('payment-cancel') ||
      (parsed.searchParams.get('status') || '').toLowerCase() === 'cancelled';

    return {
      orderId:
        parsed.searchParams.get('razorpay_order_id') ||
        parsed.searchParams.get('orderId') ||
        parsed.searchParams.get('order_id') ||
        '',
      paymentId:
        parsed.searchParams.get('razorpay_payment_id') ||
        parsed.searchParams.get('paymentId') ||
        parsed.searchParams.get('payment_id') ||
        '',
      signature:
        parsed.searchParams.get('razorpay_signature') ||
        parsed.searchParams.get('signature') ||
        parsed.searchParams.get('razorpaySignature') ||
        '',
      resumeId:
        parsed.searchParams.get('resumeId') ||
        parsed.searchParams.get('id') ||
        '',
      isCancel,
    };
  } catch {
    return {
      orderId: '',
      paymentId: '',
      signature: '',
      resumeId: '',
      isCancel: url.toLowerCase().includes('payment-cancel'),
    };
  }
}

export function normalizePaymentGatewayState(raw?: string | null): PaymentGatewayState {
  const val = (raw || '').toLowerCase().trim();
  switch (val) {
    case 'paid':
    case 'order.paid':
    case 'succeeded':
    case 'success':
      return 'paid';
    case 'captured':
    case 'payment.captured':
      return 'captured';
    case 'authorized':
    case 'payment.authorized':
      return 'authorized';
    case 'created':
      return 'created';
    case 'pending':
    case 'processing':
    case 'attempted':
      return 'pending';
    case 'failed':
    case 'payment.failed':
    case 'cancelled':
    case 'canceled':
      return 'failed';
    case 'refunded':
    case 'refund.created':
    case 'refund.processed':
      return 'refunded';
    default:
      return 'unknown';
  }
}

function isServerStatusUnlocked(statusData: ResumePaymentStatus, resumeId: string): boolean {
  return Boolean(
    statusData.isFreeAdmin ||
      statusData.isAdmin ||
      statusData.isCurrentResumeUnlocked ||
      (statusData.unlockedResumeIds || []).includes(resumeId)
  );
}

async function finalizeConfirmedUnlock(
  resumeId: string,
  alreadyUnlockedOnServer: boolean
): Promise<{ ok: boolean; message?: string }> {
  if (!alreadyUnlockedOnServer) {
    const consumeRes = await resumeApiService.consumeCredit(resumeId);
    if (!consumeRes.success) {
      return {
        ok: false,
        message: consumeRes.message || 'Your download credit could not be applied yet.',
      };
    }
  }

  await markResumeUnlockedLocally(resumeId);
  await clearPendingResumePayment();
  return { ok: true };
}

/**
 * Centralized, Razorpay-verified payment confirmation flow.
 * Never trusts client flags; relies exclusively on server HMAC signature
 * verification and/or webhook-updated server order status.
 */
async function executePaymentVerification(params: {
  resumeId: string;
  orderId?: string;
  paymentId?: string;
  signature?: string;
  maxAttempts?: number;
  intervalMs?: number;
  onProgress?: (attempt: number, maxAttempts: number, message: string) => void;
}): Promise<PaymentFlowOutcome> {
  const {
    resumeId,
    paymentId = '',
    signature = '',
    maxAttempts = 8,
    intervalMs = 1500,
    onProgress,
  } = params;

  if (!resumeId) {
    return {
      status: 'failed',
      resumeId: '',
      message: 'Missing resume reference for payment verification.',
    };
  }

  const pending = await getPendingPayment();
  const orderId = params.orderId || (pending?.resumeId === resumeId ? pending.orderId : '') || '';

  // 1. Cryptographic signature verification when Razorpay checkout supplies callback params
  if (orderId && paymentId && signature) {
    const verifyRes = await resumeApiService.verifyPayment(orderId, paymentId, signature, resumeId);
    if (!verifyRes.success) {
      return {
        status: 'failed',
        resumeId,
        orderId,
        message: verifyRes.message || 'Razorpay signature verification failed.',
      };
    }

    // Check whether /payment/verify already unlocked this resume (e.g. 1-download pack
    // or server-side auto-consume) before calling /consume-credit.
    const statusRes = await resumeApiService.getPaymentStatus(resumeId, 8000);
    const serverStatus = statusRes.data;
    const alreadyUnlocked = !!(
      statusRes.success &&
      serverStatus &&
      isServerStatusUnlocked(serverStatus, resumeId)
    );

    if (alreadyUnlocked || (serverStatus && (serverStatus.credits || 0) > 0)) {
      const finalized = await finalizeConfirmedUnlock(resumeId, alreadyUnlocked);
      if (finalized.ok) {
        return {
          status: 'confirmed',
          resumeId,
          orderId,
          message: 'Payment cryptographically verified and resume unlocked.',
        };
      }
    }
  }

  // 2. Poll server order status (updated by Razorpay webhook) using explicit switch-case tracking
  let lastMessage = 'Confirming payment with Razorpay webhook...';

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    onProgress?.(
      attempt,
      maxAttempts,
      `Confirming payment with Razorpay (${attempt}/${maxAttempts})...`
    );

    if (orderId) {
      const orderRes = await resumeApiService.getPaymentOrderStatus(orderId, 8000);
      const rawOrder = (orderRes.data || orderRes) as any;
      const gatewayState = normalizePaymentGatewayState(
        rawOrder?.status || rawOrder?.paymentStatus
      );

      switch (gatewayState) {
        case 'paid':
        case 'captured': {
          const statusRes = await resumeApiService.getPaymentStatus(resumeId, 8000);
          const alreadyUnlocked = !!(
            statusRes.success &&
            statusRes.data &&
            isServerStatusUnlocked(statusRes.data, resumeId)
          );
          const finalized = await finalizeConfirmedUnlock(resumeId, alreadyUnlocked);
          if (finalized.ok) {
            return {
              status: 'confirmed',
              resumeId,
              orderId,
              message: 'Payment confirmed by Razorpay webhook.',
            };
          }
          lastMessage = finalized.message || lastMessage;
          break;
        }

        case 'failed': {
          await clearPendingResumePayment();
          return {
            status: 'failed',
            resumeId,
            orderId,
            message: 'Razorpay reported that this payment failed. No credit was used.',
          };
        }

        case 'refunded': {
          await clearPendingResumePayment();
          return {
            status: 'refunded',
            resumeId,
            orderId,
            message: 'This payment was refunded and cannot unlock the download.',
          };
        }

        case 'authorized':
          lastMessage = 'Payment authorized; waiting for Razorpay capture confirmation...';
          break;

        case 'created':
        case 'pending':
          lastMessage = 'Waiting for bank & Razorpay webhook confirmation...';
          break;

        case 'unknown':
        default:
          if (!orderRes.success && orderRes.message) {
            lastMessage = orderRes.message;
          }
          break;
      }
    }

    // Also check overall server entitlement (covers asynchronous webhook completion)
    const accountStatus = await resumeApiService.getPaymentStatus(resumeId, 8000);
    if (accountStatus.success && accountStatus.data) {
      if (isServerStatusUnlocked(accountStatus.data, resumeId)) {
        await markResumeUnlockedLocally(resumeId);
        await clearPendingResumePayment();
        return {
          status: 'confirmed',
          resumeId,
          orderId: orderId || undefined,
          message: 'Resume entitlement confirmed by server.',
        };
      }

      if (!orderId && accountStatus.data.credits > 0) {
        const finalized = await finalizeConfirmedUnlock(resumeId, false);
        if (finalized.ok) {
          return {
            status: 'confirmed',
            resumeId,
            message: 'Credit applied and resume unlocked.',
          };
        }
        lastMessage = finalized.message || lastMessage;
      }
    }

    if (attempt < maxAttempts) {
      await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }
  }

  return {
    status: 'pending',
    resumeId,
    orderId: orderId || undefined,
    message: lastMessage,
  };
}

export function verifyAndUnlockResumePayment(params: {
  resumeId: string;
  orderId?: string;
  paymentId?: string;
  signature?: string;
  maxAttempts?: number;
  intervalMs?: number;
  onProgress?: (attempt: number, maxAttempts: number, message: string) => void;
}): Promise<PaymentFlowOutcome> {
  const lockKey = `${params.resumeId}:${params.orderId || 'latest'}`;
  const existing = inFlightVerifications.get(lockKey);
  if (existing) {
    return existing;
  }

  const run = executePaymentVerification(params).finally(() => {
    inFlightVerifications.delete(lockKey);
  });

  inFlightVerifications.set(lockKey, run);
  return run;
}
