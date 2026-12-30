import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, Stack } from 'expo-router';

import { authService } from '@/services/auth.service';

export default function ForgotPasswordScreen() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [retryAttempt, setRetryAttempt] = useState(0);

  const validateEmail = () => {
    if (!email.trim()) {
      setError('Email address is required.');
      return false;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Please enter a valid email address.');
      return false;
    }
    setError(null);
    return true;
  };

  const handleSendResetEmail = async (retryCount = 0) => {
    if (!validateEmail() && retryCount === 0) return;

    setIsLoading(true);
    setRetryAttempt(retryCount);

    try {
      const res = await authService.forgotPassword(email.trim());

      setIsLoading(false);
      if (res.success) {
        setIsSent(true);
        Alert.alert('Email Sent', `Password reset instructions sent to ${email}`);
      } else {
        Alert.alert('Error', res.message || 'Failed to send reset link. Please try again.');
      }
    } catch (err: any) {
      setIsLoading(false);
      Alert.alert('Error', err.message || 'Failed to send reset link. Please try again.');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="dark-content" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 32 }}
          automaticallyAdjustKeyboardInsets
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
        {/* Top Header */}
        <View className="relative bg-white pt-10 pb-6 px-6 border-b border-slate-100 items-center">
          {/* Top Back Button */}
          <TouchableOpacity
            onPress={() => router.back()}
            className="absolute top-10 left-6 p-2 rounded-full bg-slate-100"
          >
            <Ionicons name="arrow-back" size={20} color="#0F172A" />
          </TouchableOpacity>

          {/* Liquid Centerpiece */}
          <View className="w-16 h-16 rounded-3xl bg-blue-50 border border-blue-100 justify-center items-center mb-3 shadow-sm">
            <Ionicons name="key" size={32} color="#2563EB" />
          </View>

          <Text className="text-2xl font-black text-slate-900 text-center tracking-tight">
            Reset Password
          </Text>
          <Text className="text-xs text-blue-600 font-bold uppercase tracking-widest text-center mt-1">
            PrintPix Security Center
          </Text>
        </View>

        {/* Main Content */}
        <View className="flex-1 px-6 pt-6 pb-10 bg-white justify-between">
          {isSent ? (
            <View className="items-center py-10">
              <View className="w-20 h-20 rounded-full bg-emerald-50 justify-center items-center mb-4 border border-emerald-200">
                <Ionicons name="checkmark-circle" size={48} color="#059669" />
              </View>
              <Text className="text-xl font-black text-slate-900 text-center mb-2">
                Check Your Inbox
              </Text>
              <Text className="text-xs text-slate-600 text-center leading-relaxed px-4 mb-6">
                We sent a password reset link to <Text className="text-slate-900 font-bold">{email}</Text>. Please click the link in your email to reset password.
              </Text>

              <TouchableOpacity
                onPress={() => handleSendResetEmail(0)}
                className="py-3 px-6 bg-slate-100 border border-slate-200 rounded-xl mb-4"
              >
                <Text className="text-xs font-bold text-blue-600">Resend Reset Email</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => router.push('/login')}
                className="py-4 w-full bg-blue-600 rounded-2xl items-center shadow-lg shadow-blue-500/30"
              >
                <Text className="text-white font-black text-sm">Return to Sign In</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View className="gap-4">
              <Text className="text-xs text-slate-500 leading-relaxed font-medium">
                Enter the email address associated with your PrintPix account. We&apos;ll send you an instant reset link.
              </Text>

              <View>
                <Text className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Email Address
                </Text>
                <View
                  className={`flex-row items-center bg-slate-50 px-4 py-3.5 rounded-2xl border ${
                    error ? 'border-red-500' : 'border-slate-200'
                  }`}
                >
                  <Ionicons name="mail-outline" size={18} color="#64748B" className="mr-2" />
                  <TextInput
                    keyboardType="email-address"
                    autoCapitalize="none"
                    placeholder="you@example.com"
                    placeholderTextColor="#94A3B8"
                    value={email}
                    onChangeText={(val) => {
                      setEmail(val);
                      if (error) setError(null);
                    }}
                    className="flex-1 text-slate-900 font-semibold text-sm p-0"
                  />
                </View>
                {error && (
                  <Text className="text-xs text-red-500 font-bold mt-1 ml-1">{error}</Text>
                )}
              </View>

              {isLoading && retryAttempt > 0 && (
                <View className="bg-blue-50 border border-blue-200 p-3 rounded-xl flex-row items-center gap-2">
                  <ActivityIndicator size="small" color="#2563EB" />
                  <Text className="text-xs font-bold text-blue-800">
                    Faster Retry active (Attempt {retryAttempt + 1}/3)...
                  </Text>
                </View>
              )}

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => handleSendResetEmail(0)}
                disabled={isLoading}
                className="w-full py-4 bg-blue-600 rounded-2xl flex-row justify-center items-center gap-2 shadow-lg shadow-blue-500/30 mt-2"
              >
                {isLoading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text className="text-white font-black text-base">Send Reset Link</Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity onPress={() => router.push('/login')} className="items-center mt-8">
            <Text className="text-xs font-bold text-slate-500">Back to Sign In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
