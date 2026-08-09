import React, { useState, useRef, useCallback } from "react";
import {
  Animated,
  Dimensions,
  FlatList,
  Pressable,
  StatusBar,
  Text,
  View,
  ViewToken,
} from "react-native";
import { router, Stack } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface Slide {
  id: string;
  step: string;
  title: string;
  subtitle: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  accentColor: string;
}

const SLIDES: Slide[] = [
  {
    id: "1",
    step: "01",
    title: "Upload & Pick Photo",
    subtitle: "Gallery or Live Camera",
    description: "Capture directly from camera or select photos from your device gallery.",
    icon: "cloud-upload-outline",
    accentColor: "#2563EB",
  },
  {
    id: "2",
    step: "02",
    title: "AI Background Removal",
    subtitle: "1-Tap Cutout & Color",
    description: "AI removes background instantly and applies official passport solid colors.",
    icon: "sparkles-outline",
    accentColor: "#7C3AED",
  },
  {
    id: "3",
    step: "03",
    title: "Govt & Exam Presets",
    subtitle: "SSC, UPSC, IBPS & Visa",
    description: "Select from 60+ official presets for Passport, Visa, PAN Card, and Exams.",
    icon: "card-outline",
    accentColor: "#059669",
  },
  {
    id: "4",
    step: "04",
    title: "Target KB & Crop Tool",
    subtitle: "Exact 20KB & 50KB Limits",
    description: "Framing D-Pad positioning, aspect ratio lock, and target KB compression.",
    icon: "options-outline",
    accentColor: "#D97706",
  },
  {
    id: "5",
    step: "05",
    title: "A4 Passport Sheet Print",
    subtitle: "8, 16, 32 & 52 Copies",
    description: "Generate ultra-HD A4 print sheets ready for download, print, or share.",
    icon: "print-outline",
    accentColor: "#2563EB",
  },
];

function OnboardingSlide({ item }: { item: Slide; index: number }) {
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideY    = useRef(new Animated.Value(24)).current;
  const iconScale = useRef(new Animated.Value(0.8)).current;

  React.useEffect(() => {
    const t = setTimeout(() => {
      Animated.parallel([
        Animated.timing(fadeAnim,  { toValue: 1, duration: 420, useNativeDriver: true }),
        Animated.spring(slideY,    { toValue: 0, tension: 70, friction: 10, useNativeDriver: true }),
        Animated.spring(iconScale, { toValue: 1, tension: 65, friction: 8,  useNativeDriver: true }),
      ]).start();
    }, 60);
    return () => clearTimeout(t);
  }, [fadeAnim, iconScale, slideY]);

  return (
    <View style={{ width: SCREEN_WIDTH }} className="px-6 justify-center items-center flex-1">
      <Animated.View
        style={{
          opacity: fadeAnim,
          transform: [{ translateY: slideY }],
        }}
        className="items-center w-full max-w-sm"
      >
        {/* Step Badge */}
        <View className="bg-blue-50 px-4 py-1.5 rounded-full border border-blue-100 mb-6">
          <Text className="text-[11px] font-black text-blue-600 uppercase tracking-widest">
            STEP {item.step} OF 05
          </Text>
        </View>

        {/* Icon Circle */}
        <Animated.View
          style={{ transform: [{ scale: iconScale }], backgroundColor: `${item.accentColor}12` }}
          className="w-28 h-28 rounded-3xl justify-center items-center mb-6 shadow-sm border border-slate-100"
        >
          <Ionicons name={item.icon} size={52} color={item.accentColor} />
        </Animated.View>

        {/* Subtitle */}
        <Text className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
          {item.subtitle}
        </Text>

        {/* Title */}
        <Text className="text-3xl font-black text-slate-900 text-center leading-tight mb-3">
          {item.title}
        </Text>

        {/* Subtle Decorative Line */}
        <View className="w-8 h-1 bg-blue-600 rounded-full mb-4 opacity-80" />

        {/* Description */}
        <Text className="text-base font-medium text-slate-500 text-center leading-relaxed px-2">
          {item.description}
        </Text>
      </Animated.View>
    </View>
  );
}

export default function OnboardingScreen() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const btnScale    = useRef(new Animated.Value(1)).current;

  const handleFinish = useCallback(async () => {
    try { await SecureStore.setItemAsync("onboarding_completed", "true"); } catch {}
    router.replace("/login");
  }, []);

  const handleNext = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.sequence([
      Animated.timing(btnScale, { toValue: 0.96, duration: 70, useNativeDriver: true }),
      Animated.timing(btnScale, { toValue: 1,    duration: 70, useNativeDriver: true }),
    ]).start();
    if (currentIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      handleFinish();
    }
  }, [btnScale, currentIndex, handleFinish]);

  const handleSkip = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    handleFinish();
  }, [handleFinish]);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index !== null) {
        setCurrentIndex(viewableItems[0].index);
      }
    }
  ).current;

  const isLast = currentIndex === SLIDES.length - 1;

  return (
    <View className="flex-1 bg-white">
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

      {/* Header Bar - Positioned slightly lower for clean spacing */}
      <View className="flex-row items-center justify-between px-6 pt-16 pb-4">
        {/* Brand Header Pill */}
        <View className="flex-row items-center bg-slate-50 px-3.5 py-2 rounded-2xl border border-slate-200/80">
          <View className="w-7 h-7 rounded-xl bg-blue-600 justify-center items-center mr-2">
            <Ionicons name="sparkles" size={14} color="#FFF" />
          </View>
          <Text className="text-slate-900 text-base font-black tracking-tight">PrintPix</Text>
        </View>

        {/* Skip Button - Shifted down with header padding */}
        {!isLast && (
          <Pressable
            onPress={handleSkip}
            className="px-4 py-2 rounded-full bg-slate-100 border border-slate-200/80 active:opacity-70"
          >
            <Text className="text-slate-600 text-xs font-extrabold">Skip</Text>
          </Pressable>
        )}
      </View>

      {/* Slides View */}
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => <OnboardingSlide item={item} index={index} />}
        style={{ flex: 1 }}
      />

      {/* Bottom Controls */}
      <View className="px-6 pb-12">
        {/* Pagination Dots */}
        <View className="flex-row justify-center items-center mb-8 gap-2">
          {SLIDES.map((_, i) => {
            const active = i === currentIndex;
            return (
              <View
                key={i}
                className={`h-2 rounded-full transition-all ${
                  active ? "w-8 bg-blue-600" : "w-2 bg-slate-200"
                }`}
              />
            );
          })}
        </View>

        {/* Primary CTA Button */}
        <Animated.View style={{ transform: [{ scale: btnScale }] }}>
          <Pressable
            onPress={handleNext}
            className="h-14 rounded-2xl bg-blue-600 flex-row items-center justify-center active:opacity-90 shadow-lg shadow-blue-500/25"
          >
            <Text className="text-white text-base font-black mr-2">
              {isLast ? "Get Started" : "Continue"}
            </Text>
            <View className="w-8 h-8 rounded-full bg-white/20 items-center justify-center">
              <Ionicons name={isLast ? "rocket" : "arrow-forward"} size={16} color="#FFF" />
            </View>
          </Pressable>
        </Animated.View>

        {isLast && (
          <Text className="text-slate-400 text-[11px] font-bold text-center mt-3 uppercase tracking-wider">
            No account required • Instant Studio Tools
          </Text>
        )}
      </View>
    </View>
  );
}
