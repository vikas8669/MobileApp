import React, { useCallback, useRef, useState } from "react";
import {
  Animated,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { router, Stack } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface OnboardingItem {
  id: string;
  tag: string;
  title: string;
  description: string;
  highlights: string[];
  stageColor: string;
  accentColor: string;
  mockupType: "passport" | "ai" | "resume" | "resizer";
}

const SLIDES: OnboardingItem[] = [
  {
    id: "1",
    tag: "PASSPORT STUDIO",
    title: "Frame & Print Passport Sheets",
    description:
      "Upload any portrait, crop cleanly with drag-and-zoom controls, and export ready-to-print A4 or 4×6 sheets.",
    highlights: ["Drag & zoom crop", "Up to 52 copies", "600 DPI A4 PDF"],
    stageColor: "#1E1B4B",
    accentColor: "#4F46E5",
    mockupType: "passport",
  },
  {
    id: "2",
    tag: "AI CUTOUT",
    title: "Instant Studio Backdrops",
    description:
      "Remove busy backgrounds in one tap and swap to pure white, studio blue, or soft neutral tones effortlessly.",
    highlights: ["HD edge cutout", "5 studio tones", "Clean portraits"],
    stageColor: "#4C1D95",
    accentColor: "#7C3AED",
    mockupType: "ai",
  },
  {
    id: "3",
    tag: "RESUME PRO",
    title: "ATS-Ready Resume Builder",
    description:
      "Choose from 5 verified layouts—Classic LaTeX, Executive, Minimal, and Tech—and download exact A4 PDFs.",
    highlights: ["5 ATS templates", "Live preview", "Instant PDF"],
    stageColor: "#0F172A",
    accentColor: "#2563EB",
    mockupType: "resume",
  },
  {
    id: "4",
    tag: "SMART RESIZER",
    title: "Exact Pixel & KB Compliance",
    description:
      "Hit strict 20 KB or 50 KB file limits and official SSC, UPSC, IBPS, or Visa dimensions without blur.",
    highlights: ["Target KB fit", "60+ presets", "Zero distortion"],
    stageColor: "#064E3B",
    accentColor: "#059669",
    mockupType: "resizer",
  },
];

function SlideMockupCard({ type }: { type: OnboardingItem["mockupType"] }) {
  if (type === "passport") {
    return (
      <View
        style={{
          width: "100%",
          maxWidth: 310,
          backgroundColor: "rgba(255,255,255,0.10)",
          borderRadius: 22,
          padding: 16,
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.18)",
          flexDirection: "row",
          gap: 12,
          alignItems: "center",
        }}
      >
        {/* Left: Crop Reticle Card */}
        <View
          style={{
            width: 96,
            height: 122,
            borderRadius: 14,
            backgroundColor: "#FFFFFF",
            alignItems: "center",
            justifyContent: "center",
            borderWidth: 2,
            borderColor: "#818CF8",
            position: "relative",
          }}
        >
          <View
            style={{
              width: 34,
              height: 34,
              borderRadius: 17,
              backgroundColor: "#E0E7FF",
              marginBottom: 6,
            }}
          />
          <View
            style={{
              width: 54,
              height: 28,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              backgroundColor: "#C7D2FE",
            }}
          />
          <View
            style={{
              position: "absolute",
              bottom: 6,
              backgroundColor: "#4F46E5",
              paddingHorizontal: 6,
              paddingVertical: 2,
              borderRadius: 999,
            }}
          >
            <Text style={{ fontSize: 8.5, fontWeight: "800", color: "#FFFFFF" }}>
              35×45 mm
            </Text>
          </View>
        </View>

        {/* Right: Mini A4 Sheet Preview */}
        <View style={{ flex: 1, gap: 8 }}>
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 12,
              padding: 8,
            }}
          >
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 6 }}>
              <Text style={{ fontSize: 9, fontWeight: "800", color: "#0F172A" }}>
                A4 PRINT SHEET
              </Text>
              <Text style={{ fontSize: 9, fontWeight: "800", color: "#4F46E5" }}>
                600 DPI
              </Text>
            </View>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <View
                  key={i}
                  style={{
                    width: 22,
                    height: 28,
                    borderRadius: 3,
                    backgroundColor: "#EEF2FF",
                    borderWidth: 1,
                    borderStyle: "dashed",
                    borderColor: "#818CF8",
                  }}
                />
              ))}
            </View>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Ionicons name="checkmark-circle" size={14} color="#34D399" />
            <Text style={{ fontSize: 11, fontWeight: "600", color: "#E0E7FF" }}>
              Top-aligned PDF ready
            </Text>
          </View>
        </View>
      </View>
    );
  }

  if (type === "ai") {
    return (
      <View
        style={{
          width: "100%",
          maxWidth: 310,
          backgroundColor: "rgba(255,255,255,0.10)",
          borderRadius: 22,
          padding: 16,
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.18)",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Ionicons name="sparkles" size={16} color="#DDD6FE" />
            <Text style={{ fontSize: 12, fontWeight: "800", color: "#FFFFFF" }}>
              AI Background Studio
            </Text>
          </View>
          <View style={{ backgroundColor: "rgba(52,211,153,0.22)", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 }}>
            <Text style={{ fontSize: 9.5, fontWeight: "800", color: "#6EE7B7" }}>
              HD CUTOUT
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
          <View
            style={{
              width: 78,
              height: 92,
              borderRadius: 14,
              backgroundColor: "#DCEAFE",
              alignItems: "center",
              justifyContent: "flex-end",
              overflow: "hidden",
              borderWidth: 2,
              borderColor: "#FFFFFF",
            }}
          >
            <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: "#4C1D95", marginBottom: 4 }} />
            <View style={{ width: 46, height: 32, borderTopLeftRadius: 18, borderTopRightRadius: 18, backgroundColor: "#5B21B6" }} />
          </View>

          <View style={{ flex: 1, gap: 8 }}>
            <Text style={{ fontSize: 11, fontWeight: "600", color: "#EDE9FE" }}>
              Select Backdrop Tone
            </Text>
            <View style={{ flexDirection: "row", gap: 7 }}>
              {["#FFFFFF", "#DCEAFE", "#E2E8F0", "#FEF9C3"].map((hex) => (
                <View
                  key={hex}
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 13,
                    backgroundColor: hex,
                    borderWidth: 2,
                    borderColor: hex === "#DCEAFE" ? "#A78BFA" : "rgba(255,255,255,0.5)",
                  }}
                />
              ))}
            </View>
            <Text style={{ fontSize: 10.5, fontWeight: "600", color: "rgba(255,255,255,0.78)" }}>
              Clean hair & shoulder edges
            </Text>
          </View>
        </View>
      </View>
    );
  }

  if (type === "resume") {
    return (
      <View
        style={{
          width: "100%",
          maxWidth: 310,
          backgroundColor: "rgba(255,255,255,0.08)",
          borderRadius: 22,
          padding: 16,
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.16)",
          flexDirection: "row",
          gap: 12,
          alignItems: "center",
        }}
      >
        {/* Mini Resume Paper */}
        <View
          style={{
            width: 102,
            height: 128,
            backgroundColor: "#FFFFFF",
            borderRadius: 10,
            padding: 10,
            justifyContent: "space-between",
          }}
        >
          <View style={{ alignItems: "center", borderBottomWidth: 1, borderBottomColor: "#E2E8F0", paddingBottom: 6 }}>
            <View style={{ width: 52, height: 6, borderRadius: 3, backgroundColor: "#0F172A", marginBottom: 3 }} />
            <View style={{ width: 70, height: 3, borderRadius: 2, backgroundColor: "#94A3B8" }} />
          </View>
          <View style={{ gap: 4 }}>
            <View style={{ width: 38, height: 4, borderRadius: 2, backgroundColor: "#2563EB" }} />
            <View style={{ width: "100%", height: 3, borderRadius: 2, backgroundColor: "#CBD5E1" }} />
            <View style={{ width: "82%", height: 3, borderRadius: 2, backgroundColor: "#CBD5E1" }} />
          </View>
          <View style={{ gap: 4 }}>
            <View style={{ width: 42, height: 4, borderRadius: 2, backgroundColor: "#2563EB" }} />
            <View style={{ width: "92%", height: 3, borderRadius: 2, backgroundColor: "#CBD5E1" }} />
            <View style={{ width: "70%", height: 3, borderRadius: 2, backgroundColor: "#CBD5E1" }} />
          </View>
        </View>

        <View style={{ flex: 1, gap: 7 }}>
          {["Classic ATS (LaTeX)", "Executive Corporate", "Tech Modern"].map((tpl) => (
            <View
              key={tpl}
              style={{
                backgroundColor: "rgba(255,255,255,0.12)",
                borderRadius: 9,
                paddingHorizontal: 10,
                paddingVertical: 7,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Text numberOfLines={1} style={{ fontSize: 10.5, fontWeight: "700", color: "#FFFFFF", flex: 1 }}>
                {tpl}
              </Text>
              <Ionicons name="checkmark-circle" size={13} color="#60A5FA" />
            </View>
          ))}
        </View>
      </View>
    );
  }

  return (
    <View
      style={{
        width: "100%",
        maxWidth: 310,
        backgroundColor: "rgba(255,255,255,0.10)",
        borderRadius: 22,
        padding: 16,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.18)",
      }}
    >
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <Text style={{ fontSize: 12, fontWeight: "800", color: "#FFFFFF" }}>
          Smart KB Compressor
        </Text>
        <View style={{ backgroundColor: "#10B981", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 }}>
          <Text style={{ fontSize: 9.5, fontWeight: "800", color: "#FFFFFF" }}>
            EXACT FIT
          </Text>
        </View>
      </View>

      <View style={{ backgroundColor: "#FFFFFF", borderRadius: 12, padding: 12, marginBottom: 10 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 6 }}>
          <Text style={{ fontSize: 11, fontWeight: "700", color: "#334155" }}>
            200 × 230 px
          </Text>
          <Text style={{ fontSize: 11, fontWeight: "800", color: "#059669" }}>
            48.2 KB / 50 KB ✓
          </Text>
        </View>
        <View style={{ height: 6, backgroundColor: "#E2E8F0", borderRadius: 999, overflow: "hidden" }}>
          <View style={{ width: "92%", height: "100%", backgroundColor: "#10B981", borderRadius: 999 }} />
        </View>
      </View>

      <View style={{ flexDirection: "row", gap: 6 }}>
        {["SSC", "UPSC", "IBPS", "PAN"].map((tag) => (
          <View
            key={tag}
            style={{
              flex: 1,
              backgroundColor: "rgba(255,255,255,0.16)",
              paddingVertical: 5,
              borderRadius: 8,
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 10, fontWeight: "800", color: "#ECFDF5" }}>
              {tag}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export default function OnboardingScreen() {
  const { width: screenWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const stageBgColor = scrollX.interpolate({
    inputRange: SLIDES.map((_, i) => i * screenWidth),
    outputRange: SLIDES.map((s) => s.stageColor),
    extrapolate: "clamp",
  });

  const handleFinish = useCallback(async () => {
    try {
      if (Platform.OS === "web") {
        localStorage.setItem("onboarding_completed", "true");
      } else {
        await SecureStore.setItemAsync("onboarding_completed", "true");
      }
    } catch {}
    router.replace("/login");
  }, []);

  const goToIndex = useCallback(
    (index: number) => {
      const safe = Math.max(0, Math.min(index, SLIDES.length - 1));
      setCurrentIndex(safe);
      scrollViewRef.current?.scrollTo({
        x: safe * screenWidth,
        animated: true,
      });
    },
    [screenWidth]
  );

  const handleNext = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (currentIndex < SLIDES.length - 1) {
      goToIndex(currentIndex + 1);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      handleFinish();
    }
  }, [currentIndex, goToIndex, handleFinish]);

  const handleSkip = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    handleFinish();
  }, [handleFinish]);

  const handleScrollSync = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offset = event.nativeEvent.contentOffset.x;
    const idx = Math.round(offset / screenWidth);
    if (idx >= 0 && idx < SLIDES.length && idx !== currentIndex) {
      setCurrentIndex(idx);
    }
  };

  const activeSlide = SLIDES[currentIndex];
  const isLast = currentIndex === SLIDES.length - 1;

  return (
    <Animated.View style={{ flex: 1, backgroundColor: stageBgColor }}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="light-content" />

      {/* Top Brand + Skip Bar */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 20,
          paddingTop: insets.top + 12,
          paddingBottom: 10,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              backgroundColor: "rgba(255,255,255,0.18)",
              borderWidth: 1,
              borderColor: "rgba(255,255,255,0.28)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="aperture" size={18} color="#FFFFFF" />
          </View>
          <Text style={{ fontSize: 18, fontWeight: "900", color: "#FFFFFF", letterSpacing: -0.3 }}>
            PrintPix
          </Text>
        </View>

        {!isLast ? (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleSkip}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 7,
              borderRadius: 999,
              backgroundColor: "rgba(255,255,255,0.14)",
              borderWidth: 1,
              borderColor: "rgba(255,255,255,0.24)",
            }}
          >
            <Text style={{ color: "#FFFFFF", fontSize: 12, fontWeight: "700" }}>
              Skip
            </Text>
          </TouchableOpacity>
        ) : (
          <View style={{ paddingHorizontal: 10, paddingVertical: 5 }}>
            <Text style={{ color: "rgba(255,255,255,0.75)", fontSize: 11.5, fontWeight: "700" }}>
              Ready to Start
            </Text>
          </View>
        )}
      </View>

      {/* Upper Swipeable Hero Mockups */}
      <Animated.ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          {
            useNativeDriver: false,
            listener: handleScrollSync,
          }
        )}
        scrollEventThrottle={16}
        style={{ flex: 1 }}
      >
        {SLIDES.map((item, index) => (
          <View
            key={item.id}
            style={{
              width: screenWidth,
              alignItems: "center",
              justifyContent: "center",
              paddingHorizontal: 22,
            }}
          >
            <View
              style={{
                backgroundColor: "rgba(255,255,255,0.16)",
                borderWidth: 1,
                borderColor: "rgba(255,255,255,0.25)",
                paddingHorizontal: 11,
                paddingVertical: 4,
                borderRadius: 999,
                marginBottom: 14,
              }}
            >
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: "800",
                  color: "#FFFFFF",
                  letterSpacing: 1,
                }}
              >
                0{index + 1} · {item.tag}
              </Text>
            </View>

            <SlideMockupCard type={item.mockupType} />
          </View>
        ))}
      </Animated.ScrollView>

      {/* Lower White SaaS Sheet */}
      <View
        style={{
          backgroundColor: "#FFFFFF",
          borderTopLeftRadius: 30,
          borderTopRightRadius: 30,
          paddingHorizontal: 24,
          paddingTop: 24,
          paddingBottom: Math.max(insets.bottom + 16, 26),
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -6 },
          shadowOpacity: 0.14,
          shadowRadius: 16,
          elevation: 12,
        }}
      >
        {/* Animated Pagination Pills */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 16 }}>
          {SLIDES.map((slide, idx) => {
            const dotWidth = scrollX.interpolate({
              inputRange: [
                (idx - 1) * screenWidth,
                idx * screenWidth,
                (idx + 1) * screenWidth,
              ],
              outputRange: [8, 26, 8],
              extrapolate: "clamp",
            });
            const dotOpacity = scrollX.interpolate({
              inputRange: [
                (idx - 1) * screenWidth,
                idx * screenWidth,
                (idx + 1) * screenWidth,
              ],
              outputRange: [0.3, 1, 0.3],
              extrapolate: "clamp",
            });

            return (
              <TouchableOpacity
                key={slide.id}
                activeOpacity={0.8}
                onPress={() => goToIndex(idx)}
              >
                <Animated.View
                  style={{
                    height: 7,
                    width: dotWidth,
                    opacity: dotOpacity,
                    borderRadius: 999,
                    backgroundColor: activeSlide.accentColor,
                  }}
                />
              </TouchableOpacity>
            );
          })}
        </View>

        <Text
          style={{
            fontSize: 25,
            fontWeight: "900",
            color: "#0F172A",
            lineHeight: 31,
            letterSpacing: -0.4,
            marginBottom: 8,
          }}
        >
          {activeSlide.title}
        </Text>

        <Text
          style={{
            fontSize: 13.5,
            fontWeight: "500",
            color: "#475569",
            lineHeight: 20,
            marginBottom: 14,
          }}
        >
          {activeSlide.description}
        </Text>

        {/* Feature Chips */}
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
          {activeSlide.highlights.map((feat) => (
            <View
              key={feat}
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: "#F8FAFC",
                borderWidth: 1,
                borderColor: "#E2E8F0",
                paddingHorizontal: 10,
                paddingVertical: 5,
                borderRadius: 999,
                gap: 5,
              }}
            >
              <Ionicons name="checkmark-circle" size={13} color={activeSlide.accentColor} />
              <Text style={{ fontSize: 11.5, fontWeight: "700", color: "#334155" }}>
                {feat}
              </Text>
            </View>
          ))}
        </View>

        {/* Bottom Action Row */}
        <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
          {currentIndex > 0 && (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => goToIndex(currentIndex - 1)}
              style={{
                width: 52,
                height: 52,
                borderRadius: 14,
                backgroundColor: "#F1F5F9",
                borderWidth: 1,
                borderColor: "#E2E8F0",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="arrow-back" size={20} color="#0F172A" />
            </TouchableOpacity>
          )}

          <TouchableOpacity
            activeOpacity={0.88}
            onPress={handleNext}
            style={{
              flex: 1,
              height: 52,
              borderRadius: 14,
              backgroundColor: activeSlide.accentColor,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              shadowColor: activeSlide.accentColor,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.28,
              shadowRadius: 10,
              elevation: 4,
            }}
          >
            <Text style={{ color: "#FFFFFF", fontSize: 15.5, fontWeight: "800", marginRight: 8 }}>
              {isLast ? "Get Started" : "Continue"}
            </Text>
            <Ionicons
              name={isLast ? "rocket-outline" : "arrow-forward"}
              size={18}
              color="#FFFFFF"
            />
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );
}
