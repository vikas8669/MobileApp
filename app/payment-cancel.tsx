import React, { useEffect } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { markPaymentCancelled } from '@/services/paymentFlow.service';
import { Colors } from '@/constants/theme';

WebBrowser.maybeCompleteAuthSession();

export default function PaymentCancelScreen() {
  const router = useRouter();

  useEffect(() => {
    markPaymentCancelled();
    const timer = setTimeout(() => {
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace('/resume');
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <ActivityIndicator size="small" color={Colors.primary} />
        <Text style={styles.text}>Returning to Resume Export...</Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  text: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#334155',
  },
});
