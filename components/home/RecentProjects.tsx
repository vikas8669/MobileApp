import React from "react";
import {
  FlatList,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

interface SpecWorkflow {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  specOne: string;
  specTwo: string;
  icon: keyof typeof Ionicons.glyphMap;
  accentColor: string;
  tintBg: string;
  route?: string;
  params?: Record<string, string>;
}

const SPEC_WORKFLOWS: SpecWorkflow[] = [
  {
    id: "spec-1",
    title: "SSC Photo Spec",
    subtitle: "Official Exam Format",
    tag: "EXAM",
    specOne: "200×230 px",
    specTwo: "≤ 50 KB",
    icon: "shield-checkmark",
    accentColor: "#059669",
    tintBg: "#ECFDF5",
    params: {
      presetName: "SSC/UPSC Photo",
      width: "200",
      height: "230",
      targetKB: "50",
    },
  },
  {
    id: "spec-2",
    title: "A4 Print Sheet",
    subtitle: "Multi-Copy Passport",
    tag: "PRINT",
    specOne: "35×45 mm",
    specTwo: "16–52 Copies",
    icon: "print",
    accentColor: "#2563EB",
    tintBg: "#EFF6FF",
    route: "/passport",
  },
  {
    id: "spec-3",
    title: "AI BG Cutout",
    subtitle: "Instant Backdrop Swap",
    tag: "AI",
    specOne: "HD Edges",
    specTwo: "1-Tap BG",
    icon: "sparkles",
    accentColor: "#9333EA",
    tintBg: "#FAF5FF",
    route: "/allTools",
  },
  {
    id: "spec-4",
    title: "IBPS Signature",
    subtitle: "Banking Exam Ready",
    tag: "SIGN",
    specOne: "300×80 px",
    specTwo: "≤ 20 KB",
    icon: "create",
    accentColor: "#D97706",
    tintBg: "#FFFBEB",
    params: {
      presetName: "IBPS Signature",
      width: "300",
      height: "80",
      targetKB: "20",
    },
  },
];

export default function RecentProjects({
  onOpenPresets,
}: {
  onOpenPresets?: () => void;
}) {
  const { width } = useWindowDimensions();
  const cardWidth = width < 380 ? 168 : 182;

  const handlePressSpec = (item: SpecWorkflow) => {
    if (item.params) {
      router.push({
        pathname: "/allTools",
        params: item.params,
      });
    } else if (item.route) {
      router.push(item.route as any);
    }
  };

  return (
    <View>
      {/* Modern 2-Column Studio Bento Cards */}
      <View style={{ flexDirection: "row", gap: 12, marginBottom: 16 }}>
        {/* Bento 1: ATS Resume Studio */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => router.push("/resume" as any)}
          style={{
            flex: 1,
            backgroundColor: "#FFFFFF",
            borderRadius: 22,
            padding: 14,
            borderWidth: 1,
            borderColor: "#E2E8F0",
            shadowColor: "#0F172A",
            shadowOffset: { width: 0, height: 3 },
            shadowOpacity: 0.06,
            shadowRadius: 8,
            elevation: 3,
          }}
        >
          <View
            style={{
              backgroundColor: "#EEF2FF",
              borderRadius: 14,
              padding: 10,
              marginBottom: 12,
              borderWidth: 1,
              borderColor: "#E0E7FF",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 8,
              }}
            >
              <View
                style={{
                  backgroundColor: "#4F46E5",
                  paddingHorizontal: 7,
                  paddingVertical: 2,
                  borderRadius: 999,
                }}
              >
                <Text style={{ fontSize: 9, fontWeight: "800", color: "#FFFFFF" }}>
                  5 TEMPLATES
                </Text>
              </View>
              <Ionicons name="document-text" size={16} color="#4F46E5" />
            </View>
            <View style={{ gap: 4 }}>
              <View style={{ height: 5, width: "62%", borderRadius: 3, backgroundColor: "#4F46E5" }} />
              <View style={{ height: 3.5, width: "90%", borderRadius: 2, backgroundColor: "#A5B4FC" }} />
              <View style={{ height: 3.5, width: "74%", borderRadius: 2, backgroundColor: "#C7D2FE" }} />
            </View>
          </View>

          <Text style={{ fontSize: 14, fontWeight: "800", color: "#0F172A" }}>
            ATS Resume Studio
          </Text>
          <Text
            numberOfLines={2}
            style={{ fontSize: 11, color: "#64748B", fontWeight: "500", marginTop: 2, lineHeight: 15 }}
          >
            LaTeX, Executive & Tech layouts in A4 PDF
          </Text>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: 10,
              paddingTop: 8,
              borderTopWidth: 1,
              borderTopColor: "#F1F5F9",
            }}
          >
            <Text style={{ fontSize: 11, fontWeight: "800", color: "#4F46E5" }}>
              Build Resume
            </Text>
            <Ionicons name="arrow-forward" size={13} color="#4F46E5" />
          </View>
        </TouchableOpacity>

        {/* Bento 2: Official Exam Specs */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => (onOpenPresets ? onOpenPresets() : router.push("/allTools" as any))}
          style={{
            flex: 1,
            backgroundColor: "#FFFFFF",
            borderRadius: 22,
            padding: 14,
            borderWidth: 1,
            borderColor: "#E2E8F0",
            shadowColor: "#0F172A",
            shadowOffset: { width: 0, height: 3 },
            shadowOpacity: 0.06,
            shadowRadius: 8,
            elevation: 3,
          }}
        >
          <View
            style={{
              backgroundColor: "#ECFDF5",
              borderRadius: 14,
              padding: 10,
              marginBottom: 12,
              borderWidth: 1,
              borderColor: "#D1FAE5",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 8,
              }}
            >
              <View
                style={{
                  backgroundColor: "#059669",
                  paddingHorizontal: 7,
                  paddingVertical: 2,
                  borderRadius: 999,
                }}
              >
                <Text style={{ fontSize: 9, fontWeight: "800", color: "#FFFFFF" }}>
                  VERIFIED
                </Text>
              </View>
              <Ionicons name="shield-checkmark" size={16} color="#059669" />
            </View>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
              {["SSC", "UPSC", "IBPS"].map((exam) => (
                <View
                  key={exam}
                  style={{
                    backgroundColor: "#FFFFFF",
                    paddingHorizontal: 6,
                    paddingVertical: 2,
                    borderRadius: 5,
                    borderWidth: 1,
                    borderColor: "#A7F3D0",
                  }}
                >
                  <Text style={{ fontSize: 8.5, fontWeight: "800", color: "#065F46" }}>
                    {exam}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <Text style={{ fontSize: 14, fontWeight: "800", color: "#0F172A" }}>
            Govt Exam Hub
          </Text>
          <Text
            numberOfLines={2}
            style={{ fontSize: 11, color: "#64748B", fontWeight: "500", marginTop: 2, lineHeight: 15 }}
          >
            1-tap official photo & signature dimensions
          </Text>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: 10,
              paddingTop: 8,
              borderTopWidth: 1,
              borderTopColor: "#F1F5F9",
            }}
          >
            <Text style={{ fontSize: 11, fontWeight: "800", color: "#059669" }}>
              Explore Specs
            </Text>
            <Ionicons name="arrow-forward" size={13} color="#059669" />
          </View>
        </TouchableOpacity>
      </View>

      {/* Modern Horizontal Spec Cards */}
      <FlatList
        horizontal
        data={SPEC_WORKFLOWS}
        keyExtractor={(item) => item.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingRight: 8 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => handlePressSpec(item)}
            style={{
              width: cardWidth,
              backgroundColor: "#FFFFFF",
              borderRadius: 20,
              padding: 14,
              marginRight: 12,
              borderWidth: 1,
              borderColor: "#E2E8F0",
              shadowColor: "#0F172A",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.05,
              shadowRadius: 6,
              elevation: 2,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 12,
              }}
            >
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 13,
                  backgroundColor: item.tintBg,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons name={item.icon} size={20} color={item.accentColor} />
              </View>

              <View
                style={{
                  backgroundColor: item.tintBg,
                  paddingHorizontal: 8,
                  paddingVertical: 3,
                  borderRadius: 999,
                }}
              >
                <Text
                  style={{
                    fontSize: 9.5,
                    fontWeight: "800",
                    color: item.accentColor,
                    letterSpacing: 0.5,
                  }}
                >
                  {item.tag}
                </Text>
              </View>
            </View>

            <Text numberOfLines={1} style={{ fontSize: 14, fontWeight: "800", color: "#0F172A" }}>
              {item.title}
            </Text>
            <Text
              numberOfLines={1}
              style={{ fontSize: 11, fontWeight: "500", color: "#64748B", marginTop: 2 }}
            >
              {item.subtitle}
            </Text>

            <View style={{ flexDirection: "row", gap: 6, marginTop: 10 }}>
              <View
                style={{
                  backgroundColor: "#F8FAFC",
                  borderWidth: 1,
                  borderColor: "#E2E8F0",
                  paddingHorizontal: 7,
                  paddingVertical: 3,
                  borderRadius: 7,
                }}
              >
                <Text style={{ fontSize: 10, fontWeight: "700", color: "#334155" }}>
                  {item.specOne}
                </Text>
              </View>
              <View
                style={{
                  backgroundColor: "#F8FAFC",
                  borderWidth: 1,
                  borderColor: "#E2E8F0",
                  paddingHorizontal: 7,
                  paddingVertical: 3,
                  borderRadius: 7,
                }}
              >
                <Text style={{ fontSize: 10, fontWeight: "700", color: "#334155" }}>
                  {item.specTwo}
                </Text>
              </View>
            </View>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginTop: 12,
                paddingTop: 9,
                borderTopWidth: 1,
                borderTopColor: "#F1F5F9",
              }}
            >
              <Text style={{ fontSize: 11, fontWeight: "700", color: item.accentColor }}>
                Launch Tool
              </Text>
              <Ionicons name="arrow-forward-circle" size={16} color={item.accentColor} />
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
