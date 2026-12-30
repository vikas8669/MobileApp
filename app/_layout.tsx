import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import QueryProvider from "@/providers/QueryProvider";
import "../global.css";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QueryProvider>
        <Stack
          screenOptions={{
            headerShadowVisible: false,
            headerStyle: { backgroundColor: "#f8fafc" },
            headerTitleStyle: { fontWeight: "700", fontSize: 18, color: "#0f172a" },
            headerTintColor: "#0f172a",
            headerBackTitle: "Back",
            contentStyle: { backgroundColor: "#ffffff" },
          }}
        >
          {/* Splash & Onboarding — no header */}
          <Stack.Screen name="splash" options={{ headerShown: false, animation: "none" }} />
          <Stack.Screen name="onboarding" options={{ headerShown: false, animation: "slide_from_right" }} />

          {/* Authentication Screens */}
          <Stack.Screen name="login" options={{ headerShown: false, animation: "slide_from_right" }} />
          <Stack.Screen name="signup" options={{ headerShown: false, animation: "slide_from_right" }} />
          <Stack.Screen name="forgot-password" options={{ headerShown: false, animation: "slide_from_right" }} />

          {/* Main Tab Navigator */}
          <Stack.Screen name="(tap)" options={{ headerShown: false }} />

          {/* Passport Sub-Screens */}
          <Stack.Screen name="passport/editors" options={{ title: "Adjust Photo Position", headerTitle: "Adjust Photo Position" }} />
          <Stack.Screen name="passport/print" options={{ title: "Print & Share PDF", headerTitle: "Print & Share PDF" }} />
          <Stack.Screen name="passport/faceGuide" options={{ title: "Official Compliance Guide", headerTitle: "Official Compliance Guide" }} />
          {/* Resume Maker Sub-Screens */}
          <Stack.Screen name="resume" options={{ headerShown: false }} />

          {/* Payment Callback Routes */}
          <Stack.Screen name="payment-success" options={{ headerShown: false }} />
          <Stack.Screen name="payment-cancel" options={{ headerShown: false }} />
        </Stack>
      </QueryProvider>
    </SafeAreaProvider>
  );
}