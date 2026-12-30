import * as SecureStore from 'expo-secure-store';

const PENDING_PAYMENT_KEY = 'printpix_pending_resume_payment';
const MAX_PENDING_AGE_MS = 30 * 60 * 1000;

export type PendingPayment = {
  orderId: string;
  resumeId: string;
  createdAt: number;
};

export async function rememberPendingResumePayment(orderId: string, resumeId: string): Promise<void> {
  await SecureStore.setItemAsync(
    PENDING_PAYMENT_KEY,
    JSON.stringify({ orderId, resumeId, createdAt: Date.now() } satisfies PendingPayment)
  );
}

export async function getPendingPayment(): Promise<PendingPayment | null> {
  const raw = await SecureStore.getItemAsync(PENDING_PAYMENT_KEY);
  if (!raw) return null;

  try {
    const pending = JSON.parse(raw) as PendingPayment;
    if (
      !pending.resumeId ||
      !pending.orderId ||
      Date.now() - pending.createdAt > MAX_PENDING_AGE_MS
    ) {
      await SecureStore.deleteItemAsync(PENDING_PAYMENT_KEY);
      return null;
    }
    return pending;
  } catch {
    await SecureStore.deleteItemAsync(PENDING_PAYMENT_KEY);
    return null;
  }
}

export async function getPendingResumeId(orderId?: string): Promise<string | null> {
  const pending = await getPendingPayment();
  if (!pending) return null;
  if (orderId && pending.orderId !== orderId) {
    return null;
  }
  return pending.resumeId;
}

export async function clearPendingResumePayment(): Promise<void> {
  await SecureStore.deleteItemAsync(PENDING_PAYMENT_KEY);
}
