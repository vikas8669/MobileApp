import React, { useState, useEffect } from "react";
import {
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { authService } from "@/services/auth.service";

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Good Morning";
  if (hour >= 12 && hour < 17) return "Good Afternoon";
  if (hour >= 17 && hour < 21) return "Good Evening";
  return "Good Night";
};

const getInitials = (name: string) => {
  if (!name) return "P";
  const parts = name.trim().split(" ");
  if (parts.length >= 2 && parts[1]) {
    return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
  }
  return name.charAt(0).toUpperCase();
};

interface QuickCategory {
  id: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  route?: string;
  action?: "govt-presets";
}

const QUICK_CATEGORIES: QuickCategory[] = [
  { id: "cat-1", label: "Passport", icon: "card-outline", route: "/passport" },
  { id: "cat-2", label: "Resume", icon: "document-text-outline", route: "/resume" },
  { id: "cat-3", label: "Govt Exams", icon: "shield-checkmark-outline", action: "govt-presets" },
  { id: "cat-4", label: "AI Cutout", icon: "sparkles-outline", route: "/allTools" },
  { id: "cat-5", label: "KB Resizer", icon: "resize-outline", route: "/allTools" },
];

export function HomeCategoryStrip({
  onOpenPresets,
}: {
  onOpenPresets?: () => void;
}) {
  const router = useRouter();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ marginBottom: 14 }}
      contentContainerStyle={{
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
      }}
    >
      {QUICK_CATEGORIES.map((cat) => (
        <TouchableOpacity
          key={cat.id}
          activeOpacity={0.8}
          onPress={() => {
            if (cat.action === "govt-presets") {
              onOpenPresets?.();
            } else if (cat.route) {
              router.push(cat.route as any);
            }
          }}
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: "rgba(255,255,255,0.16)",
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.26)",
            paddingHorizontal: 12,
            paddingVertical: 7,
            borderRadius: 999,
          }}
        >
          <Ionicons name={cat.icon} size={14} color="#FFFFFF" />
          <Text
            style={{
              fontSize: 12,
              fontWeight: "700",
              color: "#FFFFFF",
              marginLeft: 6,
            }}
          >
            {cat.label}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

export default function HomeHeader({
  onSearchPress,
}: {
  userName?: string;
  subtitle?: string;
  onNotificationPress?: () => void;
  onSearchPress?: () => void;
  onOpenPresets?: () => void;
}) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isCompact = width < 360;

  const [displayName, setDisplayName] = useState<string>("");
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);

  useEffect(() => {
    async function loadUser() {
      const u = await authService.getUser();
      const token = await authService.getAccessToken();

      if (u && u.name && token) {
        setDisplayName(u.name);
        setIsLoggedIn(true);
      } else {
        setIsLoggedIn(false);
        setDisplayName("Guest");
      }
    }
    loadUser();
  }, []);

  return (
    <View>
      {/* Top Brand + Profile Row */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 12,
        }}
      >
        <View style={{ flex: 1, marginRight: 12 }}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <View
              style={{
                width: 32,
                height: 32,
                borderRadius: 10,
                backgroundColor: "rgba(255,255,255,0.2)",
                borderWidth: 1,
                borderColor: "rgba(255,255,255,0.3)",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="aperture" size={18} color="#FFFFFF" />
            </View>
            <Text
              style={{
                fontSize: isCompact ? 20 : 22,
                fontWeight: "900",
                color: "#FFFFFF",
                letterSpacing: -0.4,
                marginLeft: 8,
              }}
            >
              PrintPix
            </Text>
            <View
              style={{
                backgroundColor: "rgba(255,255,255,0.18)",
                paddingHorizontal: 7,
                paddingVertical: 2,
                borderRadius: 6,
                borderWidth: 1,
                borderColor: "rgba(255,255,255,0.24)",
                marginLeft: 8,
              }}
            >
              <Text
                style={{
                  fontSize: 9.5,
                  fontWeight: "800",
                  color: "#FFFFFF",
                  letterSpacing: 0.6,
                }}
              >
                STUDIO
              </Text>
            </View>
          </View>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginTop: 4,
            }}
          >
            <View
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: "#34D399",
                marginRight: 6,
              }}
            />
            <Text
              numberOfLines={1}
              style={{
                fontSize: 11.5,
                fontWeight: "600",
                color: "rgba(255,255,255,0.88)",
              }}
            >
              {getGreeting()} •{" "}
              {isLoggedIn ? `Hi, ${displayName}` : "Welcome to PrintPix"}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          accessibilityRole="button"
          onPress={() => router.push(isLoggedIn ? "/profile" : "/login")}
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: "rgba(255,255,255,0.18)",
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.32)",
            paddingHorizontal: 8,
            paddingVertical: 6,
            borderRadius: 14,
          }}
        >
          <View
            style={{
              width: 28,
              height: 28,
              borderRadius: 9,
              backgroundColor: "#FFFFFF",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 12.5, fontWeight: "900", color: "#0F172A" }}>
              {isLoggedIn ? getInitials(displayName) : "G"}
            </Text>
          </View>
          <Ionicons
            name="chevron-down"
            size={14}
            color="#FFFFFF"
            style={{ marginLeft: 4 }}
          />
        </TouchableOpacity>
      </View>

      {/* Amazon-style Search Bar Pill */}
      <TouchableOpacity
        activeOpacity={0.9}
        accessibilityRole="search"
        onPress={onSearchPress}
        style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: "#FFFFFF",
          borderRadius: 14,
          paddingHorizontal: 13,
          height: 46,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.14,
          shadowRadius: 8,
          elevation: 4,
        }}
      >
        <Ionicons name="search" size={18} color="#475569" />
        <Text
          numberOfLines={1}
          style={{
            flex: 1,
            marginLeft: 9,
            marginRight: 8,
            fontSize: 13,
            color: "#64748B",
            fontWeight: "500",
          }}
        >
          Search passport, SSC, UPSC, resume...
        </Text>
        <View
          style={{
            backgroundColor: "#EFF6FF",
            paddingHorizontal: 9,
            paddingVertical: 5,
            borderRadius: 9,
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <Ionicons name="sparkles" size={12} color="#2563EB" />
          <Text
            style={{
              fontSize: 10.5,
              fontWeight: "800",
              color: "#2563EB",
              marginLeft: 4,
            }}
          >
            Tools
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}
