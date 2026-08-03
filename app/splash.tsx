import React, { useEffect, useRef } from "react";
import { Animated, Dimensions, StatusBar, Text, View } from "react-native";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");

export default function SplashScreen() {
  const logoScale      = useRef(new Animated.Value(0)).current;
  const logoOpacity    = useRef(new Animated.Value(0)).current;
  const titleOpacity   = useRef(new Animated.Value(0)).current;
  const titleY         = useRef(new Animated.Value(20)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const barWidth       = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale,   { toValue: 1, tension: 60, friction: 7, useNativeDriver: true }),
        Animated.timing(logoOpacity, { toValue: 1, duration: 350, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(titleOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.spring(titleY,       { toValue: 0, tension: 80, friction: 9, useNativeDriver: true }),
      ]),
      Animated.timing(taglineOpacity, { toValue: 1, duration: 350, useNativeDriver: true }),
    ]).start();

    Animated.timing(barWidth, {
      toValue: width - 80,
      duration: 2200,
      delay: 600,
      useNativeDriver: false,
    }).start();

    const timer = setTimeout(async () => {
      try {
        const done = await SecureStore.getItemAsync("onboarding_completed");
        router.replace(done === "true" ? "/(tap)" : "/onboarding");
      } catch {
        router.replace("/onboarding");
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [barWidth, logoOpacity, logoScale, taglineOpacity, titleOpacity, titleY]);

  return (
    <View style={{ flex: 1, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", paddingHorizontal: 40 }}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Logo */}
      <Animated.View style={{ opacity: logoOpacity, transform: [{ scale: logoScale }], marginBottom: 28, alignItems: "center" }}>
        <View style={{
          width: 96, height: 96, borderRadius: 28,
          backgroundColor: "#111",
          alignItems: "center", justifyContent: "center",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.18,
          shadowRadius: 20,
          elevation: 12,
        }}>
          <Ionicons name="camera" size={44} color="#fff" />
        </View>
      </Animated.View>

      {/* Brand name */}
      <Animated.View style={{ opacity: titleOpacity, transform: [{ translateY: titleY }], alignItems: "center", marginBottom: 10 }}>
        <Text style={{ fontSize: 38, fontWeight: "900", color: "#111", letterSpacing: -0.5 }}>
          PrintPix
        </Text>
      </Animated.View>

      {/* Tagline */}
      <Animated.View style={{ opacity: taglineOpacity, alignItems: "center", marginBottom: 60 }}>
        <Text style={{ color: "#9ca3af", fontSize: 14, fontWeight: "600", textAlign: "center" }}>
          Professional Passport & Print Studio
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 14, gap: 6 }}>
          <View style={{ width: 28, height: 1.5, backgroundColor: "#e5e7eb", borderRadius: 2 }} />
          <View style={{ width: 6, height: 6, borderRadius: 999, backgroundColor: "#d1d5db" }} />
          <View style={{ width: 28, height: 1.5, backgroundColor: "#e5e7eb", borderRadius: 2 }} />
        </View>
      </Animated.View>

      {/* Progress bar */}
      <View style={{ width: "100%", height: 3, backgroundColor: "#f3f4f6", borderRadius: 999, overflow: "hidden" }}>
        <Animated.View style={{ height: "100%", width: barWidth, backgroundColor: "#111", borderRadius: 999 }} />
      </View>
      <Text style={{ color: "#c0c0c0", fontSize: 11, fontWeight: "600", marginTop: 12 }}>
        Loading...
      </Text>

      {/* Bottom */}
      <View style={{ position: "absolute", bottom: 44, alignItems: "center" }}>
        <Text style={{ color: "#d1d5db", fontSize: 11, fontWeight: "700", letterSpacing: 1, textTransform: "uppercase" }}>
          600 DPI · Ultra HD · AI Powered
        </Text>
      </View>
    </View>
  );
}
