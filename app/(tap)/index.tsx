import React, { useRef, useState } from "react";
import {
  Animated,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import HomeHeader, { HomeCategoryStrip } from "@/components/home/HomeHeader";
import HomeCarousel, { CAROUSEL_SLIDES } from "@/components/home/HomeCarousel";
import QuickActionsGrid from "@/components/home/QuickActionItem";
import PremiumCard from "@/components/home/PremiumCard";
import RecentProjects from "@/components/home/RecentProjects";
import { HeaderSearchModal } from "@/components/common/HeaderSearchModal";
import { GovtPresetsModal } from "@/components/home/GovtPresetsModal";

interface HeroShortcut {
  id: string;
  title: string;
  sub: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  bg: string;
  route: string;
}

const HERO_SHORTCUTS: HeroShortcut[] = [
  {
    id: "hs-1",
    title: "Passport",
    sub: "A4 Print Sheet",
    icon: "card",
    color: "#2563EB",
    bg: "#EFF6FF",
    route: "/passport",
  },
  {
    id: "hs-2",
    title: "Resume CV",
    sub: "ATS Templates",
    icon: "document-text",
    color: "#4F46E5",
    bg: "#EEF2FF",
    route: "/resume",
  },
  {
    id: "hs-3",
    title: "AI Studio",
    sub: "BG & KB Fit",
    icon: "sparkles",
    color: "#9333EA",
    bg: "#FAF5FF",
    route: "/allTools",
  },
];

export default function Index() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const slideWidth = Math.min(windowWidth - 32, 460);

  const scrollX = useRef(new Animated.Value(0)).current;
  const [searchVisible, setSearchVisible] = useState(false);
  const [presetsVisible, setPresetsVisible] = useState(false);

  const heroBgColor = scrollX.interpolate({
    inputRange: CAROUSEL_SLIDES.map((_, i) => i * slideWidth),
    outputRange: CAROUSEL_SLIDES.map((slide) => slide.backdropColor),
    extrapolate: "clamp",
  });

  return (
    <View style={{ flex: 1, backgroundColor: "#F8FAFC" }}>
      <StatusBar style="light" />

      {/* Pinned Top Header — transitions color smoothly with carousel swipe */}
      <Animated.View
        style={{
          backgroundColor: heroBgColor,
          paddingTop: insets.top + 8,
          paddingHorizontal: 16,
          paddingBottom: 12,
        }}
      >
        <HomeHeader onSearchPress={() => setSearchVisible(true)} />
      </Animated.View>

      <ScrollView
        style={{ flex: 1, backgroundColor: "#F8FAFC" }}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Dynamic Hero Section with Clean Curved Bottom */}
        <Animated.View
          style={{
            backgroundColor: heroBgColor,
            borderBottomLeftRadius: 28,
            borderBottomRightRadius: 28,
            paddingBottom: 56,
            overflow: "hidden",
          }}
        >
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              top: -20,
              right: -30,
              width: 170,
              height: 170,
              borderRadius: 85,
              backgroundColor: "rgba(255,255,255,0.07)",
            }}
          />

          <View style={{ paddingHorizontal: 16 }}>
            <HomeCategoryStrip onOpenPresets={() => setPresetsVisible(true)} />
            <HomeCarousel scrollX={scrollX} slideWidth={slideWidth} />
          </View>
        </Animated.View>

        {/* Overlapping White Quick Shortcut Cards */}
        <View style={{ paddingHorizontal: 16, marginTop: -38 }}>
          <View
            style={{
              flexDirection: "row",
              gap: 10,
              marginBottom: 22,
            }}
          >
            {HERO_SHORTCUTS.map((item) => (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.88}
                onPress={() => router.push(item.route as any)}
                style={{
                  flex: 1,
                  backgroundColor: "#FFFFFF",
                  borderRadius: 18,
                  padding: 12,
                  borderWidth: 1,
                  borderColor: "#E2E8F0",
                  shadowColor: "#0F172A",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.08,
                  shadowRadius: 10,
                  elevation: 4,
                }}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 12,
                    backgroundColor: item.bg,
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 8,
                  }}
                >
                  <Ionicons name={item.icon} size={18} color={item.color} />
                </View>
                <Text
                  numberOfLines={1}
                  style={{
                    fontSize: 12.5,
                    fontWeight: "800",
                    color: "#0F172A",
                  }}
                >
                  {item.title}
                </Text>
                <Text
                  numberOfLines={1}
                  style={{
                    fontSize: 10.5,
                    fontWeight: "600",
                    color: "#64748B",
                    marginTop: 1,
                  }}
                >
                  {item.sub}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Quick Actions Header */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <View>
              <Text style={{ fontWeight: "900", fontSize: 16, color: "#0F172A" }}>
                Quick Actions
              </Text>
              <Text style={{ fontSize: 11, color: "#64748B", fontWeight: "500", marginTop: 1 }}>
                Studio tools & official exam utilities
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => router.push("/allTools")}
              style={{ flexDirection: "row", alignItems: "center" }}
            >
              <Text style={{ fontWeight: "800", fontSize: 12, color: "#2563EB" }}>
                All Tools
              </Text>
              <Ionicons
                name="chevron-forward"
                size={14}
                color="#2563EB"
                style={{ marginLeft: 2 }}
              />
            </TouchableOpacity>
          </View>

          <QuickActionsGrid />

          {/* Studio Hub & Specs Header */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 14,
              marginBottom: 12,
            }}
          >
            <View>
              <Text style={{ fontWeight: "900", fontSize: 16, color: "#0F172A" }}>
                Studio Hub & Specs
              </Text>
              <Text style={{ fontSize: 11, color: "#64748B", fontWeight: "500", marginTop: 1 }}>
                Ready-to-use workflows & exact dimensions
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => router.push("/allTools")}
              style={{ flexDirection: "row", alignItems: "center" }}
            >
              <Text style={{ fontWeight: "800", fontSize: 12, color: "#2563EB" }}>
                See All
              </Text>
              <Ionicons
                name="chevron-forward"
                size={14}
                color="#2563EB"
                style={{ marginLeft: 2 }}
              />
            </TouchableOpacity>
          </View>

          <RecentProjects onOpenPresets={() => setPresetsVisible(true)} />

          {/* Premium Banner */}
          <View style={{ paddingBottom: 36 }}>
            <PremiumCard />
          </View>
        </View>
      </ScrollView>

      <HeaderSearchModal
        visible={searchVisible}
        onClose={() => setSearchVisible(false)}
      />

      <GovtPresetsModal
        visible={presetsVisible}
        onClose={() => setPresetsVisible(false)}
      />
    </View>
  );
}
