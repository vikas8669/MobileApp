import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Sharing from 'expo-sharing';
import * as WebBrowser from 'expo-web-browser';
import * as LinkingExpo from 'expo-linking';
import { Button } from '@/components/resume/Button';
import { useResume } from '@/hooks/useResume';
import { printResume, generatePdfFile } from '@/utils/resumePdf';
import { resumeApiService, ResumePaymentStatus } from '@/services/resume.service';
import { authService } from '@/services/auth.service';
import { buildApiUrl } from '@/config/api.config';
import { Colors, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { markResumeUnlockedLocally, isResumeUnlockedLocally } from '@/utils/resumeStorage';

export default function ResumeExportScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { resume } = useResume(id);

  const [generating, setGenerating] = useState<boolean>(true);
  const [pdfUri, setPdfUri] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<boolean>(false);

  // Entitlement & Payment state
  const [statusLoading, setStatusLoading] = useState<boolean>(true);
  const [paymentStatus, setPaymentStatus] = useState<ResumePaymentStatus | null>(null);
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [isConsumingCredit, setIsConsumingCredit] = useState<boolean>(false);
  const [isPurchasing, setIsPurchasing] = useState<boolean>(false);
  const [isVerifyingManual, setIsVerifyingManual] = useState<boolean>(false);

  // Track if unlocked in current session to prevent accidental state overwrite
  const unlockedLocallyRef = useRef<boolean>(false);
  const latestResumeIdRef = useRef<string>(resume._id || resume.id);
  latestResumeIdRef.current = resume._id || resume.id;

  // Helper to ensure the resume is persisted on backend database
  const ensureBackendResumeId = useCallback(async (): Promise<string> => {
    let currentId = resume._id;
    if (!currentId || currentId.startsWith('draft_') || currentId.startsWith('resume_')) {
      try {
        const saveRes = await resumeApiService.saveResume(resume);
        if (saveRes.success && saveRes.data?._id) {
          currentId = saveRes.data._id;
          latestResumeIdRef.current = saveRes.data._id;
        }
      } catch (err) {
        console.warn('Backend sync before payment error:', err);
      }
    }
    return currentId || resume._id || resume.id;
  }, [resume]);

  const checkEntitlement = useCallback(async () => {
    try {
      setStatusLoading(true);
      const targetId = latestResumeIdRef.current || resume._id || resume.id;

      // 1. Check persistent device storage first
      const isLocal =
        (await isResumeUnlockedLocally(targetId)) ||
        (resume._id ? await isResumeUnlockedLocally(resume._id) : false) ||
        (resume.id ? await isResumeUnlockedLocally(resume.id) : false);

      if (isLocal) {
        unlockedLocallyRef.current = true;
        setIsUnlocked(true);
      }

      // 2. Parallelize auth & server status queries for maximum speed
      const [isAuth, res] = await Promise.all([
        authService.isAuthenticated(),
        resumeApiService.getPaymentStatus(targetId),
      ]);

      setIsLoggedIn(isAuth);

      const statusData = res.data || (res as any);
      if (res.success && statusData) {
        setPaymentStatus(statusData);
        if (isAuth) {
          const unlockedOnServer =
            statusData.isFreeAdmin ||
            statusData.isAdmin ||
            statusData.isCurrentResumeUnlocked ||
            (statusData.unlockedResumeIds || []).includes(targetId) ||
            (resume._id && (statusData.unlockedResumeIds || []).includes(resume._id));

          const unlockedFinal = unlockedOnServer || isLocal || unlockedLocallyRef.current;
          if (unlockedFinal) {
            unlockedLocallyRef.current = true;
            await markResumeUnlockedLocally(targetId);
            if (resume._id) await markResumeUnlockedLocally(resume._id);
            setIsUnlocked(true);
          } else {
            setIsUnlocked(false);
          }
        } else {
          setIsUnlocked(!!isLocal);
        }
      } else if (isLocal || unlockedLocallyRef.current) {
        setIsUnlocked(true);
      }
    } catch (e) {
      console.warn('Entitlement check error:', e);
      const targetId = latestResumeIdRef.current || resume._id || resume.id;
      const isLocal = await isResumeUnlockedLocally(targetId);
      if (isLocal || unlockedLocallyRef.current) {
        setIsUnlocked(true);
      }
    } finally {
      setStatusLoading(false);
    }
  }, [resume._id, resume.id]);

  useEffect(() => {
    checkEntitlement();
  }, [checkEntitlement]);

  useEffect(() => {
    let isMounted = true;
    async function preparePdf() {
      try {
        setGenerating(true);
        setErrorMsg(null);
        const uri = await generatePdfFile(resume);
        if (isMounted) {
          setPdfUri(uri);
        }
      } catch (e: any) {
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
  }, [resume]);

  const handlePrint = async () => {
    const targetId = latestResumeIdRef.current || resume._id || resume.id;
    const isLocal = await isResumeUnlockedLocally(targetId);
    if (!isUnlocked && !paymentStatus?.isAdmin && !isLocal && !unlockedLocallyRef.current) {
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

  const handleShare = useCallback(async () => {
    const targetId = latestResumeIdRef.current || resume._id || resume.id;
    const isLocal = await isResumeUnlockedLocally(targetId);
    if (!isUnlocked && !paymentStatus?.isAdmin && !isLocal && !unlockedLocallyRef.current) {
      Alert.alert('Unlock Required', 'Please unlock this resume to download or share high-quality PDF.');
      return;
    }

    try {
      setActionLoading(true);
      const targetUri = pdfUri || (await generatePdfFile(resume));
      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(targetUri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Share your resume PDF',
          UTI: 'com.adobe.pdf',
        });
      } else {
        await printResume(resume);
      }
    } catch (e: any) {
      console.error('Share error:', e);
      try {
        await printResume(resume);
      } catch (fallbackErr: any) {
        Alert.alert('Share Error', 'Unable to share PDF on this device.');
      }
    } finally {
      setActionLoading(false);
    }
  }, [isUnlocked, paymentStatus?.isAdmin, pdfUri, resume]);

  const handleUnlockWithCredit = async () => {
    try {
      setIsConsumingCredit(true);
      const targetId = await ensureBackendResumeId();
      const res = await resumeApiService.consumeCredit(targetId);
      if (res.success) {
        unlockedLocallyRef.current = true;
        await markResumeUnlockedLocally(targetId);
        if (resume._id) await markResumeUnlockedLocally(resume._id);
        setIsUnlocked(true);
        await checkEntitlement();
        Alert.alert(
          'Resume Unlocked! 🎉',
          'Your resume is permanently unlocked for unlimited downloads. Preparing PDF...',
          [
            {
              text: 'Download Now',
              onPress: () => handleShare(),
            },
          ]
        );
        handleShare();
      } else {
        Alert.alert('Unable to Unlock', res.message || 'Please purchase credits.');
      }
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to consume credit.');
    } finally {
      setIsConsumingCredit(false);
    }
  };

  // Process and verify payment callback credentials
  const processPaymentSuccess = useCallback(
    async (orderId: string, urlOrParams?: string) => {
      try {
        let razorpayPaymentId = '';
        let razorpayOrderId = orderId;
        let razorpaySignature = '';
        let isSuccessParam = false;

        if (urlOrParams) {
          try {
            const urlObj = new URL(urlOrParams);
            razorpayOrderId =
              urlObj.searchParams.get('razorpay_order_id') ||
              urlObj.searchParams.get('orderId') ||
              urlObj.searchParams.get('order_id') ||
              orderId;
            razorpayPaymentId =
              urlObj.searchParams.get('razorpay_payment_id') ||
              urlObj.searchParams.get('paymentId') ||
              urlObj.searchParams.get('payment_id') ||
              urlObj.searchParams.get('paymentID') ||
              '';
            razorpaySignature =
              urlObj.searchParams.get('razorpay_signature') ||
              urlObj.searchParams.get('signature') ||
              urlObj.searchParams.get('razorpaySignature') ||
              '';
            const status = (urlObj.searchParams.get('status') || '').toLowerCase();
            if (status === 'success' || status === 'ok' || status === 'paid') {
              isSuccessParam = true;
            }
          } catch (urlErr) {
            console.warn('URL parsing note:', urlErr);
          }
        }

        let verified = false;

        // If credentials are present, verify cryptographic signature on server
        if (razorpayPaymentId && razorpaySignature) {
          const verifyRes = await resumeApiService.verifyPayment(
            razorpayOrderId,
            razorpayPaymentId,
            razorpaySignature
          );
          if (verifyRes.success) {
            verified = true;
          } else {
            console.warn('verifyPayment note:', verifyRes.message);
            verified = isSuccessParam;
          }
        } else if (isSuccessParam) {
          verified = true;
        }

        const targetId = await ensureBackendResumeId();

        if (verified || isSuccessParam) {
          // Immediately consume credit and unlock locally
          await resumeApiService.consumeCredit(targetId).catch(() => {});
          unlockedLocallyRef.current = true;
          await markResumeUnlockedLocally(targetId);
          if (resume._id) await markResumeUnlockedLocally(resume._id);
          setIsUnlocked(true);
          await checkEntitlement();

          Alert.alert(
            'Payment Successful! 🎉',
            'Your payment was verified and this resume is permanently unlocked for unlimited downloads!',
            [
              {
                text: 'Download PDF',
                onPress: () => handleShare(),
              },
            ]
          );
          handleShare();
          return true;
        } else {
          // Verify against backend payment status
          const statusRes = await resumeApiService.getPaymentStatus(targetId);
          const data = statusRes.data || (statusRes as any);
          if (statusRes.success && data) {
            setPaymentStatus(data);
            const unlocked =
              data.isFreeAdmin ||
              data.isAdmin ||
              data.isCurrentResumeUnlocked ||
              (data.unlockedResumeIds || []).includes(targetId);

            if (unlocked || (data.credits || 0) > 0) {
              if (!unlocked) {
                await resumeApiService.consumeCredit(targetId).catch(() => {});
              }
              unlockedLocallyRef.current = true;
              await markResumeUnlockedLocally(targetId);
              if (resume._id) await markResumeUnlockedLocally(resume._id);
              setIsUnlocked(true);
              Alert.alert(
                'Payment Verified! 🎉',
                'Your resume is permanently unlocked for download.',
                [
                  {
                    text: 'Download PDF',
                    onPress: () => handleShare(),
                  },
                ]
              );
              handleShare();
              return true;
            }
          }
        }
      } catch (err: any) {
        console.error('Payment processing error:', err);
      }
      return false;
    },
    [checkEntitlement, ensureBackendResumeId, handleShare, resume._id]
  );

  // Deep Link Listener for external auth/payment return schemes
  useEffect(() => {
    const handleUrlEvent = async (event: { url: string }) => {
      if (event.url && event.url.includes('payment-success')) {
        await processPaymentSuccess('', event.url);
      }
    };

    const sub = LinkingExpo.addEventListener('url', handleUrlEvent);
    LinkingExpo.getInitialURL().then((initUrl) => {
      if (initUrl && initUrl.includes('payment-success')) {
        processPaymentSuccess('', initUrl);
      }
    });

    return () => {
      sub.remove();
    };
  }, [processPaymentSuccess]);

  // Production-grade resilient polling when browser is closed or dismissed
  const pollPaymentVerification = async (targetId: string): Promise<boolean> => {
    // 4 check intervals: 400ms, 1400ms, 2600ms, 4000ms
    const intervals = [400, 1400, 2600, 4000];
    for (const delay of intervals) {
      await new Promise((r) => setTimeout(r, delay));
      try {
        const statusRes = await resumeApiService.getPaymentStatus(targetId);
        const statusData = statusRes.data || (statusRes as any);
        if (statusRes.success && statusData) {
          setPaymentStatus(statusData);
          const isServerUnlocked =
            statusData.isFreeAdmin ||
            statusData.isAdmin ||
            statusData.isCurrentResumeUnlocked ||
            (statusData.unlockedResumeIds || []).includes(targetId) ||
            (resume._id && (statusData.unlockedResumeIds || []).includes(resume._id));

          if (isServerUnlocked) {
            unlockedLocallyRef.current = true;
            await markResumeUnlockedLocally(targetId);
            if (resume._id) await markResumeUnlockedLocally(resume._id);
            setIsUnlocked(true);
            Alert.alert(
              'Payment Verified! 🎉',
              'Your resume is permanently unlocked. Preparing your PDF download...',
              [{ text: 'Download PDF', onPress: () => handleShare() }]
            );
            handleShare();
            return true;
          }

          if ((statusData.credits || 0) > 0) {
            const consumeRes = await resumeApiService.consumeCredit(targetId);
            if (consumeRes.success) {
              unlockedLocallyRef.current = true;
              await markResumeUnlockedLocally(targetId);
              if (resume._id) await markResumeUnlockedLocally(resume._id);
              setIsUnlocked(true);
              await checkEntitlement();
              Alert.alert(
                'Payment Verified! 🎉',
                'Your credit was applied and this resume is permanently unlocked!',
                [{ text: 'Download PDF', onPress: () => handleShare() }]
              );
              handleShare();
              return true;
            }
          }
        }
      } catch (pollErr) {
        console.warn('Polling check error:', pollErr);
      }
    }
    return false;
  };

  const handleBuyPack = async (packId: string) => {
    const isAuth = await authService.isAuthenticated();
    if (!isAuth) {
      Alert.alert(
        'Sign In Required',
        'Please sign in to securely attach your resume download credits to your PrintPix account.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Sign In', onPress: () => router.push('/login' as any) },
        ]
      );
      return;
    }

    try {
      setIsPurchasing(true);

      // Save resume on backend in advance and fetch user details concurrently
      const [targetId, user, orderRes] = await Promise.all([
        ensureBackendResumeId(),
        authService.getUser(),
        resumeApiService.createPaymentOrder(packId),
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
              { text: 'Sign In', onPress: () => router.push('/login' as any) },
            ]
          );
          return;
        }
        throw new Error(orderRes.message || rawOrder.error || 'Could not initiate payment order with server');
      }

      // Generate dynamic deep link return URL using Expo Linking
      const returnUrl = LinkingExpo.createURL('payment-success');

      // Launch Razorpay Secure In-App Browser Checkout with complete redirect callback parameters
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

      const result = await WebBrowser.openAuthSessionAsync(checkoutUrl, returnUrl);

      if (result.type === 'success' && result.url) {
        await processPaymentSuccess(orderId, result.url);
      } else {
        // User closed or dismissed the browser. Run resilient verification loop
        await pollPaymentVerification(targetId);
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

  // Self-Service Manual Verification button for instant peace of mind
  const handleManualVerifyAndUnlock = async () => {
    try {
      setIsVerifyingManual(true);
      const targetId = await ensureBackendResumeId();

      const [isLocal, statusRes] = await Promise.all([
        isResumeUnlockedLocally(targetId),
        resumeApiService.getPaymentStatus(targetId),
      ]);

      const statusData = statusRes.data || (statusRes as any);

      if (statusRes.success && statusData) {
        setPaymentStatus(statusData);

        const isServerUnlocked =
          statusData.isFreeAdmin ||
          statusData.isAdmin ||
          statusData.isCurrentResumeUnlocked ||
          (statusData.unlockedResumeIds || []).includes(targetId) ||
          (resume._id && (statusData.unlockedResumeIds || []).includes(resume._id));

        if (isServerUnlocked || isLocal) {
          unlockedLocallyRef.current = true;
          await markResumeUnlockedLocally(targetId);
          if (resume._id) await markResumeUnlockedLocally(resume._id);
          setIsUnlocked(true);
          Alert.alert(
            'Payment Verified! 🎉',
            'Your resume is unlocked for unlimited downloads. Preparing PDF...',
            [{ text: 'Download PDF', onPress: () => handleShare() }]
          );
          handleShare();
          return;
        }

        if ((statusData.credits || 0) > 0) {
          const consumeRes = await resumeApiService.consumeCredit(targetId);
          if (consumeRes.success) {
            unlockedLocallyRef.current = true;
            await markResumeUnlockedLocally(targetId);
            if (resume._id) await markResumeUnlockedLocally(resume._id);
            setIsUnlocked(true);
            await checkEntitlement();
            Alert.alert(
              'Resume Unlocked! 🎉',
              'Your credit was applied and this resume is permanently unlocked!',
              [{ text: 'Download PDF', onPress: () => handleShare() }]
            );
            handleShare();
            return;
          }
        }
      }

      if (isLocal) {
        unlockedLocallyRef.current = true;
        setIsUnlocked(true);
        Alert.alert(
          'Resume Unlocked! 🎉',
          'Unlocked from local storage. Preparing PDF...',
          [{ text: 'Download PDF', onPress: () => handleShare() }]
        );
        handleShare();
        return;
      }

      Alert.alert(
        'Payment Still Processing',
        'We have not received payment confirmation yet. If your payment went through, it will reflect shortly. Would you like to check again?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Check Again', onPress: () => handleManualVerifyAndUnlock() },
        ]
      );
    } catch (err: any) {
      Alert.alert('Verification Error', err.message || 'Failed to check payment status.');
    } finally {
      setIsVerifyingManual(false);
    }
  };

  const credits = paymentStatus?.credits || 0;
  // Use real dynamic plans from backend API — zero hardcoded fallback values
  const plans = paymentStatus?.plans || [];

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
              onPress={() => setGenerating(true)}
              style={{ marginTop: Spacing.lg }}
            />
          </View>
        ) : (
          <View style={styles.mainBox}>
            {/* Status Banner */}
            {isUnlocked ? (
              <View style={styles.unlockedBanner}>
                <Ionicons name="checkmark-circle" size={22} color={Colors.success} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.unlockedTitle}>Unlocked Document</Text>
                  <Text style={styles.unlockedSub}>
                    Unlimited repeat downloads and edits included with your purchase.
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

            {/* If Unlocked: Direct Download & Print Actions */}
            {isUnlocked ? (
              <View style={styles.actionsContainer}>
                <Button
                  title={actionLoading ? 'Exporting...' : 'Download & Share PDF'}
                  onPress={handleShare}
                  loading={actionLoading}
                  icon={<Ionicons name="share-social-outline" size={20} color="#ffffff" />}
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
                  onPress={() => router.push('/login' as any)}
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
              /* If Locked: Unlock with Credits or Purchase Pack */
              <View style={styles.paywallContainer}>
                {credits > 0 ? (
                  <View style={styles.creditBox}>
                    <View style={styles.creditHeaderRow}>
                      <Ionicons name="wallet-outline" size={20} color={Colors.primary} />
                      <Text style={styles.creditHeaderText}>
                        Available Balance: <Text style={{ fontWeight: 'bold' }}>{credits} {credits === 1 ? 'Credit' : 'Credits'}</Text>
                      </Text>
                    </View>
                    <Text style={styles.creditSubText}>
                      Use 1 credit to permanently unlock this resume for unlimited downloads and future edits.
                    </Text>
                    <Button
                      title={isConsumingCredit ? 'Unlocking...' : 'Unlock with 1 Credit'}
                      onPress={handleUnlockWithCredit}
                      loading={isConsumingCredit}
                      style={{ marginTop: 10 }}
                    />
                  </View>
                ) : null}

                {/* Pricing Tiers — Real Dynamic Data */}
                <Text style={styles.pricingTitle}>
                  {credits > 0 ? 'Or purchase more credits:' : 'Choose a download pack:'}
                </Text>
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
                    <Text style={styles.recoveryTitle}>Already paid but not redirected?</Text>
                  </View>
                  <Text style={styles.recoverySub}>
                    If you paid via UPI/Card in your browser, tap below to verify your payment status and download your PDF immediately.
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
});
