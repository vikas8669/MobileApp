import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import {
  setPaymentSuccessRouteActive,
  verifyAndUnlockResumePayment,
} from '@/services/paymentFlow.service';
import { getPendingResumeId } from '@/utils/pendingResumePayment';
import { Colors } from '@/constants/theme';

WebBrowser.maybeCompleteAuthSession();

export default function PaymentSuccessScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    orderId?: string;
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
    paymentId?: string;
    signature?: string;
    resumeId?: string;
    id?: string;
    status?: string;
  }>();

  const [verifying, setVerifying] = useState(true);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const callbackHandledRef = useRef(false);

  useEffect(() => {
    let isMounted = true;
    setPaymentSuccessRouteActive(true);

    // Expo Router can re-render this route when a deep link is delivered. A
    // payment callback must be processed once, otherwise two handlers race to
    // spend the same credit and the second one appears as a failed payment.
    if (callbackHandledRef.current) return () => {
      isMounted = false;
      setPaymentSuccessRouteActive(false);
    };
    callbackHandledRef.current = true;

    async function handlePaymentCallback() {
      const orderId = params.razorpay_order_id || params.orderId || '';
      const targetResumeId = params.resumeId || params.id || (await getPendingResumeId(orderId)) || '';
      const paymentId = params.razorpay_payment_id || params.paymentId || '';
      const signature = params.razorpay_signature || params.signature || '';

      try {
        if (!targetResumeId) {
          throw new Error('The payment callback did not include a resume reference.');
        }

        const outcome = await verifyAndUnlockResumePayment({
          resumeId: targetResumeId,
          orderId,
          paymentId,
          signature,
          maxAttempts: 6,
          intervalMs: 1200,
        });

        switch (outcome.status) {
          case 'confirmed':
            break;
          case 'failed':
          case 'refunded':
          case 'pending':
          default:
            throw new Error(outcome.message);
        }

        if (isMounted) {
          setSuccess(true);
          setVerifying(false);

          // Resume export opens the native save flow automatically after this
          // server-confirmed handoff.
          setTimeout(() => {
            if (targetResumeId) {
              router.replace({
                pathname: '/resume/export',
                params: { id: targetResumeId, autoDownload: 'true' },
              });
            } else {
              router.replace('/resume');
            }
          }, 1000);
        }
      } catch (err: any) {
        if (isMounted) {
          console.warn('Payment callback verification error:', err);
          setSuccess(false);
          setVerifying(false);
          setErrorMsg(err.message || 'We could not confirm the payment yet. Please check again shortly.');
        }
      }
    }

    handlePaymentCallback();

    return () => {
      isMounted = false;
      setPaymentSuccessRouteActive(false);
    };
  }, [params.id, params.orderId, params.paymentId, params.razorpay_order_id, params.razorpay_payment_id, params.razorpay_signature, params.resumeId, params.signature, router]);

  const handleContinue = async () => {
    const orderId = params.razorpay_order_id || params.orderId;
    const targetResumeId = params.resumeId || params.id || (await getPendingResumeId(orderId));
    if (targetResumeId) {
      router.replace({
        pathname: '/resume/export',
        params: { id: targetResumeId, autoDownload: 'true' },
      });
    } else {
      router.replace('/resume');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        {verifying ? (
          <>
            <View style={styles.iconCircle}>
              <ActivityIndicator size="large" color={Colors.primary} />
            </View>
            <Text style={styles.title}>Verifying Payment...</Text>
            <Text style={styles.sub}>
              Please wait while we confirm your payment and unlock your resume PDF.
            </Text>
          </>
        ) : success ? (
          <>
            <View style={[styles.iconCircle, { backgroundColor: '#ecfdf5' }]}>
              <Ionicons name="checkmark-circle" size={54} color="#059669" />
            </View>
            <Text style={styles.title}>Payment Successful!</Text>
            <Text style={styles.sub}>
              Your resume is unlocked for unlimited downloads and edits.
            </Text>
            <TouchableOpacity style={styles.btn} onPress={handleContinue}>
              <Text style={styles.btnText}>Continue to Download PDF</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <View style={[styles.iconCircle, { backgroundColor: '#fef2f2' }]}>
              <Ionicons name="alert-circle" size={54} color="#dc2626" />
            </View>
            <Text style={styles.title}>Verification Note</Text>
            <Text style={styles.sub}>{errorMsg || 'Please return to your resume to download.'}</Text>
            <TouchableOpacity style={styles.btn} onPress={handleContinue}>
              <Text style={styles.btnText}>Back to Resume</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#e0e7ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 8,
    textAlign: 'center',
  },
  sub: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  btn: {
    width: '100%',
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
});
