import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  Alert,
  StatusBar,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, Stack, useLocalSearchParams } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { GoogleIcon } from '@/components/common/GoogleIcon';
import { authService } from '@/services/auth.service';
import { googleAuthService } from '@/services/googleAuth.service';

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

  // Multi-step state (Step 1: Account Info, Step 2: Preferred Specs, Step 3: Studio Settings)
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      () => setKeyboardVisible(true)
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboardVisible(false)
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // Google Sign-In State
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [googleName, setGoogleName] = useState('');
  const [googleEmail, setGoogleEmail] = useState('');

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Password Visibility State (Seen / Unseen Eye Toggle)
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

  // Password Strength Criteria Calculation
  const hasMinLength = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  const strengthScore =
    (hasMinLength ? 1 : 0) +
    (hasUpper ? 1 : 0) +
    (hasNumber ? 1 : 0) +
    (hasSpecial ? 1 : 0);

  const getStrengthLabel = () => {
    if (!password) return { label: '', color: 'bg-slate-200', text: '' };
    if (strengthScore <= 1) return { label: 'Weak', color: 'bg-red-500', text: 'text-red-500' };
    if (strengthScore <= 3) return { label: 'Medium', color: 'bg-amber-500', text: 'text-amber-500' };
    return { label: 'Strong', color: 'bg-emerald-500', text: 'text-emerald-600' };
  };

  // Step 1 Validation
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

  // Final Signup Creation with Backend Integration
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
          Alert.alert('Signup Failed', res.message || 'Could not register account. Email may already be in use.');
        }
      }
    } catch (err: any) {
      setIsLoading(false);
      Alert.alert('Signup Error', err.message || 'Failed to create account. Please check connection.');
    }
  };

  // Google Signup Handler
  const handleGoogleSignup = async () => {
    setIsLoading(true);

    try {
      const res = await googleAuthService.promptGoogleLogin();
      if (res.success && res.user) {
        setIsLoading(false);
        Alert.alert('Google Account Linked', `Account linked as ${res.user.name} (${res.user.email}).`);
        finishAuthentication();
        return;
      }

      setIsLoading(false);
      Alert.alert(
        'Google Sign-Up',
        res.error || 'Google Play Services is not available in Expo Go. Would you like to sign up directly with your Google account?',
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
      Alert.alert('Sign-Up Error', e.message || 'Failed to sign up with Google account.');
    }
  };

  const strength = getStrengthLabel();

  return (
    <SafeAreaView className="flex-1 bg-white">
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="dark-content" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: keyboardVisible ? 'flex-start' : 'center',
            paddingVertical: keyboardVisible ? 12 : 20,
          }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <View className="px-6 py-4 w-full max-w-md self-center">
            {/* Header Section */}
            <View className="items-center mb-4">
              <View className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 justify-center items-center mb-2 shadow-sm">
                <Ionicons name="sparkles" size={28} color="#2563EB" />
              </View>

              <Text className="text-2xl font-black text-slate-900 text-center tracking-tight">
                Create Studio Account
              </Text>

              {/* Multi-Step Indicator Pills */}
              <View className="flex-row items-center gap-2 mt-2.5">
                {[1, 2, 3].map((s) => (
                  <View
                    key={s}
                    className={`h-2 rounded-full ${
                      step === s ? 'w-8 bg-blue-600' : step > s ? 'w-3 bg-blue-400' : 'w-3 bg-slate-200'
                    }`}
                  />
                ))}
              </View>
            </View>

            {/* Step Form Body */}
            {step === 1 && (
              <View className="gap-3.5">
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={handleGoogleSignup}
                  disabled={isLoading}
                  className="w-full py-3 bg-slate-50 border border-slate-200 rounded-2xl flex-row justify-center items-center gap-3 shadow-sm active:bg-slate-100"
                >
                  <GoogleIcon size={18} />
                  <Text className="text-slate-900 font-black text-sm">
                    Sign up with Google
                  </Text>
                </TouchableOpacity>

                <View className="flex-row items-center my-0.5 gap-3">
                  <View className="flex-1 h-px bg-slate-200" />
                  <Text className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                    or enter credentials
                  </Text>
                  <View className="flex-1 h-px bg-slate-200" />
                </View>

                {/* Full Name with Active Ring Border */}
                <View>
                  <Text className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Full Name
                  </Text>
                  <View
                    className={`flex-row items-center px-4 py-3 rounded-2xl border-2 ${
                      errors.fullName
                        ? 'border-red-500 bg-red-50/20'
                        : focusedInput === 'fullName'
                        ? 'border-blue-600 bg-blue-50/30'
                        : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <Ionicons
                      name="person-outline"
                      size={18}
                      color={errors.fullName ? '#EF4444' : focusedInput === 'fullName' ? '#2563EB' : '#64748B'}
                      className="mr-2"
                    />
                    <TextInput
                      placeholder="John Doe"
                      placeholderTextColor="#94A3B8"
                      value={fullName}
                      onFocus={() => setFocusedInput('fullName')}
                      onBlur={() => setFocusedInput(null)}
                      onChangeText={(val) => {
                        setFullName(val);
                        if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                      }}
                      className="flex-1 text-slate-900 font-semibold text-sm p-0"
                    />
                  </View>
                  {errors.fullName && (
                    <Text className="text-xs text-red-500 font-bold mt-1 ml-1">
                      {errors.fullName}
                    </Text>
                  )}
                </View>

                {/* Email Address with Active Ring Border */}
                <View>
                  <Text className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Email Address
                  </Text>
                  <View
                    className={`flex-row items-center px-4 py-3 rounded-2xl border-2 ${
                      errors.email
                        ? 'border-red-500 bg-red-50/20'
                        : focusedInput === 'email'
                        ? 'border-blue-600 bg-blue-50/30'
                        : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <Ionicons
                      name="mail-outline"
                      size={18}
                      color={errors.email ? '#EF4444' : focusedInput === 'email' ? '#2563EB' : '#64748B'}
                      className="mr-2"
                    />
                    <TextInput
                      keyboardType="email-address"
                      autoCapitalize="none"
                      placeholder="you@example.com"
                      placeholderTextColor="#94A3B8"
                      value={email}
                      onFocus={() => setFocusedInput('email')}
                      onBlur={() => setFocusedInput(null)}
                      onChangeText={(val) => {
                        setEmail(val);
                        if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      className="flex-1 text-slate-900 font-semibold text-sm p-0"
                    />
                  </View>
                  {errors.email && (
                    <Text className="text-xs text-red-500 font-bold mt-1 ml-1">
                      {errors.email}
                    </Text>
                  )}
                </View>

                {/* Password Input with Seen / Unseen Toggle & Active Ring Border */}
                <View>
                  <Text className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Password
                  </Text>
                  <View
                    className={`flex-row items-center px-4 py-3 rounded-2xl border-2 ${
                      errors.password
                        ? 'border-red-500 bg-red-50/20'
                        : focusedInput === 'password'
                        ? 'border-blue-600 bg-blue-50/30'
                        : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <Ionicons
                      name="lock-closed-outline"
                      size={18}
                      color={errors.password ? '#EF4444' : focusedInput === 'password' ? '#2563EB' : '#64748B'}
                      className="mr-2"
                    />
                    <TextInput
                      secureTextEntry={!showPassword}
                      placeholder="Create password"
                      placeholderTextColor="#94A3B8"
                      value={password}
                      onFocus={() => setFocusedInput('password')}
                      onBlur={() => setFocusedInput(null)}
                      onChangeText={(val) => {
                        setPassword(val);
                        if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                      }}
                      className="flex-1 text-slate-900 font-semibold text-sm p-0"
                    />
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                      <Ionicons
                        name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                        size={20}
                        color={focusedInput === 'password' ? '#2563EB' : '#64748B'}
                      />
                    </TouchableOpacity>
                  </View>

                  {/* Live Password Strength Meter */}
                  {password.length > 0 && (
                    <View className="mt-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                      <View className="flex-row justify-between items-center mb-1">
                        <Text className="text-[11px] font-bold text-slate-600">Password Strength</Text>
                        <Text className={`text-[11px] font-black ${strength.text}`}>
                          {strength.label}
                        </Text>
                      </View>

                      <View className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mb-1.5">
                        <View
                          className={`h-full ${strength.color}`}
                          style={{ width: `${(strengthScore / 4) * 100}%` }}
                        />
                      </View>

                      {/* Criteria Checkmarks */}
                      <View className="flex-row flex-wrap gap-x-3 gap-y-0.5">
                        <Text className={`text-[10px] font-bold ${hasMinLength ? 'text-emerald-600' : 'text-slate-400'}`}>
                          {hasMinLength ? '✓' : '○'} 8+ Chars
                        </Text>
                        <Text className={`text-[10px] font-bold ${hasUpper ? 'text-emerald-600' : 'text-slate-400'}`}>
                          {hasUpper ? '✓' : '○'} Uppercase A-Z
                        </Text>
                        <Text className={`text-[10px] font-bold ${hasNumber ? 'text-emerald-600' : 'text-slate-400'}`}>
                          {hasNumber ? '✓' : '○'} Number 0-9
                        </Text>
                        <Text className={`text-[10px] font-bold ${hasSpecial ? 'text-emerald-600' : 'text-slate-400'}`}>
                          {hasSpecial ? '✓' : '○'} Symbol (!@#)
                        </Text>
                      </View>
                    </View>
                  )}

                  {errors.password && (
                    <Text className="text-xs text-red-500 font-bold mt-1 ml-1">
                      {errors.password}
                    </Text>
                  )}
                </View>

                {/* Confirm Password Field with Seen / Unseen Toggle & Active Ring Border */}
                <View>
                  <Text className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Confirm Password
                  </Text>
                  <View
                    className={`flex-row items-center px-4 py-3 rounded-2xl border-2 ${
                      errors.confirmPassword
                        ? 'border-red-500 bg-red-50/20'
                        : focusedInput === 'confirmPassword'
                        ? 'border-blue-600 bg-blue-50/30'
                        : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <Ionicons
                      name="shield-checkmark-outline"
                      size={18}
                      color={errors.confirmPassword ? '#EF4444' : focusedInput === 'confirmPassword' ? '#2563EB' : '#64748B'}
                      className="mr-2"
                    />
                    <TextInput
                      secureTextEntry={!showConfirmPassword}
                      placeholder="Re-enter password"
                      placeholderTextColor="#94A3B8"
                      value={confirmPassword}
                      onFocus={() => setFocusedInput('confirmPassword')}
                      onBlur={() => setFocusedInput(null)}
                      onChangeText={(val) => {
                        setConfirmPassword(val);
                        if (errors.confirmPassword) setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                      }}
                      className="flex-1 text-slate-900 font-semibold text-sm p-0"
                    />
                    <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                      <Ionicons
                        name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                        size={20}
                        color={focusedInput === 'confirmPassword' ? '#2563EB' : '#64748B'}
                      />
                    </TouchableOpacity>
                  </View>

                  {/* Live Password Match Indicator */}
                  {confirmPassword.length > 0 && (
                    <View className="flex-row items-center gap-1 mt-1 ml-1">
                      <Ionicons
                        name={confirmPassword === password ? 'checkmark-circle' : 'close-circle'}
                        size={14}
                        color={confirmPassword === password ? '#059669' : '#DC2626'}
                      />
                      <Text
                        className={`text-xs font-bold ${
                          confirmPassword === password ? 'text-emerald-600' : 'text-red-500'
                        }`}
                      >
                        {confirmPassword === password ? 'Passwords match' : 'Passwords do not match'}
                      </Text>
                    </View>
                  )}

                  {errors.confirmPassword && (
                    <Text className="text-xs text-red-500 font-bold mt-1 ml-1">
                      {errors.confirmPassword}
                    </Text>
                  )}
                </View>

                {/* Next Step CTA */}
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => {
                    if (validateStep1()) setStep(2);
                  }}
                  className="w-full py-3.5 bg-blue-600 rounded-2xl flex-row justify-center items-center gap-2 shadow-lg shadow-blue-500/30 mt-1"
                >
                  <Text className="text-white font-black text-base">Next: Preferences</Text>
                  <Ionicons name="arrow-forward" size={18} color="#FFF" />
                </TouchableOpacity>
              </View>
            )}

          {/* STEP 2: Preferred Category */}
          {step === 2 && (
            <View className="gap-4">
              <Text className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                Step 2: Choose Primary Use Case
              </Text>

              {[
                { name: 'Exam & Govt Presets', desc: 'SSC, UPSC, IBPS, Railways specs' },
                { name: 'Passport & Visa Studio', desc: 'US Visa, Schengen, India Passport' },
                { name: 'Signatures & Thumb', desc: 'Auto 140x60 / 300x80 KB resizer' },
                { name: 'Social Media DP & Web', desc: 'Square 1:1 and Circular profile DPs' },
              ].map((cat) => (
                <TouchableOpacity
                  key={cat.name}
                  activeOpacity={0.8}
                  onPress={() => setSelectedCategory(cat.name)}
                  className={`p-4 rounded-2xl border flex-row items-center justify-between ${
                    selectedCategory === cat.name
                      ? 'bg-blue-50 border-blue-500'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <View>
                    <Text className="text-sm font-bold text-slate-900">{cat.name}</Text>
                    <Text className="text-xs text-slate-500 mt-0.5">{cat.desc}</Text>
                  </View>
                  {selectedCategory === cat.name && (
                    <Ionicons name="checkmark-circle" size={22} color="#2563EB" />
                  )}
                </TouchableOpacity>
              ))}

              <View className="flex-row gap-3 mt-4">
                <TouchableOpacity
                  onPress={() => setStep(1)}
                  className="flex-1 py-4 bg-slate-100 rounded-2xl items-center border border-slate-200"
                >
                  <Text className="text-slate-700 font-bold text-sm">Back</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setStep(3)}
                  className="flex-1 py-4 bg-blue-600 rounded-2xl items-center shadow-lg shadow-blue-500/30"
                >
                  <Text className="text-white font-black text-sm">Next: Studio Setup</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* STEP 3: Studio Settings & Final Create */}
          {step === 3 && (
            <View className="gap-4">
              <Text className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                Step 3: Studio Processing Settings
              </Text>

              {/* Auto Remove BG Toggle */}
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setAutoRemoveBg(!autoRemoveBg)}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex-row items-center justify-between"
              >
                <View>
                  <Text className="text-sm font-bold text-slate-900">Auto-AI Background Removal</Text>
                  <Text className="text-xs text-slate-500 mt-0.5">Automatically suggest cutout background</Text>
                </View>
                <Ionicons
                  name={autoRemoveBg ? 'checkbox' : 'square-outline'}
                  size={24}
                  color={autoRemoveBg ? '#2563EB' : '#94A3B8'}
                />
              </TouchableOpacity>

              {/* Output Format Picker */}
              <View className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <Text className="text-sm font-bold text-slate-900 mb-2">Default Export Format</Text>
                <View className="flex-row gap-2">
                  {(['jpeg', 'png', 'webp'] as const).map((fmt) => (
                    <TouchableOpacity
                      key={fmt}
                      onPress={() => setPreferredFormat(fmt)}
                      className={`flex-1 py-2.5 items-center rounded-xl border ${
                        preferredFormat === fmt
                          ? 'bg-blue-600 border-blue-600'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <Text
                        className={`text-xs font-bold uppercase ${
                          preferredFormat === fmt ? 'text-white' : 'text-slate-700'
                        }`}
                      >
                        {fmt}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {isLoading && retryAttempt > 0 && (
                <View className="bg-blue-50 border border-blue-200 p-3 rounded-xl flex-row items-center gap-2">
                  <ActivityIndicator size="small" color="#2563EB" />
                  <Text className="text-xs font-bold text-blue-800">
                    Faster Retry active (Attempt {retryAttempt + 1}/3)...
                  </Text>
                </View>
              )}

              <View className="flex-row gap-3 mt-4">
                <TouchableOpacity
                  onPress={() => setStep(2)}
                  className="flex-1 py-4 bg-slate-100 rounded-2xl items-center border border-slate-200"
                >
                  <Text className="text-slate-700 font-bold text-sm">Back</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => handleFinalCreateAccount(0)}
                  disabled={isLoading}
                  className="flex-1 py-4 bg-blue-600 rounded-2xl flex-row justify-center items-center gap-2 shadow-lg shadow-blue-500/30"
                >
                  {isLoading ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <Text className="text-white font-black text-sm">Create Account</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Footer Back to Login */}
          <View className="flex-row justify-center items-center gap-1.5 mt-6">
            <Text className="text-xs text-slate-500 font-semibold">
              Already have an account?
            </Text>
            <TouchableOpacity
              onPress={() => router.push({ pathname: '/login', params: redirectTo ? { redirectTo } : {} })}
            >
              <Text className="text-xs font-black text-blue-600">Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>

      {/* Real Google Account Entry Modal */}
      <Modal visible={showGoogleModal} transparent animationType="fade">
        <View className="flex-1 bg-black/50 justify-center items-center px-6">
          <View className="bg-white rounded-3xl p-6 w-full max-w-sm border border-slate-200 shadow-2xl">
            <View className="flex-row justify-between items-center mb-2">
              <View className="flex-row items-center gap-2">
                <GoogleIcon size={22} />
                <Text className="text-base font-black text-slate-900">Google Account</Text>
              </View>
              <TouchableOpacity onPress={() => setShowGoogleModal(false)}>
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <Text className="text-xs text-slate-500 mb-4 font-medium">
              Enter your real Google Account credentials to link your account.
            </Text>

            <Text className="text-xs font-bold text-slate-700 mb-1">Google Display Name</Text>
            <TextInput
              value={googleName}
              onChangeText={setGoogleName}
              placeholder="e.g. Vikas Yadav"
              className="bg-slate-50 px-3.5 py-3 rounded-xl border border-slate-200 text-sm font-semibold mb-3 text-slate-900"
            />

            <Text className="text-xs font-bold text-slate-700 mb-1">Google Email Address</Text>
            <TextInput
              keyboardType="email-address"
              autoCapitalize="none"
              value={googleEmail}
              onChangeText={setGoogleEmail}
              placeholder="name@gmail.com"
              className="bg-slate-50 px-3.5 py-3 rounded-xl border border-slate-200 text-sm font-semibold mb-5 text-slate-900"
            />

            <View className="flex-row gap-2">
              <TouchableOpacity
                onPress={() => setShowGoogleModal(false)}
                className="flex-1 py-3.5 rounded-xl bg-slate-100 items-center"
              >
                <Text className="text-xs font-bold text-slate-700">Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleConfirmGoogleUser}
                className="flex-1 py-3.5 rounded-xl bg-blue-600 items-center shadow-sm"
              >
                <Text className="text-xs font-bold text-white">Continue ➜</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
