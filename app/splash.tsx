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
      toValue: width - 96,
      duration: 2200,
      delay: 600,
      useNativeDriver: false,
    }).start();

    const timer = setTimeout(async () => {
      try {
        const done = await SecureStore.getItemAsync("onboarding_completed");
        const token = await SecureStore.getItemAsync("user_token");

        if (done !== "true") {
          router.replace("/onboarding");
        } else if (!token) {
          router.replace("/login");
        } else {
          router.replace("/(tap)");
        }
      } catch {
        router.replace("/onboarding");
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [barWidth, logoOpacity, logoScale, taglineOpacity, titleOpacity, titleY]);

  return (
    <View className="flex-1 bg-white items-center justify-center px-8 relative overflow-hidden">
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

      {/* Decorative Soft Blue & Indigo Glowing Circles */}
      <View className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-blue-100/60 blur-3xl pointer-events-none" />
      <View className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-indigo-100/60 blur-3xl pointer-events-none" />

      {/* Clean White Curved Inner Card Container */}
      <View className="w-full   p-8 items-center shadow-2xl rounded-[40px] shadow-slate-200/80 backdrop-blur-xl relative overflow-hidden">
        {/* Subtle Soft Inner Glow */}
        <View className="absolute -top-12 -left-12 w-40 h-40 rounded-full bg-blue-500/5 blur-xl pointer-events-none" />

        {/* Logo Icon */}
        <Animated.View
          style={{
            opacity: logoOpacity,
            transform: [{ scale: logoScale }],
            marginBottom: 20,
          }}
          className="items-center"
        >
          <View className="w-24 h-24 rounded-3xl bg-blue-600 items-center justify-center shadow-xl shadow-blue-500/30 border border-blue-400/20">
            <Ionicons name="sparkles" size={48} color="#FFF" />
          </View>
        </Animated.View>

        {/* Brand Name */}
        <Animated.View
          style={{
            opacity: titleOpacity,
            transform: [{ translateY: titleY }],
          }}
          className="items-center mb-2"
        >
          <Text className="text-4xl font-black text-slate-900 tracking-tight">
            PrintPix
          </Text>
        </Animated.View>

        {/* Tagline */}
        <Animated.View style={{ opacity: taglineOpacity }} className="items-center mb-8">
          <Text className="text-xs font-bold text-blue-600 uppercase tracking-widest text-center">
            AI Passport & Print Studio
          </Text>

          <View className="flex-row items-center mt-3 gap-1.5">
            <View className="w-6 h-0.5 bg-slate-200 rounded-full" />
            <View className="w-2 h-2 rounded-full bg-blue-600" />
            <View className="w-6 h-0.5 bg-slate-200 rounded-full" />
          </View>
        </Animated.View>

        {/* Animated Progress Bar */}
        <View className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-2">
          <Animated.View
            style={{
              height: "100%",
              width: barWidth,
              backgroundColor: "#2563EB",
              borderRadius: 999,
            }}
          />
        </View>

        <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-2">
          Initializing Engine...
        </Text>
      </View>

      {/* Bottom Specs Badge */}
      <View className="absolute bottom-10 items-center">
        <View className="px-4 py-2 rounded-full bg-slate-50 border border-slate-200 shadow-sm flex-row items-center gap-2">
          <Ionicons name="shield-checkmark" size={14} color="#059669" />
          <Text className="text-[11px] font-extrabold text-slate-600 uppercase tracking-widest">
            600 DPI • Ultra HD • Govt Compliant
          </Text>
        </View>
      </View>
    </View>
  );
}
