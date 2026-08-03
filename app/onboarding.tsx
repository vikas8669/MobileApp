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
}

const SLIDES: Slide[] = [
  {
    id: "1", step: "01",
    title: "Upload Your Photo",
    subtitle: "Gallery or Camera",
    description: "Select from gallery or capture live using your camera with a single tap.",
    icon: "cloud-upload-outline",
  },
  {
    id: "2", step: "02",
    title: "AI Background Removal",
    subtitle: "Smart Auto-Cutout",
    description: "AI removes backgrounds instantly — apply official passport colors in one tap.",
    icon: "sparkles-outline",
  },
  {
    id: "3", step: "03",
    title: "Choose Country Standard",
    subtitle: "60+ Official Sizes",
    description: "India Passport, US Visa, Schengen, PAN Card and more — exact official specs.",
    icon: "earth-outline",
  },
  {
    id: "4", step: "04",
    title: "Align & Adjust Photo",
    subtitle: "Face Guide + Controls",
    description: "Use face oval guide and pan/zoom controls for perfect official compliance.",
    icon: "scan-outline",
  },
  {
    id: "5", step: "05",
    title: "Print 600 DPI PDF",
    subtitle: "Share Instantly",
    description: "Generate ultra-HD A4 or 4×6 photo sheets with cut lines, ready to print anywhere.",
    icon: "print-outline",
  },
];

function OnboardingSlide({ item }: { item: Slide; index: number }) {
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideY    = useRef(new Animated.Value(32)).current;
  const iconScale = useRef(new Animated.Value(0.75)).current;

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
    <View style={{ width: SCREEN_WIDTH, paddingHorizontal: 22, flex: 1, justifyContent: "center" }}>
      <Animated.View style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideY }],
        backgroundColor: "#fff",
        borderRadius: 28,
        paddingVertical: 36,
        paddingHorizontal: 28,
        borderWidth: 1,
        borderColor: "#e5e7eb",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.07,
        shadowRadius: 18,
        elevation: 5,
      }}>
        {/* Step badge */}
        <View style={{
          backgroundColor: "#f3f4f6",
          paddingHorizontal: 14, paddingVertical: 6,
          borderRadius: 999, borderWidth: 1, borderColor: "#e5e7eb",
          marginBottom: 28,
        }}>
          <Text style={{ color: "#374151", fontSize: 10, fontWeight: "800", letterSpacing: 2.5, textTransform: "uppercase" }}>
            STEP {item.step} OF 05
          </Text>
        </View>

        {/* Icon */}
        <Animated.View style={{
          transform: [{ scale: iconScale }],
          width: 110, height: 110, borderRadius: 999,
          backgroundColor: "#111",
          alignItems: "center", justifyContent: "center",
          marginBottom: 28,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.14,
          shadowRadius: 18,
          elevation: 10,
        }}>
          <Ionicons name={item.icon} size={48} color="#fff" />
        </Animated.View>

        {/* Subtitle */}
        <Text style={{ color: "#9ca3af", fontSize: 11, fontWeight: "800", letterSpacing: 2, textTransform: "uppercase", marginBottom: 10 }}>
          {item.subtitle}
        </Text>

        {/* Title */}
        <Text style={{ color: "#111", fontSize: 24, fontWeight: "900", textAlign: "center", lineHeight: 32, marginBottom: 16 }}>
          {item.title}
        </Text>

        {/* Divider */}
        <View style={{ width: 40, height: 3, borderRadius: 999, backgroundColor: "#111", marginBottom: 16 }} />

        {/* Description */}
        <Text style={{ color: "#6b7280", fontSize: 14, fontWeight: "500", textAlign: "center", lineHeight: 22 }}>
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
    router.replace("/(tap)");
  }, []);

  const handleNext = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.sequence([
      Animated.timing(btnScale, { toValue: 0.95, duration: 70, useNativeDriver: true }),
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
    <View style={{ flex: 1, backgroundColor: "#f9fafb" }}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />

      {/* Header */}
      <View style={{
        flexDirection: "row", alignItems: "center", justifyContent: "space-between",
        paddingHorizontal: 22, paddingTop: 56, paddingBottom: 8,
      }}>
        {/* Logo */}
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <View style={{
            width: 34, height: 34, borderRadius: 10,
            backgroundColor: "#111",
            alignItems: "center", justifyContent: "center", marginRight: 8,
          }}>
            <Ionicons name="camera" size={17} color="#fff" />
          </View>
          <Text style={{ color: "#111", fontSize: 19, fontWeight: "900" }}>PrintPix</Text>
        </View>

        {/* Skip */}
        {!isLast && (
          <Pressable
            onPress={handleSkip}
            style={({ pressed }) => ({
              opacity: pressed ? 0.6 : 1,
              paddingVertical: 7, paddingHorizontal: 14,
              borderRadius: 10, backgroundColor: "#fff",
              borderWidth: 1, borderColor: "#e5e7eb",
            })}
          >
            <Text style={{ color: "#6b7280", fontSize: 13, fontWeight: "700" }}>Skip</Text>
          </Pressable>
        )}
      </View>

      {/* Slides */}
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        horizontal pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => <OnboardingSlide item={item} index={index} />}
        style={{ flex: 1 }}
      />

      {/* Bottom controls */}
      <View style={{ paddingHorizontal: 22, paddingBottom: 44 }}>
        {/* Dots */}
        <View style={{ flexDirection: "row", justifyContent: "center", alignItems: "center", marginBottom: 22, gap: 6 }}>
          {SLIDES.map((_, i) => {
            const active = i === currentIndex;
            return (
              <View key={i} style={{
                width: active ? 28 : 7, height: 7,
                borderRadius: 999,
                backgroundColor: active ? "#111" : "#d1d5db",
              }} />
            );
          })}
        </View>

        {/* CTA */}
        <Animated.View style={{ transform: [{ scale: btnScale }] }}>
          <Pressable
            onPress={handleNext}
            style={({ pressed }) => ({
              height: 56, borderRadius: 18,
              backgroundColor: "#111",
              flexDirection: "row", alignItems: "center", justifyContent: "center",
              opacity: pressed ? 0.88 : 1,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.18,
              shadowRadius: 14,
              elevation: 8,
            })}
          >
            <Text style={{ color: "#fff", fontSize: 16, fontWeight: "900", marginRight: 10 }}>
              {isLast ? "Start Using PrintPix" : "Continue"}
            </Text>
            <View style={{
              width: 30, height: 30, borderRadius: 999,
              backgroundColor: "rgba(255,255,255,0.15)",
              alignItems: "center", justifyContent: "center",
            }}>
              <Ionicons name={isLast ? "rocket-outline" : "arrow-forward"} size={16} color="#fff" />
            </View>
          </Pressable>
        </Animated.View>

        {isLast && (
          <Text style={{ color: "#c0c0c0", fontSize: 11, fontWeight: "600", textAlign: "center", marginTop: 12 }}>
            No account needed · Works offline
          </Text>
        )}
      </View>
    </View>
  );
}
