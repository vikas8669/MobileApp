import React, { useState } from "react";
import {
  FlatList,
  Pressable,
  Text,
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
    title: "Editor Workshop",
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
    title: "A4 Passport Print",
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

  const iconSize = width < 360 ? 24 : 28;
  const cardWidth = (width - 48) / 3;

  return (
    <>
      <FlatList
        data={actions}
        numColumns={3}
        scrollEnabled={false}
        keyExtractor={(item) => item.id}
        columnWrapperStyle={{
          justifyContent: "space-between",
          marginBottom: 14,
        }}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => {
              if (item.action === "govt-presets-modal") {
                setShowPresetsModal(true);
              } else if (item.route) {
                router.push(item.route as any);
              }
            }}
            className="bg-white rounded-3xl p-3.5 items-center justify-between border border-slate-100 shadow-sm active:scale-95"
            style={{
              width: cardWidth,
              minHeight: 115,
            }}
          >
            {/* Badge */}
            <View className="self-end bg-slate-100 px-1.5 py-0.5 rounded-full">
              <Text className="text-[9px] font-bold text-slate-600">
                {item.badge}
              </Text>
            </View>

            {/* Icon Circle */}
            <View
              className="w-12 h-12 rounded-2xl justify-center items-center my-1"
              style={{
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
              className="text-xs font-extrabold text-slate-800 text-center leading-tight"
            >
              {item.title}
            </Text>
          </Pressable>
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