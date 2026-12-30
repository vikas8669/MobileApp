import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { GoogleIcon } from '@/components/common/GoogleIcon';
import { useKeyboardState } from '@/hooks/useKeyboardState';
import { authService } from '@/services/auth.service';
import { googleAuthService } from '@/services/googleAuth.service';

export default function LoginScreen() {
  const router = useRouter();
  const { redirectTo } = useLocalSearchParams<{ redirectTo?: string }>();

  const markOnboardingDone = async () => {
    try {
      if (Platform.OS === 'web') {
        localStorage.setItem('onboarding_completed', 'true');
      } else {
        await SecureStore.setItemAsync('onboarding_completed', 'true');
      }
    } catch {}
  };

  const finishAuthentication = async () => {
    await markOnboardingDone();
    if (redirectTo && redirectTo.startsWith('/')) {
      router.replace(redirectTo as any);
      return;
    }
    if (router.canGoBack()) router.back();
    else router.replace('/(tap)');
  };

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);
  const scrollRef = useRef<ScrollView>(null);
  const { keyboardVisible } = useKeyboardState();

  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [googleName, setGoogleName] = useState('');
  const [googleEmail, setGoogleEmail] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const [isLoading, setIsLoading] = useState(false);
  const [retryAttempt, setRetryAttempt] = useState(0);

  const validateForm = () => {
    const errs: { email?: string; password?: string } = {};

    if (!email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errs.email = 'Please enter a valid email address.';
    }

    if (!password) {
      errs.password = 'Password is required.';
    } else if (password.length < 6) {
      errs.password = 'Password must be at least 6 characters.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleLogin = async (retryCount = 0) => {
    if (!validateForm() && retryCount === 0) return;

    setIsLoading(true);
    setRetryAttempt(retryCount);

    try {
      const res = await authService.login(email.trim(), password);

      if (res.success) {
        await SecureStore.setItemAsync('login_type', 'manual');
        setIsLoading(false);
        Alert.alert('Welcome Back!', 'Logged in successfully.');
        finishAuthentication();
      } else {
        if (retryCount < 1) {
          setTimeout(() => {
            handleLogin(retryCount + 1);
          }, 800);
        } else {
          setIsLoading(false);
          Alert.alert(
            'Login Failed',
            res.message || 'Invalid credentials or connection error.'
          );
        }
      }
    } catch (err: any) {
      setIsLoading(false);
      Alert.alert(
        'Login Error',
        err.message || 'Network request failed. Please check connection.'
      );
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);

    try {
      const res = await googleAuthService.promptGoogleLogin();
      if (res.success && res.user) {
        setIsLoading(false);
        Alert.alert(
          'Google Sign-In Success',
          `Logged in as ${res.user.name} (${res.user.email}).`
        );
        finishAuthentication();
        return;
      }

      setIsLoading(false);
      Alert.alert(
        'Google Sign-In',
        res.error ||
          'Google Play Services is unavailable here. Would you like to sign in with your Google email?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Enter Google Email',
            onPress: () => setShowGoogleModal(true),
          },
        ]
      );
    } catch {
      setIsLoading(false);
      setShowGoogleModal(true);
    }
  };

  const handleConfirmGoogleUser = async () => {
    if (!googleEmail.trim()) {
      Alert.alert('Missing Email', 'Please enter your Google account email.');
      return;
    }
    setIsLoading(true);
    setShowGoogleModal(false);
    try {
      const user = await googleAuthService.setRealGoogleUser({
        name: googleName.trim() || googleEmail.split('@')[0],
        email: googleEmail.trim(),
      });
      setIsLoading(false);
      Alert.alert('Welcome Back!', `Signed in as ${user.name} (${user.email}).`);
      finishAuthentication();
    } catch (e: any) {
      setIsLoading(false);
      Alert.alert(
        'Sign-In Error',
        e.message || 'Failed to sign in with Google account.'
      );
    }
  };

  const handleSkip = () => {
    Alert.alert(
      'Guest Mode',
      'Continuing in Guest Mode. You can sign in anytime from Profile.',
      [
        {
          text: 'Continue to Studio',
          onPress: () => router.replace('/(tap)'),
        },
      ]
    );
  };

  const getInputBorderColor = (field: 'email' | 'password') => {
    if (errors[field]) return '#ef4444';
    if (focusedInput === field) return '#4f46e5';
    return '#e2e8f0';
  };

  const getInputBgColor = (field: 'email' | 'password') => {
    if (errors[field]) return '#fef2f2';
    if (focusedInput === field) return '#ffffff';
    return '#f8fafc';
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f8fafc' }}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="dark-content" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: keyboardVisible ? 'flex-start' : 'center',
            paddingHorizontal: 20,
            paddingTop: keyboardVisible ? 16 : 28,
            paddingBottom: keyboardVisible ? 44 : 28,
          }}
          automaticallyAdjustKeyboardInsets
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <View style={{ width: '100%', maxWidth: 420, alignSelf: 'center' }}>
            {/* Brand Header */}
            <View style={{ alignItems: 'center', marginBottom: 22 }}>
              <View
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: 16,
                  backgroundColor: '#eef2ff',
                  borderWidth: 1,
                  borderColor: '#c7d2fe',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 12,
                }}
              >
                <Ionicons name="sparkles" size={26} color="#4f46e5" />
              </View>

              <Text
                style={{
                  fontSize: 24,
                  fontWeight: '800',
                  color: '#0f172a',
                  letterSpacing: -0.5,
                  textAlign: 'center',
                }}
              >
                Welcome back
              </Text>
              <Text
                style={{
                  fontSize: 13.5,
                  fontWeight: '500',
                  color: '#64748b',
                  textAlign: 'center',
                  marginTop: 4,
                }}
              >
                Sign in to sync your passport sheets, resumes & history
              </Text>
            </View>

            {/* Main Elevated Auth Card */}
            <View
              style={{
                backgroundColor: '#ffffff',
                borderRadius: 22,
                padding: 20,
                borderWidth: 1,
                borderColor: '#e2e8f0',
                shadowColor: '#0f172a',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.05,
                shadowRadius: 12,
                elevation: 3,
              }}
            >
              {/* Google Sign-In Button */}
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleGoogleLogin}
                disabled={isLoading}
                style={{
                  height: 48,
                  backgroundColor: '#ffffff',
                  borderWidth: 1,
                  borderColor: '#e2e8f0',
                  borderRadius: 14,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                }}
              >
                <GoogleIcon size={18} />
                <Text style={{ fontSize: 14, fontWeight: '700', color: '#0f172a' }}>
                  Continue with Google
                </Text>
              </TouchableOpacity>

              {/* Divider */}
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginVertical: 18,
                  gap: 12,
                }}
              >
                <View style={{ flex: 1, height: 1, backgroundColor: '#e2e8f0' }} />
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '700',
                    color: '#94a3b8',
                    textTransform: 'uppercase',
                    letterSpacing: 0.8,
                  }}
                >
                  or sign in with email
                </Text>
                <View style={{ flex: 1, height: 1, backgroundColor: '#e2e8f0' }} />
              </View>

              {/* Email Field */}
              <View style={{ marginBottom: 14 }}>
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '700',
                    color: '#334155',
                    marginBottom: 6,
                  }}
                >
                  Email Address
                </Text>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    height: 48,
                    paddingHorizontal: 14,
                    borderRadius: 12,
                    borderWidth: 1.5,
                    borderColor: getInputBorderColor('email'),
                    backgroundColor: getInputBgColor('email'),
                  }}
                >
                  <Ionicons
                    name="mail-outline"
                    size={18}
                    color={
                      errors.email
                        ? '#ef4444'
                        : focusedInput === 'email'
                        ? '#4f46e5'
                        : '#64748b'
                    }
                    style={{ marginRight: 10 }}
                  />
                  <TextInput
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    placeholder="you@example.com"
                    placeholderTextColor="#94a3b8"
                    value={email}
                    onFocus={() => setFocusedInput('email')}
                    onBlur={() => setFocusedInput(null)}
                    onChangeText={(val) => {
                      setEmail(val);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    style={{
                      flex: 1,
                      color: '#0f172a',
                      fontSize: 14,
                      fontWeight: '600',
                      padding: 0,
                    }}
                  />
                </View>
                {errors.email ? (
                  <Text style={{ fontSize: 11.5, color: '#dc2626', fontWeight: '600', marginTop: 5 }}>
                    {errors.email}
                  </Text>
                ) : null}
              </View>

              {/* Password Field */}
              <View style={{ marginBottom: 16 }}>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 6,
                  }}
                >
                  <Text style={{ fontSize: 12, fontWeight: '700', color: '#334155' }}>
                    Password
                  </Text>
                  <TouchableOpacity
                    onPress={() =>
                      Alert.alert('Coming Soon', 'Forgot Password feature is coming soon!')
                    }
                  >
                    <Text style={{ fontSize: 12, fontWeight: '700', color: '#4f46e5' }}>
                      Forgot Password?
                    </Text>
                  </TouchableOpacity>
                </View>

                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    height: 48,
                    paddingHorizontal: 14,
                    borderRadius: 12,
                    borderWidth: 1.5,
                    borderColor: getInputBorderColor('password'),
                    backgroundColor: getInputBgColor('password'),
                  }}
                >
                  <Ionicons
                    name="lock-closed-outline"
                    size={18}
                    color={
                      errors.password
                        ? '#ef4444'
                        : focusedInput === 'password'
                        ? '#4f46e5'
                        : '#64748b'
                    }
                    style={{ marginRight: 10 }}
                  />
                  <TextInput
                    secureTextEntry={!showPassword}
                    placeholder="Enter your password"
                    placeholderTextColor="#94a3b8"
                    value={password}
                    onFocus={() => setFocusedInput('password')}
                    onBlur={() => setFocusedInput(null)}
                    onChangeText={(val) => {
                      setPassword(val);
                      if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                    }}
                    style={{
                      flex: 1,
                      color: '#0f172a',
                      fontSize: 14,
                      fontWeight: '600',
                      padding: 0,
                    }}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    hitSlop={8}
                  >
                    <Ionicons
                      name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={19}
                      color={focusedInput === 'password' ? '#4f46e5' : '#64748b'}
                    />
                  </TouchableOpacity>
                </View>
                {errors.password ? (
                  <Text style={{ fontSize: 11.5, color: '#dc2626', fontWeight: '600', marginTop: 5 }}>
                    {errors.password}
                  </Text>
                ) : null}
              </View>

              {/* Retry Notice */}
              {isLoading && retryAttempt > 0 ? (
                <View
                  style={{
                    backgroundColor: '#eef2ff',
                    borderWidth: 1,
                    borderColor: '#c7d2fe',
                    padding: 10,
                    borderRadius: 12,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 14,
                  }}
                >
                  <ActivityIndicator size="small" color="#4f46e5" />
                  <Text style={{ fontSize: 12, fontWeight: '700', color: '#4338ca' }}>
                    Reconnecting (Attempt {retryAttempt + 1}/2)...
                  </Text>
                </View>
              ) : null}

              {/* Sign In CTA */}
              <TouchableOpacity
                activeOpacity={0.88}
                onPress={() => handleLogin(0)}
                disabled={isLoading}
                style={{
                  height: 50,
                  backgroundColor: '#4f46e5',
                  borderRadius: 14,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  shadowColor: '#4f46e5',
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.22,
                  shadowRadius: 8,
                  elevation: 3,
                }}
              >
                {isLoading ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <>
                    <Text style={{ color: '#ffffff', fontSize: 15, fontWeight: '700' }}>
                      Sign In
                    </Text>
                    <Ionicons name="arrow-forward" size={17} color="#ffffff" />
                  </>
                )}
              </TouchableOpacity>
            </View>

            {/* Footer */}
            <View style={{ alignItems: 'center', marginTop: 20, gap: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <Text style={{ fontSize: 13, color: '#64748b', fontWeight: '500' }}>
                  Don&apos;t have an account?
                </Text>
                <TouchableOpacity
                  onPress={() =>
                    router.push({
                      pathname: '/signup',
                      params: redirectTo ? { redirectTo } : {},
                    })
                  }
                >
                  <Text style={{ fontSize: 13, fontWeight: '700', color: '#4f46e5' }}>
                    Create Account
                  </Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleSkip}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 9,
                  borderRadius: 999,
                  backgroundColor: '#ffffff',
                  borderWidth: 1,
                  borderColor: '#e2e8f0',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Text style={{ fontSize: 12.5, fontWeight: '600', color: '#475569' }}>
                  Continue as Guest
                </Text>
                <Ionicons name="arrow-forward" size={13} color="#64748b" />
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Google Account Entry Modal */}
      <Modal visible={showGoogleModal} transparent animationType="fade">
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(15,23,42,0.55)',
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 20,
          }}
        >
          <View
            style={{
              backgroundColor: '#ffffff',
              borderRadius: 22,
              padding: 22,
              width: '100%',
              maxWidth: 380,
              borderWidth: 1,
              borderColor: '#e2e8f0',
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 6,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <GoogleIcon size={20} />
                <Text style={{ fontSize: 16, fontWeight: '800', color: '#0f172a' }}>
                  Google Account
                </Text>
              </View>
              <TouchableOpacity onPress={() => setShowGoogleModal(false)}>
                <Ionicons name="close" size={20} color="#64748b" />
              </TouchableOpacity>
            </View>

            <Text style={{ fontSize: 12.5, color: '#64748b', marginBottom: 16, lineHeight: 18 }}>
              Enter your Google display name and email to continue.
            </Text>

            <Text style={{ fontSize: 12, fontWeight: '700', color: '#334155', marginBottom: 6 }}>
              Display Name
            </Text>
            <TextInput
              value={googleName}
              onChangeText={setGoogleName}
              placeholder="e.g. Vikas Yadav"
              placeholderTextColor="#94a3b8"
              style={{
                backgroundColor: '#f8fafc',
                paddingHorizontal: 14,
                height: 46,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: '#e2e8f0',
                fontSize: 14,
                fontWeight: '600',
                color: '#0f172a',
                marginBottom: 12,
              }}
            />

            <Text style={{ fontSize: 12, fontWeight: '700', color: '#334155', marginBottom: 6 }}>
              Google Email Address
            </Text>
            <TextInput
              keyboardType="email-address"
              autoCapitalize="none"
              value={googleEmail}
              onChangeText={setGoogleEmail}
              placeholder="name@gmail.com"
              placeholderTextColor="#94a3b8"
              style={{
                backgroundColor: '#f8fafc',
                paddingHorizontal: 14,
                height: 46,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: '#e2e8f0',
                fontSize: 14,
                fontWeight: '600',
                color: '#0f172a',
                marginBottom: 18,
              }}
            />

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity
                onPress={() => setShowGoogleModal(false)}
                style={{
                  flex: 1,
                  height: 46,
                  borderRadius: 12,
                  backgroundColor: '#f1f5f9',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ fontSize: 13.5, fontWeight: '700', color: '#334155' }}>
                  Cancel
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleConfirmGoogleUser}
                style={{
                  flex: 1,
                  height: 46,
                  borderRadius: 12,
                  backgroundColor: '#4f46e5',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ fontSize: 13.5, fontWeight: '700', color: '#ffffff' }}>
                  Continue
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
