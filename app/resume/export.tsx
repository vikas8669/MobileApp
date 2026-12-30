import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  ScrollView,
  Modal,
  Platform,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as WebBrowser from 'expo-web-browser';
import { WebView } from 'react-native-webview';
import { Button } from '@/components/resume/Button';
import { useResume } from '@/hooks/useResume';
import { downloadResumePdf, printResume, generatePdfFile } from '@/utils/resumePdf';
import { resumeApiService, ResumePaymentStatus } from '@/services/resume.service';
import {
  consumePaymentCancelledFlag,
  isPaymentSuccessRouteActive,
  parsePaymentCallbackParams,
  verifyAndUnlockResumePayment,
} from '@/services/paymentFlow.service';
import { authService } from '@/services/auth.service';
import { buildApiUrl } from '@/config/api.config';
import { Colors, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import {
  markResumeUnlockedLocally,
  isResumeUnlockedLocally,
  saveDraftResume,
  saveResume,
} from '@/utils/resumeStorage';
import { rememberPendingResumePayment } from '@/utils/pendingResumePayment';

WebBrowser.maybeCompleteAuthSession();

const isExpoGo =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient ||
  (Constants as any).appOwnership === 'expo';

const UPI_SCHEMES = ['upi:', 'tez:', 'phonepe:', 'paytmmp:', 'gpay:', 'bhim:', 'intent:'];

async function loadWebRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if ((window as any).Razorpay) return true;
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean((window as any).Razorpay));
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
}

