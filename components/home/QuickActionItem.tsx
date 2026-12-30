import React, { useState } from "react";
import {
  FlatList,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { GovtPresetsModal } from "./GovtPresetsModal";

const actions = [
  {
    id: "1",
    title: "Resume Maker",
    icon: "document-text-outline",
    color: "#2563EB",
    badge: "NEW",
    route: "/resume",
  },
  {
    id: "2",
    title: "Editor Studio",
    icon: "options-outline",
    color: "#4F46E5",
    badge: "PRO",
    route: "/allTools",
  },
  {
    id: "3",
    title: "AI Remove BG",
    icon: "sparkles",
    color: "#9333EA",
    badge: "AI",
    route: "/allTools",
  },
  {
    id: "4",
    title: "Govt Presets",
    icon: "card-outline",
    color: "#059669",
    badge: "SSC/UPSC",
    action: "govt-presets-modal",
  },
  {
    id: "5",
    title: "A4 Passport",
    icon: "print-outline",
    color: "#D97706",
    badge: "Sheet",
    route: "/passport",
  },
  {
    id: "6",
    title: "KB Resizer",
    icon: "resize-outline",
    color: "#DC2626",
    badge: "Target",
    route: "/allTools",
  },
];

export default function QuickActionsGrid() {
  const { width } = useWindowDimensions();
  const [showPresetsModal, setShowPresetsModal] = useState(false);

  const iconSize = width < 360 ? 22 : 26;
  const cardWidth = Math.floor((width - 32 - 20) / 3);

  return (
    <>
      <FlatList
        data={actions}
        numColumns={3}
        scrollEnabled={false}
        keyExtractor={(item) => item.id}
        columnWrapperStyle={{
          justifyContent: "space-between",
          marginBottom: 10,
        }}
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              if (item.action === "govt-presets-modal") {
                setShowPresetsModal(true);
              } else if (item.route) {
                router.push(item.route as any);
              }
            }}
            style={{
              width: cardWidth,
              minHeight: 112,
              backgroundColor: "#FFFFFF",
              borderRadius: 20,
              padding: 10,
              alignItems: "center",
              justifyContent: "space-between",
              borderWidth: 1,
              borderColor: "#E2E8F0",
              shadowColor: "#0F172A",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.04,
              shadowRadius: 6,
              elevation: 2,
            }}
          >
            {/* Badge */}
            <View
              style={{
                alignSelf: "flex-end",
                backgroundColor: "#F1F5F9",
                paddingHorizontal: 6,
                paddingVertical: 2,
                borderRadius: 999,
              }}
            >
              <Text style={{ fontSize: 9, fontWeight: "700", color: "#475569" }}>
                {item.badge}
              </Text>
            </View>

            {/* Icon Circle */}
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                justifyContent: "center",
                alignItems: "center",
                marginVertical: 4,
                backgroundColor: `${item.color}15`,
              }}
            >
              <Ionicons
                name={item.icon as any}
                size={iconSize}
                color={item.color}
              />
            </View>

            {/* Title */}
            <Text
              numberOfLines={2}
              style={{
                fontSize: 11.5,
                fontWeight: "800",
                color: "#1E293B",
                textAlign: "center",
                lineHeight: 15,
              }}
            >
              {item.title}
            </Text>
          </TouchableOpacity>
        )}
      />

      {/* Govt Presets Popup Modal */}
      <GovtPresetsModal
        visible={showPresetsModal}
        onClose={() => setShowPresetsModal(false)}
      />
    </>
  );
}
