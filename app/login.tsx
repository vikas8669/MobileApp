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

export default function LoginScreen() {
  const router = useRouter();
  const { redirectTo } = useLocalSearchParams<{ redirectTo?: string }>();

  const finishAuthentication = () => {
    if (redirectTo && redirectTo.startsWith('/')) {
      router.replace(redirectTo as any);
      return;
    }
    if (router.canGoBack()) router.back();
    else router.replace('/(tap)');
  };

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  // Loading & Faster Retry State
  const [isLoading, setIsLoading] = useState(false);
  const [retryAttempt, setRetryAttempt] = useState(0);

  // Form Validation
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

  // Login Handler with Backend Integration
  const handleLogin = async (retryCount = 0) => {
    if (!validateForm() && retryCount === 0) return;

    setIsLoading(true);
    setRetryAttempt(retryCount);

    try {
      const res = await authService.login(email.trim(), password);

      if (res.success) {
        await SecureStore.setItemAsync('login_type', 'manual');
        setIsLoading(false);
        Alert.alert('Welcome Back!', 'Logged in successfully!');
        finishAuthentication();
      } else {
        if (retryCount < 1) {
          setTimeout(() => {
            handleLogin(retryCount + 1);
          }, 800);
        } else {
          setIsLoading(false);
          Alert.alert('Login Failed', res.message || 'Invalid credentials or backend connection error.');
        }
      }
    } catch (err: any) {
      setIsLoading(false);
      Alert.alert('Login Error', err.message || 'Network request failed. Please check connection.');
    }
  };

  // Google Sign-In Handler
  const handleGoogleLogin = async () => {
    setIsLoading(true);

    try {
      const res = await googleAuthService.promptGoogleLogin();
      if (res.success && res.user) {
        setIsLoading(false);
        Alert.alert('Google Sign-In Success', `Logged in as ${res.user.name} (${res.user.email})!`);
        finishAuthentication();
        return;
      }

      setIsLoading(false);
      Alert.alert(
        'Google Sign-In',
        res.error || 'Google Play Services is not available in Expo Go. Would you like to sign in directly with your Google account?',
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
      Alert.alert('Welcome Back!', `Signed in as ${user.name} (${user.email})!`);
      finishAuthentication();
    } catch (e: any) {
      setIsLoading(false);
      Alert.alert('Sign-In Error', e.message || 'Failed to sign in with Google account.');
    }
  };

  // Skip for Now (Guest Mode)
  const handleSkip = () => {
    Alert.alert(
      'Guest Mode',
      'Continuing in Guest Mode. You can log in anytime from Profile.',
      [
        {
          text: 'Continue to Studio',
          onPress: () => router.replace('/(tap)'),
        },
      ]
    );
  };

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
                PrintPix Studio
              </Text>
              <Text className="text-xs text-blue-600 font-bold uppercase tracking-widest text-center mt-0.5">
                Professional AI & Passport Resizer
              </Text>
            </View>

            {/* Form Body */}
            <View className="gap-3.5">
              {/* Saved History Banner */}
              <View className="bg-blue-50 border border-blue-200/80 rounded-2xl p-3 flex-row items-center gap-3">
                <Ionicons name="time" size={20} color="#2563EB" />
                <View className="flex-1">
                  <Text className="text-xs font-extrabold text-blue-900">
                    Save Project History
                  </Text>
                  <Text className="text-[11px] text-blue-700 mt-0.5 leading-tight font-medium">
                    Log in to automatically save your edited photos & A4 print layouts.
                  </Text>
                </View>
              </View>

              {/* Google Sign-In Button */}
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleGoogleLogin}
                disabled={isLoading}
                className="w-full py-3 bg-slate-50 border border-slate-200 rounded-2xl flex-row justify-center items-center gap-3 shadow-sm active:bg-slate-100"
              >
                <GoogleIcon size={18} />
                <Text className="text-slate-900 font-black text-sm">
                  Continue with Google
                </Text>
              </TouchableOpacity>

              {/* Divider */}
              <View className="flex-row items-center my-0.5 gap-3">
                <View className="flex-1 h-px bg-slate-200" />
                <Text className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                  or sign in with email
                </Text>
                <View className="flex-1 h-px bg-slate-200" />
              </View>

              {/* Email Field with Active Ring Border */}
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

              {/* Password Field with Active Ring Border */}
              <View>
                <View className="flex-row justify-between items-center mb-1">
                  <Text className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Password
                  </Text>
                  <TouchableOpacity onPress={() => Alert.alert('Notice', 'This feature coming soon')}>
                    <Text className="text-xs font-bold text-blue-600">Forgot Password?</Text>
                  </TouchableOpacity>
                </View>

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
                    placeholder="••••••••"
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
                      size={18}
                      color={focusedInput === 'password' ? '#2563EB' : '#64748B'}
                    />
                  </TouchableOpacity>
                </View>
                {errors.password && (
                  <Text className="text-xs text-red-500 font-bold mt-1 ml-1">
                    {errors.password}
                  </Text>
                )}
              </View>

              {/* Faster Retry Progress Banner */}
              {isLoading && retryAttempt > 0 && (
                <View className="bg-blue-50 border border-blue-200 p-2.5 rounded-xl flex-row items-center gap-2">
                  <ActivityIndicator size="small" color="#2563EB" />
                  <Text className="text-xs font-bold text-blue-800">
                    Faster Retry active (Attempt {retryAttempt + 1}/3)...
                  </Text>
                </View>
              )}

              {/* Login CTA Button */}
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => handleLogin(0)}
                disabled={isLoading}
                className="w-full py-3.5 bg-blue-600 rounded-2xl flex-row justify-center items-center gap-2 shadow-lg shadow-blue-500/30 mt-1"
              >
                {isLoading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <>
                    <Text className="text-white font-black text-base">Sign In</Text>
                    <Ionicons name="arrow-forward" size={18} color="#FFF" />
                  </>
                )}
              </TouchableOpacity>
            </View>

            {/* Centered Bottom Footer Options */}
            <View className="items-center gap-2 mt-5">
              <View className="flex-row justify-center items-center gap-1.5">
                <Text className="text-xs text-slate-500 font-semibold">
                  Don&apos;t have an account?
                </Text>
                <TouchableOpacity
                  onPress={() => router.push({ pathname: '/signup', params: redirectTo ? { redirectTo } : {} })}
                >
                  <Text className="text-xs font-black text-blue-600">Create Account</Text>
                </TouchableOpacity>
              </View>

              {/* Clean Bottom Skip / Guest Button */}
              <TouchableOpacity
                onPress={handleSkip}
                className="mt-0.5 px-4 py-2 rounded-full bg-slate-100 border border-slate-200/80 active:opacity-70 flex-row items-center gap-1.5"
              >
                <Text className="text-xs font-bold text-slate-600">Skip for Now • Continue as Guest</Text>
                <Ionicons name="arrow-forward" size={12} color="#475569" />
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