export default function ResumeExportScreen() {
  const router = useRouter();
  const { id, autoDownload } = useLocalSearchParams<{ id?: string; autoDownload?: string }>();
  const { resume, loading: resumeLoading } = useResume(id);

  const [generating, setGenerating] = useState<boolean>(true);
  const [pdfUri, setPdfUri] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState<number>(0);
  const [actionLoading, setActionLoading] = useState<boolean>(false);

  // Entitlement & Payment state
  const [statusLoading, setStatusLoading] = useState<boolean>(true);
  const [paymentStatus, setPaymentStatus] = useState<ResumePaymentStatus | null>(null);
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [isPurchasing, setIsPurchasing] = useState<boolean>(false);
  const [isVerifyingManual, setIsVerifyingManual] = useState<boolean>(false);
  const [webViewCheckout, setWebViewCheckout] = useState<{
    url: string;
    orderId: string;
    targetId: string;
  } | null>(null);

  // Active Verification Modal state
  const [isVerifyingPayment, setIsVerifyingPayment] = useState<boolean>(false);
  const [verificationStatus, setVerificationStatus] = useState<'polling' | 'pending' | 'failed'>('polling');
  const [verificationMessage, setVerificationMessage] = useState<string>('Verifying transaction with gateway...');

  // Track if unlocked in current session to prevent accidental state overwrite
  const unlockedLocallyRef = useRef<boolean>(false);
  const autoDownloadTriggeredRef = useRef<boolean>(false);
  const latestResumeIdRef = useRef<string>(resume._id || resume.id);
  const webViewHandledRef = useRef<boolean>(false);

  useEffect(() => {
    latestResumeIdRef.current = resume._id || resume.id;
  }, [resume._id, resume.id]);

  const redirectToLogin = useCallback(() => {
    const resumeId = resume._id || id || resume.id;
    router.push({
      pathname: '/login',
      params: {
        // The export screen re-checks entitlement after authentication and only
        // starts a download when the server confirms it.
        redirectTo: `/resume/export?id=${encodeURIComponent(resumeId)}&autoDownload=true`,
      },
    });
  }, [id, resume._id, resume.id, router]);

  // Helper to ensure the resume is persisted on backend database with a real Mongo _id
  const ensureBackendResumeId = useCallback(async (): Promise<string> => {
    let currentId = resume._id;
    if (
      !currentId ||
      currentId.startsWith('draft_') ||
      currentId.startsWith('resume_') ||
      resume.isUnsynced
    ) {
      try {
        const saveRes = await resumeApiService.saveResume(resume);
        if (saveRes.success && saveRes.data?._id) {
          currentId = saveRes.data._id;
          latestResumeIdRef.current = saveRes.data._id;
          const synced = {
            ...resume,
            _id: saveRes.data._id,
            revision: saveRes.data.revision || resume.revision,
            isUnsynced: false,
          };
          await saveDraftResume(synced);
          await saveResume(synced);
        }
      } catch (err) {
        console.warn('Backend sync before payment error:', err);
      }
    }
    return currentId || latestResumeIdRef.current || resume._id || resume.id;
  }, [resume]);

  const checkEntitlement = useCallback(async () => {
    if (resumeLoading) return;
    try {
      setStatusLoading(true);
      const isAuth = await authService.isAuthenticated();
      setIsLoggedIn(isAuth);

      const targetId = isAuth
        ? await ensureBackendResumeId()
        : latestResumeIdRef.current || resume._id || resume.id;

      const isLocal =
        (await isResumeUnlockedLocally(targetId)) ||
        (resume._id ? await isResumeUnlockedLocally(resume._id) : false) ||
        (resume.id ? await isResumeUnlockedLocally(resume.id) : false);

      const res = await resumeApiService.getPaymentStatus(targetId);
      const statusData = res.data || (res as any);

      if (res.success && statusData) {
        setPaymentStatus(statusData);
        if (isAuth) {
          // Authoritative server entitlement: a paid account or credit balance
          // does not unlock this specific resume until a credit is applied.
          const unlockedOnServer = Boolean(
            statusData.isFreeAdmin ||
              statusData.isAdmin ||
              statusData.isCurrentResumeUnlocked ||
              (statusData.unlockedResumeIds || []).includes(targetId) ||
              (resume._id && (statusData.unlockedResumeIds || []).includes(resume._id))
          );

          unlockedLocallyRef.current = unlockedOnServer;
          setIsUnlocked(unlockedOnServer);
          if (unlockedOnServer) {
            await markResumeUnlockedLocally(targetId);
            if (resume._id) await markResumeUnlockedLocally(resume._id);
          }
        } else {
          unlockedLocallyRef.current = false;
          setIsUnlocked(false);
        }
      } else if (isAuth && isLocal) {
        setIsUnlocked(true);
      }
    } catch (e) {
      console.warn('Entitlement check error:', e);
      const isAuth = await authService.isAuthenticated();
      if (isAuth) {
        const targetId = latestResumeIdRef.current || resume._id || resume.id;
        const isLocal = await isResumeUnlockedLocally(targetId);
        if (isLocal || unlockedLocallyRef.current) {
          setIsUnlocked(true);
        }
      }
    } finally {
      setStatusLoading(false);
    }
  }, [ensureBackendResumeId, resume._id, resume.id, resumeLoading]);

  useEffect(() => {
    // Schedule the network-backed refresh after commit so its loading state
    // never causes a cascading render during the export screen mount.
    void Promise.resolve().then(checkEntitlement);
  }, [checkEntitlement]);

  useEffect(() => {
    if (resumeLoading) {
      setGenerating(true);
      setPdfUri(null);
      return;
    }

    let isMounted = true;
    async function preparePdf() {
      try {
        setGenerating(true);
        setPdfUri(null);
        setErrorMsg(null);
        const uri = await generatePdfFile(resume);
        if (isMounted) {
          setPdfUri(uri);
        }
      } catch {
        if (isMounted) {
          setErrorMsg('Failed to create PDF. Please verify your details and try again.');
        }
      } finally {
        if (isMounted) setGenerating(false);
      }
    }
    preparePdf();
    return () => {
      isMounted = false;
    };
  }, [resume, resumeLoading, retryCount]);

  // Download & Save PDF asking for file location
  const handleDownload = useCallback(async () => {
    const fallbackId = latestResumeIdRef.current || resume._id || resume.id;
    const hasCredits = (paymentStatus?.credits || 0) > 0;
    const isServerPaid = !!(
      paymentStatus?.isAdmin ||
      paymentStatus?.isFreeAdmin ||
      paymentStatus?.isCurrentResumeUnlocked ||
      (paymentStatus?.unlockedResumeIds || []).includes(fallbackId) ||
      (resume._id && (paymentStatus?.unlockedResumeIds || []).includes(resume._id))
    );

    if (!isUnlocked && !isServerPaid && !unlockedLocallyRef.current && !hasCredits) {
      Alert.alert('Unlock Required', 'Please unlock this resume to download high-quality PDF.');
      return;
    }

    try {
      setActionLoading(true);

      // Spend 1 credit against the backend MongoDB resume ID before saving PDF
      if (!isUnlocked && !isServerPaid && hasCredits) {
        const targetId = await ensureBackendResumeId();
        const consumeRes = await resumeApiService.consumeCredit(targetId);
        if (!consumeRes.success) {
          throw new Error(
            consumeRes.message || 'Your download credit could not be applied. Please try again.'
          );
        }
        unlockedLocallyRef.current = true;
        await markResumeUnlockedLocally(targetId);
        if (resume._id) await markResumeUnlockedLocally(resume._id);
        setIsUnlocked(true);
        setPaymentStatus((prev) =>
          prev
            ? {
                ...prev,
                credits: Math.max(0, prev.credits - 1),
                isCurrentResumeUnlocked: true,
                unlockedResumeIds: prev.unlockedResumeIds.includes(targetId)
                  ? prev.unlockedResumeIds
                  : [...prev.unlockedResumeIds, targetId],
              }
            : prev
        );
      }

      await downloadResumePdf(resume, pdfUri || undefined);
    } catch (e: any) {
      console.error('Download error:', e);
      Alert.alert('Download Error', e.message || 'Unable to download PDF on this device.');
    } finally {
      setActionLoading(false);
    }
  }, [ensureBackendResumeId, isUnlocked, paymentStatus, pdfUri, resume]);

  const credits = paymentStatus?.credits || 0;
  const isServerUnlocked = !!(
    paymentStatus?.isAdmin ||
    paymentStatus?.isFreeAdmin ||
    paymentStatus?.isCurrentResumeUnlocked ||
    (resume._id && (paymentStatus?.unlockedResumeIds || []).includes(resume._id)) ||
    (resume.id && (paymentStatus?.unlockedResumeIds || []).includes(resume.id))
  );
  const isUnlockedOrPaid = isUnlocked || isServerUnlocked || credits > 0;
  // Use real dynamic plans from backend API — zero hardcoded fallback values
  const plans = paymentStatus?.plans || [];

  // Auto-download listener if triggered from login or payment-success redirect
  useEffect(() => {
    if (
      autoDownload === 'true' &&
      !resumeLoading &&
      !statusLoading &&
      isUnlockedOrPaid &&
      !generating &&
      !autoDownloadTriggeredRef.current
    ) {
      autoDownloadTriggeredRef.current = true;
      handleDownload();
    }
  }, [
    autoDownload,
    resumeLoading,
    statusLoading,
    isUnlockedOrPaid,
    generating,
    handleDownload,
  ]);

  const handlePrint = async () => {
    const targetId = latestResumeIdRef.current || resume._id || resume.id;
    const isLocal = await isResumeUnlockedLocally(targetId);
    if (!isUnlocked && !isServerUnlocked && !isLocal && !unlockedLocallyRef.current) {
      Alert.alert('Unlock Required', 'Please unlock this resume to download or print high-quality PDF.');
      return;
    }

    try {
      setActionLoading(true);
      await printResume(resume);
    } catch (e: any) {
      Alert.alert('Print Error', e.message || 'Unable to start print process.');
    } finally {
      setActionLoading(false);
    }
  };

  // Unified verification flow shared by Web Razorpay, Expo Go WebView, and Deep-Link Browser
  const runCallbackVerification = useCallback(
    async (params: {
      targetId: string;
      orderId?: string;
      paymentId?: string;
      signature?: string;
      maxAttempts?: number;
      intervalMs?: number;
      initialMessage?: string;
    }): Promise<boolean> => {
      setIsVerifyingPayment(true);
      setVerificationStatus('polling');
      setVerificationMessage(
        params.initialMessage || 'Confirming payment with Razorpay...'
      );

      try {
        const outcome = await verifyAndUnlockResumePayment({
          resumeId: params.targetId,
          orderId: params.orderId,
          paymentId: params.paymentId,
          signature: params.signature,
          maxAttempts: params.maxAttempts ?? 6,
          intervalMs: params.intervalMs ?? 1500,
          onProgress: (_attempt, _max, msg) => {
            setVerificationMessage(msg);
          },
        });

        switch (outcome.status) {
          case 'confirmed':
            unlockedLocallyRef.current = true;
            if (resume._id) await markResumeUnlockedLocally(resume._id);
            setIsUnlocked(true);
            setIsVerifyingPayment(false);
            await checkEntitlement();
            await downloadResumePdf(resume, pdfUri || undefined);
            return true;

          case 'failed':
          case 'refunded':
            setVerificationStatus('failed');
            setVerificationMessage(outcome.message);
            return false;

          case 'pending':
          default:
            setVerificationStatus('pending');
            setVerificationMessage(outcome.message);
            return false;
        }
      } catch (pollErr: any) {
        console.warn('Payment verification note:', pollErr);
        setVerificationStatus('pending');
        setVerificationMessage(
          'Payment verification is taking a moment to reflect from the Razorpay webhook.'
        );
        return false;
      }
    },
    [checkEntitlement, pdfUri, resume]
  );

  const handleBuyPack = async (packId: string) => {
    const isAuth = await authService.isAuthenticated();
    if (!isAuth) {
      Alert.alert(
        'Sign In Required',
        'Please sign in to securely attach your resume download credits to your PrintPix account.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Sign In', onPress: redirectToLogin },
        ]
      );
      return;
    }

    try {
      setIsPurchasing(true);

      // Save resume on backend in advance and fetch user details concurrently
      const targetId = await ensureBackendResumeId();
      const [user, orderRes] = await Promise.all([
        authService.getUser(),
        resumeApiService.createPaymentOrder(packId, targetId),
      ]);

      const rawOrder = (orderRes.data || orderRes) as any;
      const orderId = rawOrder.orderId || rawOrder.id;

      // Dynamically determine real price from API order or plans data — NO hardcoded amount
      const selectedPlan = (paymentStatus?.plans || []).find((p) => p.id === packId);
      const amount =
        rawOrder.amount ??
        rawOrder.pricePaise ??
        (selectedPlan?.pricePaise || (selectedPlan ? selectedPlan.priceRupees * 100 : 0));

      const keyId =
        rawOrder.keyId ||
        rawOrder.razorpayKeyId ||
        paymentStatus?.keyId ||
        process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID ||
        '';

      if (!orderRes.success || !orderId) {
        if (
          orderRes.message?.includes('Unauthorized') ||
          orderRes.message?.includes('token') ||
          orderRes.message?.includes('Authentication')
        ) {
          Alert.alert(
            'Session Expired',
            'Your session has expired. Please sign in again to complete your purchase.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Sign In', onPress: redirectToLogin },
            ]
          );
          return;
        }
        throw new Error(orderRes.message || rawOrder.error || 'Could not initiate payment order with server');
      }

      await rememberPendingResumePayment(orderId, targetId);

      // 1. Web: run Razorpay Checkout JS directly on page just like web PrintPix
      if (Platform.OS === 'web') {
        const loaded = await loadWebRazorpayScript();
        if (!loaded || !(window as any).Razorpay) {
          throw new Error('Unable to load Razorpay Checkout in browser.');
        }

        const rzp = new (window as any).Razorpay({
          key: keyId,
          amount,
          currency: 'INR',
          name: 'PrintPix',
          description: selectedPlan?.name || 'Resume Download Pack',
          order_id: orderId,
          prefill: {
            name: user?.name || resume.personal?.fullName || '',
            email: user?.email || resume.personal?.email || '',
            contact: (user as any)?.phone || resume.personal?.phone || '',
          },
          theme: { color: '#2563eb' },
          handler: (response: {
            razorpay_order_id?: string;
            razorpay_payment_id?: string;
            razorpay_signature?: string;
          }) => {
            void runCallbackVerification({
              targetId,
              orderId: response.razorpay_order_id || orderId,
              paymentId: response.razorpay_payment_id || '',
              signature: response.razorpay_signature || '',
              maxAttempts: 6,
              intervalMs: 1200,
              initialMessage: 'Verifying Razorpay payment...',
            });
          },
          modal: {
            ondismiss: () => {
              setIsPurchasing(false);
            },
          },
        });
        rzp.open();
        return;
      }

      const returnUrl = 'printpix://payment-success';
      const checkoutUrl = `${buildApiUrl('/api/resumes/payment/checkout-page')}?orderId=${encodeURIComponent(
        orderId
      )}&keyId=${encodeURIComponent(keyId)}&amount=${amount}&name=${encodeURIComponent(
        user?.name || resume.personal?.fullName || ''
      )}&email=${encodeURIComponent(user?.email || resume.personal?.email || '')}&phone=${encodeURIComponent(
        (user as any)?.phone || resume.personal?.phone || ''
      )}&resumeId=${encodeURIComponent(targetId)}&redirect_url=${encodeURIComponent(
        returnUrl
      )}&callback_url=${encodeURIComponent(returnUrl)}&return_url=${encodeURIComponent(
        returnUrl
      )}&redirectUrl=${encodeURIComponent(returnUrl)}&scheme=printpix`;

      // 2. Expo Go: custom scheme printpix:// is not registered by Expo Go, so open
      // checkout in an in-app WebView and intercept the printpix:// redirect directly.
      if (isExpoGo) {
        webViewHandledRef.current = false;
        setWebViewCheckout({
          url: checkoutUrl,
          orderId,
          targetId,
        });
        return;
      }

      // 3. Standalone / Development Build: use native AuthSession / Chrome Custom Tab
      const result = await WebBrowser.openAuthSessionAsync(checkoutUrl, returnUrl);

      // Give Android deep-link intents a brief tick to mount /payment-success or /payment-cancel
      await new Promise((resolve) => setTimeout(resolve, 150));

      if (isPaymentSuccessRouteActive()) {
        return;
      }

      if (consumePaymentCancelledFlag()) {
        return;
      }

      if (result.type === 'success' && result.url) {
        const cb = parsePaymentCallbackParams(result.url);
        if (cb.isCancel) {
          return;
        }
        await runCallbackVerification({
          targetId: cb.resumeId || targetId,
          orderId: cb.orderId || orderId,
          paymentId: cb.paymentId,
          signature: cb.signature,
          maxAttempts: 6,
          intervalMs: 1200,
          initialMessage: 'Verifying Razorpay payment...',
        });
      } else {
        await runCallbackVerification({
          targetId,
          orderId,
          maxAttempts: 6,
          intervalMs: 1500,
          initialMessage: 'Checking payment status with Razorpay...',
        });
      }
    } catch (err: any) {
      console.warn('Payment order error:', err);
      Alert.alert(
        'Payment Notice',
        err.message || 'Payment could not be completed. Please check your network connection and try again.'
      );
    } finally {
      setIsPurchasing(false);
    }
  };

  // Self-Service Manual Verification via centralized switch-case state machine
  const handleManualVerifyAndUnlock = async () => {
    try {
      setIsVerifyingManual(true);
      const targetId = await ensureBackendResumeId();
      const outcome = await verifyAndUnlockResumePayment({
        resumeId: targetId,
        maxAttempts: 2,
        intervalMs: 1000,
      });

      switch (outcome.status) {
        case 'confirmed':
          unlockedLocallyRef.current = true;
          if (resume._id) await markResumeUnlockedLocally(resume._id);
          if (resume.id) await markResumeUnlockedLocally(resume.id);
          setIsUnlocked(true);
          setIsVerifyingPayment(false);
          await checkEntitlement();
          await downloadResumePdf(resume, pdfUri || undefined);
          return;

        case 'failed':
        case 'refunded':
          setIsVerifyingPayment(false);
          Alert.alert('Payment Not Completed', outcome.message);
          return;

        case 'pending':
        default:
          Alert.alert(
            'Payment Still Processing',
            outcome.message ||
              'We have not received Razorpay webhook confirmation yet. Would you like to check again?',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Check Again', onPress: () => handleManualVerifyAndUnlock() },
            ]
          );
          return;
      }
    } catch (err: any) {
      Alert.alert('Verification Error', err.message || 'Failed to check payment status.');
    } finally {
      setIsVerifyingManual(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Navbar Header */}
      <View style={styles.navHeader}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.navTitle}>Export Resume</Text>
        <TouchableOpacity style={styles.doneBtn} onPress={() => router.replace('/resume' as any)}>
          <Text style={styles.doneText}>Done</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {generating ? (
          <View style={styles.centerContainer}>
            <View style={styles.loadingCircle}>
              <ActivityIndicator size="large" color={Colors.primary} />
            </View>
            <Text style={styles.loadingTitle}>Generating your resume...</Text>
            <Text style={styles.loadingSub}>Compiling clean A4 PDF matching your chosen template</Text>
          </View>
        ) : errorMsg ? (
          <View style={styles.centerContainer}>
            <View style={[styles.loadingCircle, { backgroundColor: Colors.errorLight }]}>
              <Ionicons name="alert-circle-outline" size={48} color={Colors.error} />
            </View>
            <Text style={styles.loadingTitle}>Generation Failed</Text>
            <Text style={styles.loadingSub}>{errorMsg}</Text>
            <Button
              title="Try Again"
              onPress={() => setRetryCount((c) => c + 1)}
              style={{ marginTop: Spacing.lg }}
            />
          </View>
        ) : (
          <View style={styles.mainBox}>
            {/* Status Banner */}
            {isUnlockedOrPaid ? (
              <View style={styles.unlockedBanner}>
                <Ionicons name="checkmark-circle" size={22} color={Colors.success} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.unlockedTitle}>
                    {credits > 0 && !isUnlocked
                      ? `${credits} Download Credit${credits > 1 ? 's' : ''} Available`
                      : 'Unlocked Document'}
                  </Text>
                  <Text style={styles.unlockedSub}>
                    {credits > 0 && !isUnlocked
                      ? 'Download ready! Tap below to save your resume PDF to your device.'
                      : 'Unlimited repeat downloads and edits included with your purchase.'}
                  </Text>
                </View>
              </View>
            ) : (
              <View style={styles.lockedBanner}>
                <Ionicons name="lock-closed" size={22} color="#4338ca" />
                <View style={{ flex: 1 }}>
                  <Text style={styles.lockedTitle}>Pay Once, Download & Edit Anytime</Text>
                  <Text style={styles.lockedSub}>
                    Unlock this resume for lifetime unlimited repeat edits and PDF downloads.
                  </Text>
                </View>
              </View>
            )}

            {/* Document Card Preview */}
            <View style={styles.docCard}>
              <View style={styles.docIconCircle}>
                <Ionicons name="document-text" size={36} color={Colors.primary} />
              </View>
              <Text style={styles.docName} numberOfLines={1}>
                {resume.personal.fullName ? `${resume.personal.fullName}'s Resume` : 'My Resume'}
              </Text>
              <Text style={styles.docInfo}>A4 PDF Document • {(resume.templateId || 'classic_ats').replace('_', ' ').toUpperCase()}</Text>
            </View>

            {/* If Unlocked or Paid: Direct Download & Print Actions — HIDE PAYMENT! */}
            {isUnlockedOrPaid ? (
              <View style={styles.actionsContainer}>
                <Button
                  title={
                    actionLoading
                      ? 'Saving...'
                      : !isUnlocked && !isServerUnlocked && credits > 0
                      ? 'Use 1 Credit & Download PDF'
                      : 'Download & Save PDF'
                  }
                  onPress={handleDownload}
                  loading={actionLoading}
                  icon={<Ionicons name="download-outline" size={20} color="#ffffff" />}
                  style={styles.primaryActionBtn}
                />
                <Button
                  title="Print Document"
                  variant="outline"
                  onPress={handlePrint}
                  disabled={actionLoading}
                  icon={<Ionicons name="print-outline" size={20} color={Colors.primary} />}
                  style={styles.secondaryActionBtn}
                />
              </View>
            ) : !isLoggedIn ? (
              <View style={styles.authGateBox}>
                <View style={styles.authGateIconCircle}>
                  <Ionicons name="lock-closed-outline" size={36} color={Colors.primary} />
                </View>
                <Text style={styles.authGateTitle}>Sign In to Download</Text>
                <Text style={styles.authGateSub}>
                  Please sign in or create an account to securely save your resume and unlock downloads.
                </Text>
                <Button
                  title="Sign In / Register"
                  onPress={redirectToLogin}
                  style={{ width: '100%', marginTop: Spacing.md }}
                />
                <Button
                  title="Back to Preview"
                  variant="outline"
                  onPress={() => router.back()}
                  style={{ width: '100%', marginTop: Spacing.sm }}
                />
              </View>
            ) : (
              /* ONLY SHOW PAYMENT PACKS IF USER HAS 0 CREDITS AND IS NOT PAID */
              <View style={styles.paywallContainer}>
                <Text style={styles.pricingTitle}>Choose a download pack:</Text>
                <View style={styles.plansList}>
                  {statusLoading ? (
                    <View style={styles.plansLoadingBox}>
                      <ActivityIndicator size="small" color={Colors.primary} />
                      <Text style={styles.plansLoadingText}>Fetching dynamic plans...</Text>
                    </View>
                  ) : plans.length === 0 ? (
                    <View style={styles.plansEmptyBox}>
                      <Text style={styles.plansEmptyText}>No pricing plans available right now.</Text>
                      <TouchableOpacity onPress={checkEntitlement} style={styles.retryBtn}>
                        <Text style={styles.retryBtnText}>Retry Loading Plans</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    plans.map((pack) => (
                      <TouchableOpacity
                        key={pack.id}
                        style={styles.packCard}
                        onPress={() => handleBuyPack(pack.id)}
                        disabled={isPurchasing}
                      >
                        <View style={{ flex: 1 }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Text style={styles.packName}>{pack.name}</Text>
                            {pack.badge ? (
                              <View style={styles.badgePill}>
                                <Text style={styles.badgeText}>{pack.badge}</Text>
                              </View>
                            ) : null}
                          </View>
                          {pack.tag ? <Text style={styles.packTag}>{pack.tag}</Text> : null}
                          {pack.description ? <Text style={styles.packDesc}>{pack.description}</Text> : null}
                        </View>
                        <View style={styles.packPriceBox}>
                          <Text style={styles.packPriceText}>₹{pack.priceRupees}</Text>
                          <Text style={styles.buyBtnText}>Buy</Text>
                        </View>
                      </TouchableOpacity>
                    ))
                  )}
                </View>

                {/* Fail-Safe Self-Service Verification Card */}
                <View style={styles.recoveryCard}>
                  <View style={styles.recoveryHeaderRow}>
                    <Ionicons name="help-buoy-outline" size={18} color="#4f46e5" />
                    <Text style={styles.recoveryTitle}>Already paid but not showing?</Text>
                  </View>
                  <Text style={styles.recoverySub}>
                    If you already paid, tap below to verify your server status and unlock your download immediately.
                  </Text>
                  <TouchableOpacity
                    style={styles.verifyNowBtn}
                    onPress={handleManualVerifyAndUnlock}
                    disabled={isVerifyingManual || isPurchasing || actionLoading}
                  >
                    {isVerifyingManual ? (
                      <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                      <>
                        <Ionicons name="checkmark-circle-outline" size={18} color="#ffffff" />
                        <Text style={styles.verifyNowBtnText}>I Have Paid • Verify & Download PDF</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Active Verification Feedback Modal */}
      <Modal visible={isVerifyingPayment} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.verifyingCard}>
            <View style={styles.verifyingIconCircle}>
              {verificationStatus === 'polling' ? (
                <ActivityIndicator size="large" color={Colors.primary} />
              ) : verificationStatus === 'failed' ? (
                <Ionicons name="close-circle-outline" size={44} color="#dc2626" />
              ) : (
                <Ionicons name="time-outline" size={44} color="#f59e0b" />
              )}
            </View>
            <Text style={styles.verifyingTitle}>
              {verificationStatus === 'polling'
                ? 'Verifying Payment'
                : verificationStatus === 'failed'
                ? 'Payment Failed'
                : 'Payment Processing'}
            </Text>
            <Text style={styles.verifyingMessage}>{verificationMessage}</Text>
            {verificationStatus === 'polling' ? (
              <>
                <Text style={styles.verifyingHint}>
                  Your PDF download will start automatically once confirmed...
                </Text>
                <TouchableOpacity
                  style={[styles.modalCloseBtn, { marginTop: 14 }]}
                  onPress={() => setIsVerifyingPayment(false)}
                >
                  <Text style={styles.modalCloseBtnText}>Cancel</Text>
                </TouchableOpacity>
              </>
            ) : (
              <View style={styles.modalBtnRow}>
                <TouchableOpacity
                  style={styles.modalRetryBtn}
                  onPress={handleManualVerifyAndUnlock}
                >
                  <Text style={styles.modalRetryBtnText}>Check Status Again</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalCloseBtn}
                  onPress={() => setIsVerifyingPayment(false)}
                >
                  <Text style={styles.modalCloseBtnText}>Close</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>
      {/* Expo Go In-App Checkout WebView Modal */}
      {Platform.OS !== 'web' && webViewCheckout ? (
        <Modal visible animationType="slide" onRequestClose={() => setWebViewCheckout(null)}>
          <SafeAreaView style={{ flex: 1, backgroundColor: '#0f172a' }}>
            <View style={styles.webViewHeader}>
              <Text style={styles.webViewTitle}>PrintPix Secure Checkout</Text>
              <TouchableOpacity
                style={styles.webViewCloseBtn}
                onPress={() => setWebViewCheckout(null)}
              >
                <Ionicons name="close" size={22} color="#ffffff" />
              </TouchableOpacity>
            </View>
            <WebView
              source={{ uri: webViewCheckout.url }}
              originWhitelist={['*']}
              javaScriptEnabled
              domStorageEnabled
              onShouldStartLoadWithRequest={(request) => {
                const reqUrl = request.url || '';
                if (reqUrl.startsWith('printpix://payment-success')) {
                  if (webViewHandledRef.current) return false;
                  webViewHandledRef.current = true;
                  const cb = parsePaymentCallbackParams(reqUrl);
                  const session = webViewCheckout;
                  setWebViewCheckout(null);
                  void runCallbackVerification({
                    targetId: cb.resumeId || session.targetId,
                    orderId: cb.orderId || session.orderId,
                    paymentId: cb.paymentId,
                    signature: cb.signature,
                    maxAttempts: 6,
                    intervalMs: 1200,
                    initialMessage: 'Verifying Razorpay payment...',
                  });
                  return false;
                }
                if (reqUrl.startsWith('printpix://payment-cancel')) {
                  webViewHandledRef.current = true;
                  setWebViewCheckout(null);
                  return false;
                }
                if (UPI_SCHEMES.some((scheme) => reqUrl.toLowerCase().startsWith(scheme))) {
                  Linking.openURL(reqUrl).catch(() => {});
                  return false;
                }
                return true;
              }}
              onNavigationStateChange={(navState) => {
                const navUrl = navState.url || '';
                if (navUrl.startsWith('printpix://payment-success')) {
                  if (webViewHandledRef.current) return;
                  webViewHandledRef.current = true;
                  const cb = parsePaymentCallbackParams(navUrl);
                  const session = webViewCheckout;
                  setWebViewCheckout(null);
                  void runCallbackVerification({
                    targetId: cb.resumeId || session.targetId,
                    orderId: cb.orderId || session.orderId,
                    paymentId: cb.paymentId,
                    signature: cb.signature,
                    maxAttempts: 6,
                    intervalMs: 1200,
                    initialMessage: 'Verifying Razorpay payment...',
                  });
                } else if (navUrl.startsWith('printpix://payment-cancel')) {
                  webViewHandledRef.current = true;
                  setWebViewCheckout(null);
                }
              }}
            />
          </SafeAreaView>
        </Modal>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  navHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backBtn: {
    padding: Spacing.xs,
  },
  navTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  doneBtn: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  doneText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary,
  },
  content: {
    padding: Spacing.md,
  },
  centerContainer: {
    paddingVertical: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#e0e7ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  loadingTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  loadingSub: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    maxWidth: 280,
  },
  mainBox: {
    gap: 16,
  },
  unlockedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#ecfdf5',
    borderWidth: 1,
    borderColor: '#a7f3d0',
    padding: 12,
    borderRadius: BorderRadius.md,
  },
  unlockedTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#065f46',
  },
  unlockedSub: {
    fontSize: 11.5,
    color: '#047857',
    marginTop: 1,
  },
  lockedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#eef2ff',
    borderWidth: 1,
    borderColor: '#c7d2fe',
    padding: 12,
    borderRadius: BorderRadius.md,
  },
  lockedTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#3730a3',
  },
  lockedSub: {
    fontSize: 11.5,
    color: '#4338ca',
    marginTop: 1,
  },
  docCard: {
    backgroundColor: '#ffffff',
    borderRadius: BorderRadius.lg,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    ...Shadows.sm,
  },
  docIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  docName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 2,
  },
  docInfo: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  actionsContainer: {
    gap: 12,
    marginTop: 4,
  },
  primaryActionBtn: {
    width: '100%',
  },
  secondaryActionBtn: {
    width: '100%',
  },
  paywallContainer: {
    gap: 14,
  },
  creditBox: {
    backgroundColor: '#ffffff',
    borderRadius: BorderRadius.md,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    ...Shadows.xs,
  },
  creditHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  creditHeaderText: {
    fontSize: 13,
    color: Colors.text,
  },
  creditSubText: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 16,
  },
  pricingTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
    marginTop: 4,
  },
  plansList: {
    gap: 10,
  },
  packCard: {
    backgroundColor: '#ffffff',
    borderRadius: BorderRadius.md,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    ...Shadows.xs,
  },
  packName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
  badgePill: {
    backgroundColor: '#e0e7ff',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.primary,
  },
  packTag: {
    fontSize: 11,
    color: Colors.primary,
    fontWeight: '600',
    marginTop: 2,
  },
  packDesc: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  packPriceBox: {
    alignItems: 'flex-end',
    marginLeft: 12,
  },
  packPriceText: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
  },
  buyBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primary,
    marginTop: 2,
  },
  recoveryCard: {
    backgroundColor: '#f1f5f9',
    borderRadius: BorderRadius.md,
    padding: 14,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    marginTop: 8,
  },
  recoveryHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  recoveryTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1e293b',
  },
  recoverySub: {
    fontSize: 12,
    color: '#64748b',
    lineHeight: 16,
    marginBottom: 10,
  },
  verifyNowBtn: {
    backgroundColor: '#4f46e5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderRadius: BorderRadius.sm,
  },
  verifyNowBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  authGateBox: {
    backgroundColor: '#ffffff',
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    ...Shadows.sm,
    marginTop: Spacing.md,
  },
  authGateIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  authGateTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 6,
  },
  authGateSub: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: Spacing.sm,
    maxWidth: 260,
  },
  plansLoadingBox: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 8,
  },
  plansLoadingText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  plansEmptyBox: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 12,
  },
  plansEmptyText: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  retryBtn: {
    backgroundColor: Colors.primaryLight || '#e0e7ff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: BorderRadius.sm,
  },
  retryBtnText: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  verifyingCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    ...Shadows.md,
  },
  verifyingIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  verifyingTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 6,
    textAlign: 'center',
  },
  verifyingMessage: {
    fontSize: 13.5,
    color: '#475569',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 10,
  },
  verifyingHint: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 6,
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 16,
  },
  modalRetryBtn: {
    flex: 1,
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  modalRetryBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  modalCloseBtn: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f1f5f9',
    borderRadius: 10,
    alignItems: 'center',
  },
  modalCloseBtnText: {
    color: '#64748b',
    fontSize: 13,
    fontWeight: '700',
  },
  webViewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#0f172a',
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  webViewTitle: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  webViewCloseBtn: {
    padding: 4,
  },
});
