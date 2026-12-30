import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  Switch,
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

const USE_CASES: {
  name: string;
  desc: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  {
    name: 'Exam & Govt Presets',
    desc: 'SSC, UPSC, IBPS & Railway photo specs',
    icon: 'shield-checkmark-outline',
  },
  {
    name: 'Passport & Visa Studio',
    desc: 'India, US, Schengen & multi-copy A4 sheets',
    icon: 'card-outline',
  },
  {
    name: 'Signatures & Thumb',
    desc: 'Exact 140×60 / 300×80 KB resizing',
    icon: 'create-outline',
  },
  {
    name: 'Social Media DP & Web',
    desc: 'Square 1:1 and circular profile avatars',
    icon: 'person-circle-outline',
  },
];

export default function SignupScreen() {
  const router = useRouter();
  const { redirectTo } = useLocalSearchParams<{ redirectTo?: string }>();

  const finishAuthentication = () => {
    if (redirectTo && redirectTo.startsWith('/')) {
      router.replace(redirectTo as any);
      return;
    }
    router.replace('/(tap)');
  };

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);
  const scrollRef = useRef<ScrollView>(null);
  const { keyboardVisible } = useKeyboardState();

  const scrollLowerFieldIntoView = () => {
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 150);
  };

  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [googleName, setGoogleName] = useState('');
  const [googleEmail, setGoogleEmail] = useState('');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState<string>('Exam & Govt Presets');
  const [autoRemoveBg, setAutoRemoveBg] = useState<boolean>(true);
  const [preferredFormat, setPreferredFormat] = useState<'jpeg' | 'png' | 'webp'>('jpeg');

  const [errors, setErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [retryAttempt, setRetryAttempt] = useState(0);

  const hasMinLength = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  const strengthScore =
    (hasMinLength ? 1 : 0) +
    (hasUpper ? 1 : 0) +
    (hasNumber ? 1 : 0) +
    (hasSpecial ? 1 : 0);

  const getStrengthMeta = () => {
    if (!password) return { label: '', barColor: '#e2e8f0', textColor: '#64748b' };
    if (strengthScore <= 1) return { label: 'Weak', barColor: '#ef4444', textColor: '#dc2626' };
    if (strengthScore <= 3) return { label: 'Fair', barColor: '#f59e0b', textColor: '#d97706' };
    return { label: 'Strong', barColor: '#10b981', textColor: '#059669' };
  };

  const validateStep1 = () => {
    const errs: {
      fullName?: string;
      email?: string;
      password?: string;
      confirmPassword?: string;
    } = {};

    if (!fullName.trim()) {
      errs.fullName = 'Full Name is required.';
    }
    if (!email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!password) {
      errs.password = 'Password is required.';
    } else if (password.length < 8) {
      errs.password = 'Password must be at least 8 characters long.';
    }
    if (!confirmPassword) {
      errs.confirmPassword = 'Please confirm your password.';
    } else if (confirmPassword !== password) {
      errs.confirmPassword = 'Passwords do not match.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleFinalCreateAccount = async (retryCount = 0) => {
    setIsLoading(true);
    setRetryAttempt(retryCount);

    try {
      const res = await authService.signup(fullName.trim(), email.trim(), password);

      if (res.success) {
        await SecureStore.setItemAsync('onboarding_completed', 'true');
        await SecureStore.setItemAsync('login_type', 'manual');

        setIsLoading(false);
        Alert.alert('Account Created!', 'Welcome to PrintPix Studio.');
        finishAuthentication();
      } else {
        if (retryCount < 1) {
          setTimeout(() => {
            handleFinalCreateAccount(retryCount + 1);
          }, 800);
        } else {
          setIsLoading(false);
          Alert.alert(
            'Signup Failed',
            res.message || 'Could not register account. Email may already be in use.'
          );
        }
      }
    } catch (err: any) {
      setIsLoading(false);
      Alert.alert(
        'Signup Error',
        err.message || 'Failed to create account. Please check connection.'
      );
    }
  };

  const handleGoogleSignup = async () => {
    setIsLoading(true);

    try {
      const res = await googleAuthService.promptGoogleLogin();
      if (res.success && res.user) {
        setIsLoading(false);
        Alert.alert(
          'Google Account Linked',
          `Account linked as ${res.user.name} (${res.user.email}).`
        );
        finishAuthentication();
        return;
      }

      setIsLoading(false);
      Alert.alert(
        'Google Sign-Up',
        res.error ||
          'Google Play Services is unavailable here. Would you like to sign up with your Google email?',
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
      Alert.alert('Account Created!', `Welcome to PrintPix Studio, ${user.name}!`);
      finishAuthentication();
    } catch (e: any) {
      setIsLoading(false);
      Alert.alert(
        'Sign-Up Error',
        e.message || 'Failed to sign up with Google account.'
      );
    }
  };

  const strength = getStrengthMeta();
  const stepTitle =
    step === 1
      ? 'Account Details'
      : step === 2
      ? 'Primary Workflow'
      : 'Studio Preferences';

  const getFieldBorder = (field: keyof typeof errors) => {
    if (errors[field]) return '#ef4444';
    if (focusedInput === field) return '#4f46e5';
    return '#e2e8f0';
  };

  const getFieldBg = (field: keyof typeof errors) => {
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
            paddingTop: keyboardVisible ? 16 : 26,
            paddingBottom: keyboardVisible ? 44 : 26,
          }}
          automaticallyAdjustKeyboardInsets
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <View style={{ width: '100%', maxWidth: 420, alignSelf: 'center' }}>
            {/* Header Section */}
            <View style={{ alignItems: 'center', marginBottom: 18 }}>
              <View
                style={{
                  backgroundColor: '#eef2ff',
                  borderWidth: 1,
                  borderColor: '#c7d2fe',
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  borderRadius: 999,
                  marginBottom: 10,
                }}
              >
                <Text style={{ fontSize: 11, fontWeight: '700', color: '#4338ca' }}>
                  STEP {step} OF 3 · {stepTitle.toUpperCase()}
                </Text>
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
                Create Studio Account
              </Text>

              {/* Progress Bars */}
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  marginTop: 12,
                  width: 160,
                }}
              >
                {[1, 2, 3].map((s) => (
                  <View
                    key={s}
                    style={{
                      flex: step === s ? 1.6 : 1,
                      height: 5,
                      borderRadius: 999,
                      backgroundColor: step >= s ? '#4f46e5' : '#e2e8f0',
                    }}
                  />
                ))}
              </View>
            </View>

            {/* Elevated Form Card */}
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
              {step === 1 && (
                <View>
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={handleGoogleSignup}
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
                      Sign up with Google
                    </Text>
                  </TouchableOpacity>

                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      marginVertical: 16,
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
                      or register with email
                    </Text>
                    <View style={{ flex: 1, height: 1, backgroundColor: '#e2e8f0' }} />
                  </View>

                  {/* Full Name */}
                  <View style={{ marginBottom: 13 }}>
                    <Text style={{ fontSize: 12, fontWeight: '700', color: '#334155', marginBottom: 6 }}>
                      Full Name
                    </Text>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        height: 48,
                        paddingHorizontal: 14,
                        borderRadius: 12,
                        borderWidth: 1.5,
                        borderColor: getFieldBorder('fullName'),
                        backgroundColor: getFieldBg('fullName'),
                      }}
                    >
                      <Ionicons
                        name="person-outline"
                        size={18}
                        color={
                          errors.fullName
                            ? '#ef4444'
                            : focusedInput === 'fullName'
                            ? '#4f46e5'
                            : '#64748b'
                        }
                        style={{ marginRight: 10 }}
                      />
                      <TextInput
                        placeholder="John Doe"
                        placeholderTextColor="#94a3b8"
                        value={fullName}
                        onFocus={() => setFocusedInput('fullName')}
                        onBlur={() => setFocusedInput(null)}
                        onChangeText={(val) => {
                          setFullName(val);
                          if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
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
                    {errors.fullName ? (
                      <Text style={{ fontSize: 11.5, color: '#dc2626', fontWeight: '600', marginTop: 4 }}>
                        {errors.fullName}
                      </Text>
                    ) : null}
                  </View>

                  {/* Email */}
                  <View style={{ marginBottom: 13 }}>
                    <Text style={{ fontSize: 12, fontWeight: '700', color: '#334155', marginBottom: 6 }}>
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
                        borderColor: getFieldBorder('email'),
                        backgroundColor: getFieldBg('email'),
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
                      <Text style={{ fontSize: 11.5, color: '#dc2626', fontWeight: '600', marginTop: 4 }}>
                        {errors.email}
                      </Text>
                    ) : null}
                  </View>

                  {/* Password */}
                  <View style={{ marginBottom: 13 }}>
                    <Text style={{ fontSize: 12, fontWeight: '700', color: '#334155', marginBottom: 6 }}>
                      Password
                    </Text>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        height: 48,
                        paddingHorizontal: 14,
                        borderRadius: 12,
                        borderWidth: 1.5,
                        borderColor: getFieldBorder('password'),
                        backgroundColor: getFieldBg('password'),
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
                        placeholder="Minimum 8 characters"
                        placeholderTextColor="#94a3b8"
                        value={password}
                        onFocus={() => {
                          setFocusedInput('password');
                          scrollLowerFieldIntoView();
                        }}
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
                      <TouchableOpacity onPress={() => setShowPassword(!showPassword)} hitSlop={8}>
                        <Ionicons
                          name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                          size={19}
                          color={focusedInput === 'password' ? '#4f46e5' : '#64748b'}
                        />
                      </TouchableOpacity>
                    </View>

                    {password.length > 0 ? (
                      <View
                        style={{
                          marginTop: 8,
                          backgroundColor: '#f8fafc',
                          padding: 10,
                          borderRadius: 12,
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
                          <Text style={{ fontSize: 11, fontWeight: '600', color: '#64748b' }}>
                            Password Strength
                          </Text>
                          <Text style={{ fontSize: 11, fontWeight: '700', color: strength.textColor }}>
                            {strength.label}
                          </Text>
                        </View>
                        <View
                          style={{
                            width: '100%',
                            height: 5,
                            backgroundColor: '#e2e8f0',
                            borderRadius: 999,
                            overflow: 'hidden',
                            marginBottom: 8,
                          }}
                        >
                          <View
                            style={{
                              width: `${(strengthScore / 4) * 100}%`,
                              height: '100%',
                              backgroundColor: strength.barColor,
                              borderRadius: 999,
                            }}
                          />
                        </View>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                          {[
                            { ok: hasMinLength, label: '8+ chars' },
                            { ok: hasUpper, label: 'A-Z' },
                            { ok: hasNumber, label: '0-9' },
                            { ok: hasSpecial, label: 'Symbol' },
                          ].map((req) => (
                            <Text
                              key={req.label}
                              style={{
                                fontSize: 10.5,
                                fontWeight: '700',
                                color: req.ok ? '#059669' : '#94a3b8',
                              }}
                            >
                              {req.ok ? '✓' : '○'} {req.label}
                            </Text>
                          ))}
                        </View>
                      </View>
                    ) : null}

                    {errors.password ? (
                      <Text style={{ fontSize: 11.5, color: '#dc2626', fontWeight: '600', marginTop: 4 }}>
                        {errors.password}
                      </Text>
                    ) : null}
                  </View>

                  {/* Confirm Password */}
                  <View style={{ marginBottom: 18 }}>
                    <Text style={{ fontSize: 12, fontWeight: '700', color: '#334155', marginBottom: 6 }}>
                      Confirm Password
                    </Text>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        height: 48,
                        paddingHorizontal: 14,
                        borderRadius: 12,
                        borderWidth: 1.5,
                        borderColor: getFieldBorder('confirmPassword'),
                        backgroundColor: getFieldBg('confirmPassword'),
                      }}
                    >
                      <Ionicons
                        name="shield-checkmark-outline"
                        size={18}
                        color={
                          errors.confirmPassword
                            ? '#ef4444'
                            : focusedInput === 'confirmPassword'
                            ? '#4f46e5'
                            : '#64748b'
                        }
                        style={{ marginRight: 10 }}
                      />
                      <TextInput
                        secureTextEntry={!showConfirmPassword}
                        placeholder="Re-enter password"
                        placeholderTextColor="#94a3b8"
                        value={confirmPassword}
                        onFocus={() => {
                          setFocusedInput('confirmPassword');
                          scrollLowerFieldIntoView();
                        }}
                        onBlur={() => setFocusedInput(null)}
                        onChangeText={(val) => {
                          setConfirmPassword(val);
                          if (errors.confirmPassword) {
                            setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                          }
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
                        onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                        hitSlop={8}
                      >
                        <Ionicons
                          name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                          size={19}
                          color={focusedInput === 'confirmPassword' ? '#4f46e5' : '#64748b'}
                        />
                      </TouchableOpacity>
                    </View>

                    {confirmPassword.length > 0 ? (
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 5,
                          marginTop: 5,
                        }}
                      >
                        <Ionicons
                          name={confirmPassword === password ? 'checkmark-circle' : 'close-circle'}
                          size={14}
                          color={confirmPassword === password ? '#059669' : '#dc2626'}
                        />
                        <Text
                          style={{
                            fontSize: 11.5,
                            fontWeight: '600',
                            color: confirmPassword === password ? '#059669' : '#dc2626',
                          }}
                        >
                          {confirmPassword === password ? 'Passwords match' : 'Passwords do not match'}
                        </Text>
                      </View>
                    ) : null}

                    {errors.confirmPassword ? (
                      <Text style={{ fontSize: 11.5, color: '#dc2626', fontWeight: '600', marginTop: 4 }}>
                        {errors.confirmPassword}
                      </Text>
                    ) : null}
                  </View>

                  <TouchableOpacity
                    activeOpacity={0.88}
                    onPress={() => {
                      if (validateStep1()) setStep(2);
                    }}
                    style={{
                      height: 50,
                      backgroundColor: '#4f46e5',
                      borderRadius: 14,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                    }}
                  >
                    <Text style={{ color: '#ffffff', fontSize: 15, fontWeight: '700' }}>
                      Next: Choose Workflow
                    </Text>
                    <Ionicons name="arrow-forward" size={17} color="#ffffff" />
                  </TouchableOpacity>
                </View>
              )}

              {step === 2 && (
                <View style={{ gap: 10 }}>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: '#64748b', marginBottom: 4 }}>
                    What will you use PrintPix Studio for most?
                  </Text>

                  {USE_CASES.map((cat) => {
                    const active = selectedCategory === cat.name;
                    return (
                      <TouchableOpacity
                        key={cat.name}
                        activeOpacity={0.85}
                        onPress={() => setSelectedCategory(cat.name)}
                        style={{
                          padding: 14,
                          borderRadius: 14,
                          borderWidth: active ? 1.5 : 1,
                          borderColor: active ? '#4f46e5' : '#e2e8f0',
                          backgroundColor: active ? '#eef2ff' : '#f8fafc',
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 10 }}>
                          <View
                            style={{
                              width: 38,
                              height: 38,
                              borderRadius: 11,
                              backgroundColor: active ? '#e0e7ff' : '#ffffff',
                              borderWidth: 1,
                              borderColor: active ? '#c7d2fe' : '#e2e8f0',
                              alignItems: 'center',
                              justifyContent: 'center',
                              marginRight: 12,
                            }}
                          >
                            <Ionicons
                              name={cat.icon}
                              size={18}
                              color={active ? '#4338ca' : '#475569'}
                            />
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={{ fontSize: 14, fontWeight: '700', color: '#0f172a' }}>
                              {cat.name}
                            </Text>
                            <Text style={{ fontSize: 11.5, color: '#64748b', marginTop: 2 }}>
                              {cat.desc}
                            </Text>
                          </View>
                        </View>
                        <Ionicons
                          name={active ? 'checkmark-circle' : 'ellipse-outline'}
                          size={20}
                          color={active ? '#4f46e5' : '#cbd5e1'}
                        />
                      </TouchableOpacity>
                    );
                  })}

                  <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
                    <TouchableOpacity
                      activeOpacity={0.85}
                      onPress={() => setStep(1)}
                      style={{
                        flex: 1,
                        height: 48,
                        borderRadius: 14,
                        backgroundColor: '#f1f5f9',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Text style={{ fontSize: 14, fontWeight: '700', color: '#334155' }}>
                        Back
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      activeOpacity={0.88}
                      onPress={() => setStep(3)}
                      style={{
                        flex: 1.4,
                        height: 48,
                        borderRadius: 14,
                        backgroundColor: '#4f46e5',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Text style={{ fontSize: 14, fontWeight: '700', color: '#ffffff' }}>
                        Next: Preferences
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {step === 3 && (
                <View style={{ gap: 14 }}>
                  <View
                    style={{
                      padding: 14,
                      borderRadius: 14,
                      backgroundColor: '#f8fafc',
                      borderWidth: 1,
                      borderColor: '#e2e8f0',
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <View style={{ flex: 1, marginRight: 12 }}>
                      <Text style={{ fontSize: 14, fontWeight: '700', color: '#0f172a' }}>
                        AI Cutout Suggestions
                      </Text>
                      <Text style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                        Automatically suggest clean studio backdrop tones
                      </Text>
                    </View>
                    <Switch
                      value={autoRemoveBg}
                      onValueChange={setAutoRemoveBg}
                      trackColor={{ false: '#cbd5e1', true: '#4f46e5' }}
                      thumbColor="#ffffff"
                    />
                  </View>

                  <View
                    style={{
                      padding: 14,
                      borderRadius: 14,
                      backgroundColor: '#f8fafc',
                      borderWidth: 1,
                      borderColor: '#e2e8f0',
                    }}
                  >
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#0f172a', marginBottom: 10 }}>
                      Default Export Format
                    </Text>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      {(['jpeg', 'png', 'webp'] as const).map((fmt) => {
                        const active = preferredFormat === fmt;
                        return (
                          <TouchableOpacity
                            key={fmt}
                            activeOpacity={0.85}
                            onPress={() => setPreferredFormat(fmt)}
                            style={{
                              flex: 1,
                              height: 40,
                              alignItems: 'center',
                              justifyContent: 'center',
                              borderRadius: 10,
                              borderWidth: active ? 1.5 : 1,
                              borderColor: active ? '#4f46e5' : '#e2e8f0',
                              backgroundColor: active ? '#eef2ff' : '#ffffff',
                            }}
                          >
                            <Text
                              style={{
                                fontSize: 12.5,
                                fontWeight: '700',
                                textTransform: 'uppercase',
                                color: active ? '#4338ca' : '#475569',
                              }}
                            >
                              {fmt}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>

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
                      }}
                    >
                      <ActivityIndicator size="small" color="#4f46e5" />
                      <Text style={{ fontSize: 12, fontWeight: '700', color: '#4338ca' }}>
                        Creating account (Attempt {retryAttempt + 1}/2)...
                      </Text>
                    </View>
                  ) : null}

                  <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
                    <TouchableOpacity
                      activeOpacity={0.85}
                      onPress={() => setStep(2)}
                      style={{
                        flex: 1,
                        height: 48,
                        borderRadius: 14,
                        backgroundColor: '#f1f5f9',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Text style={{ fontSize: 14, fontWeight: '700', color: '#334155' }}>
                        Back
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      activeOpacity={0.88}
                      onPress={() => handleFinalCreateAccount(0)}
                      disabled={isLoading}
                      style={{
                        flex: 1.4,
                        height: 48,
                        borderRadius: 14,
                        backgroundColor: '#4f46e5',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {isLoading ? (
                        <ActivityIndicator color="#ffffff" />
                      ) : (
                        <Text style={{ fontSize: 14.5, fontWeight: '700', color: '#ffffff' }}>
                          Create Account
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>

            {/* Footer */}
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 5,
                marginTop: 20,
              }}
            >
              <Text style={{ fontSize: 13, color: '#64748b', fontWeight: '500' }}>
                Already have an account?
              </Text>
              <TouchableOpacity
                onPress={() =>
                  router.push({
                    pathname: '/login',
                    params: redirectTo ? { redirectTo } : {},
                  })
                }
              >
                <Text style={{ fontSize: 13, fontWeight: '700', color: '#4f46e5' }}>
                  Sign In
                </Text>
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
              Enter your Google display name and email to create your account.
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
