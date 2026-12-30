import React, { useEffect, useRef } from "react";
import { Animated, Easing, Image, Platform, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { authService } from "@/services/auth.service";

interface CapabilityChip {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  tint: string;
  chipBg: string;
  chipBorder: string;
}

const CAPABILITIES: CapabilityChip[] = [
  {
    icon: "print-outline",
    label: "600 DPI PDF",
    tint: "#2563EB",
    chipBg: "#EFF6FF",
    chipBorder: "#DBEAFE",
  },
  {
    icon: "sparkles-outline",
    label: "AI Cutout",
    tint: "#7C3AED",
    chipBg: "#F5F3FF",
    chipBorder: "#EDE9FE",
  },
  {
    icon: "document-text-outline",
    label: "ATS Resumes",
    tint: "#059669",
    chipBg: "#ECFDF5",
    chipBorder: "#D1FAE5",
  },
];

async function getOnboardingCompleted(): Promise<boolean> {
  if (Platform.OS === "web") {
    try {
      return localStorage.getItem("onboarding_completed") === "true";
    } catch {
      return false;
    }
  }
  const value = await SecureStore.getItemAsync("onboarding_completed");
  return value === "true";
}

async function resolveInitialRoute(): Promise<"/onboarding" | "/login" | "/(tap)"> {
  try {
    const isAuthenticated = await authService.isAuthenticated();
    if (isAuthenticated) {
      return "/(tap)";
    }

    const onboardingDone = await getOnboardingCompleted();
    if (!onboardingDone) {
      return "/onboarding";
    }
    return "/login";
  } catch {
    return "/onboarding";
  }
}

export default function SplashScreen() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const trackWidth = Math.min(width - 88, 248);

  const logoScale = useRef(new Animated.Value(0.86)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const ringPulse = useRef(new Animated.Value(1)).current;
  const ringOpacity = useRef(new Animated.Value(0.5)).current;
  const meshDrift = useRef(new Animated.Value(0)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleY = useRef(new Animated.Value(14)).current;
  const chromeOpacity = useRef(new Animated.Value(0)).current;
  const progressRatio = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let active = true;

    const introSequence = Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          tension: 68,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 300,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(titleOpacity, {
          toValue: 1,
          duration: 320,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(titleY, {
          toValue: 0,
          tension: 76,
          friction: 9,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(chromeOpacity, {
        toValue: 1,
        duration: 280,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]);

    const pulseLoop = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(ringPulse, {
            toValue: 1.16,
            duration: 1400,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(ringPulse, {
            toValue: 1,
            duration: 1400,
            easing: Easing.in(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(ringOpacity, {
            toValue: 0.14,
            duration: 1400,
            useNativeDriver: true,
          }),
          Animated.timing(ringOpacity, {
            toValue: 0.5,
            duration: 1400,
            useNativeDriver: true,
          }),
        ]),
      ])
    );

    const meshLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(meshDrift, {
          toValue: 1,
          duration: 3200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(meshDrift, {
          toValue: 0,
          duration: 3200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    const progressAnim = Animated.timing(progressRatio, {
      toValue: 1,
      duration: 1450,
      delay: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });

    introSequence.start();
    pulseLoop.start();
    meshLoop.start();
    progressAnim.start();

    const minimumSplashDelay = new Promise<void>((resolve) => setTimeout(resolve, 1750));

    Promise.all([minimumSplashDelay, resolveInitialRoute()]).then(([, nextRoute]) => {
      if (active) {
        router.replace(nextRoute);
      }
    });

    return () => {
      active = false;
      introSequence.stop();
      pulseLoop.stop();
      meshLoop.stop();
      progressAnim.stop();
    };
  }, [
    chromeOpacity,
    logoOpacity,
    logoScale,
    meshDrift,
    progressRatio,
    ringOpacity,
    ringPulse,
    titleOpacity,
    titleY,
  ]);

  const topOrbTranslateY = meshDrift.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 12],
  });
  const bottomOrbTranslateX = meshDrift.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 14],
  });
  const fillTranslateX = progressRatio.interpolate({
    inputRange: [0, 1],
    outputRange: [-trackWidth / 2, 0],
  });

  return (
    <View
      style={[
        styles.root,
        {
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 24,
        },
      ]}
    >
      <StatusBar style="dark" />

      {/* Layered Pastel White SaaS Color Mixers */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.orbBase,
          styles.orbAzureOuter,
          { transform: [{ translateY: topOrbTranslateY }] },
        ]}
      />
      <Animated.View
        pointerEvents="none"
        style={[
          styles.orbBase,
          styles.orbAzureInner,
          { transform: [{ translateY: topOrbTranslateY }] },
        ]}
      />
      <View pointerEvents="none" style={[styles.orbBase, styles.orbIndigoWash]} />
      <View pointerEvents="none" style={[styles.orbBase, styles.orbVioletMist]} />
      <Animated.View
        pointerEvents="none"
        style={[
          styles.orbBase,
          styles.orbMintOuter,
          { transform: [{ translateX: bottomOrbTranslateX }] },
        ]}
      />
      <Animated.View
        pointerEvents="none"
        style={[
          styles.orbBase,
          styles.orbCyanWash,
          { transform: [{ translateX: bottomOrbTranslateX }] },
        ]}
      />

      {/* Precision Center White Luminance & Calibration Hairlines */}
      <View pointerEvents="none" style={styles.centerHaloOuter} />
      <View pointerEvents="none" style={styles.centerHaloInner} />

      {/* Hero SaaS Stage */}
      <View style={styles.heroWrap}>
        {/* Animated Halo + Elevated White Emblem Pedestal */}
        <View style={styles.logoStage}>
          <Animated.View
            style={[
              styles.pulseRing,
              {
                opacity: ringOpacity,
                transform: [{ scale: ringPulse }],
              },
            ]}
          />

          <Animated.View
            style={[
              styles.logoPedestal,
              {
                opacity: logoOpacity,
                transform: [{ scale: logoScale }],
              },
            ]}
          >
            <Image
              source={require("../assets/icon.png")}
              style={styles.logoImage}
              resizeMode="cover"
            />
            <View style={styles.verifiedSparkDot}>
              <Ionicons name="sparkles" size={11} color="#FFFFFF" />
            </View>
          </Animated.View>
        </View>

        {/* Wordmark, SaaS Studio Tag & Subtitle */}
        <Animated.View
          style={[
            styles.brandTextWrap,
            {
              opacity: titleOpacity,
              transform: [{ translateY: titleY }],
            },
          ]}
        >
          <View style={styles.eyebrowPill}>
            <View style={styles.eyebrowDot} />
            <Text style={styles.eyebrowText}>PRINTPIX CLOUD STUDIO</Text>
          </View>

          <View style={styles.wordmarkRow}>
            <Text style={styles.wordmarkText}>PrintPix</Text>
            <View style={styles.proBadge}>
              <Text style={styles.proBadgeText}>PRO</Text>
            </View>
          </View>

          <Text style={styles.subtitleText}>
            Passport Sheets · AI Cutouts · ATS Resumes
          </Text>
        </Animated.View>

        {/* Smooth 60fps White/Azure SaaS Progress Bar */}
        <Animated.View
          style={[
            styles.progressSection,
            {
              opacity: chromeOpacity,
              width: trackWidth,
            },
          ]}
        >
          <View style={[styles.progressTrack, { width: trackWidth }]}>
            <Animated.View
              style={[
                styles.progressFill,
                {
                  width: trackWidth,
                  transform: [{ translateX: fillTranslateX }, { scaleX: progressRatio }],
                },
              ]}
            >
              <View style={styles.progressAccentTip} />
            </Animated.View>
          </View>

          <Text style={styles.loadingCaption}>Preparing 600 DPI workspace...</Text>
        </Animated.View>
      </View>

      {/* Bottom Floating White SaaS Capability Cards & Trust Line */}
      <Animated.View
        style={[
          styles.bottomDock,
          {
            opacity: chromeOpacity,
            bottom: insets.bottom + 20,
          },
        ]}
      >
        <View style={styles.chipsRow}>
          {CAPABILITIES.map((cap) => (
            <View key={cap.label} style={styles.capabilityCard}>
              <View
                style={[
                  styles.capabilityIconWrap,
                  { backgroundColor: cap.chipBg, borderColor: cap.chipBorder },
                ]}
              >
                <Ionicons name={cap.icon} size={13} color={cap.tint} />
              </View>
              <Text style={styles.capabilityLabel}>{cap.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.trustRow}>
          <Ionicons name="shield-checkmark-outline" size={12} color="#94A3B8" />
          <Text style={styles.trustText}>High-Resolution Print & Encrypted Sync</Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    overflow: "hidden",
  },
  orbBase: {
    position: "absolute",
  },
  orbAzureOuter: {
    top: -130,
    right: -110,
    width: 360,
    height: 360,
    borderRadius: 180,
    backgroundColor: "rgba(14, 165, 233, 0.085)",
  },
  orbAzureInner: {
    top: -60,
    right: -45,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: "rgba(37, 99, 235, 0.075)",
  },
  orbIndigoWash: {
    top: -95,
    left: -115,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "rgba(99, 102, 241, 0.065)",
  },
  orbVioletMist: {
    top: "26%",
    right: -135,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "rgba(139, 92, 246, 0.055)",
  },
  orbMintOuter: {
    bottom: -140,
    left: -105,
    width: 350,
    height: 350,
    borderRadius: 175,
    backgroundColor: "rgba(16, 185, 129, 0.07)",
  },
  orbCyanWash: {
    bottom: -85,
    right: -95,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "rgba(56, 189, 248, 0.075)",
  },
  centerHaloOuter: {
    position: "absolute",
    width: 316,
    height: 316,
    borderRadius: 158,
    borderWidth: 1,
    borderColor: "rgba(226, 232, 240, 0.72)",
    backgroundColor: "rgba(255, 255, 255, 0.72)",
  },
  centerHaloInner: {
    position: "absolute",
    width: 224,
    height: 224,
    borderRadius: 112,
    borderWidth: 1,
    borderColor: "rgba(219, 234, 254, 0.7)",
    backgroundColor: "rgba(255, 255, 255, 0.9)",
  },
  heroWrap: {
    alignItems: "center",
    width: "100%",
  },
  logoStage: {
    width: 128,
    height: 128,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  pulseRing: {
    position: "absolute",
    width: 116,
    height: 116,
    borderRadius: 34,
    borderWidth: 1.5,
    borderColor: "rgba(37, 99, 235, 0.28)",
    backgroundColor: "rgba(239, 246, 255, 0.55)",
  },
  logoPedestal: {
    width: 96,
    height: 96,
    borderRadius: 28,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#1D4ED8",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
  logoImage: {
    width: 78,
    height: 78,
    borderRadius: 22,
  },
  verifiedSparkDot: {
    position: "absolute",
    top: -4,
    right: -4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#2563EB",
    borderWidth: 2.5,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#2563EB",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.28,
    shadowRadius: 6,
    elevation: 4,
  },
  brandTextWrap: {
    alignItems: "center",
  },
  eyebrowPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 12,
  },
  eyebrowDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#2563EB",
  },
  eyebrowText: {
    fontSize: 10.5,
    fontWeight: "700",
    color: "#475569",
    letterSpacing: 1.2,
  },
  wordmarkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  wordmarkText: {
    fontSize: 36,
    fontWeight: "900",
    color: "#0F172A",
    letterSpacing: -1,
  },
  proBadge: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 9,
  },
  proBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#1D4ED8",
    letterSpacing: 0.9,
  },
  subtitleText: {
    fontSize: 13.5,
    fontWeight: "500",
    color: "#64748B",
    marginTop: 7,
    textAlign: "center",
  },
  progressSection: {
    alignItems: "center",
    marginTop: 32,
  },
  progressTrack: {
    height: 5,
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#2563EB",
    borderRadius: 999,
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  progressAccentTip: {
    width: 36,
    height: "100%",
    backgroundColor: "#38BDF8",
    opacity: 0.85,
  },
  loadingCaption: {
    fontSize: 11.5,
    fontWeight: "600",
    color: "#64748B",
    marginTop: 10,
    letterSpacing: 0.2,
  },
  bottomDock: {
    position: "absolute",
    left: 16,
    right: 16,
    alignItems: "center",
    gap: 12,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
  },
  capabilityCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.94)",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    gap: 6,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  capabilityIconWrap: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  capabilityLabel: {
    fontSize: 11.5,
    fontWeight: "700",
    color: "#1E293B",
  },
  trustRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  trustText: {
    fontSize: 11,
    fontWeight: "500",
    color: "#94A3B8",
  },
});
