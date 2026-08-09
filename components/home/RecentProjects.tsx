import React from "react";
import {
  FlatList,
  Image,
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

const projects = [
  {
    id: "1",
    title: "SSC Photo Resizer",
    desc: "200x230 • 50 KB Limit",
    badge: "EXAM PRESET",
    badgeColor: "#059669",
    image: require("../../assets/expo-5.jpg"),
    params: {
      presetName: "SSC/UPSC Photo",
      width: "200",
      height: "230",
      targetKB: "50",
    },
  },
  {
    id: "2",
    title: "Passport Sheet A4",
    desc: "16 Copies • 3.5x4.5cm",
    badge: "PRINT SHEET",
    badgeColor: "#2563EB",
    image: require("../../assets/expo-4.jpg"),
    route: "/passport",
  },
  {
    id: "3",
    title: "AI Cutout Profile",
    desc: "Background Removed",
    badge: "AI MAGIC",
    badgeColor: "#9333EA",
    image: require("../../assets/expo-6.jpg"),
    route: "/allTools",
  },
  {
    id: "4",
    title: "IBPS Signature",
    desc: "300x80 • 20 KB Limit",
    badge: "SIGNATURE",
    badgeColor: "#D97706",
    image: require("../../assets/expo-7.jpg"),
    params: {
      presetName: "IBPS Signature",
      width: "300",
      height: "80",
      targetKB: "20",
    },
  },
];

export default function RecentProjects() {
  const { width } = useWindowDimensions();
  const cardWidth = width < 380 ? 160 : 180;

  const handlePressProject = (item: (typeof projects)[0]) => {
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
    <FlatList
      horizontal
      data={projects}
      keyExtractor={(item) => item.id}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{
        paddingRight: 16,
      }}
      renderItem={({ item }) => (
        <Pressable
          onPress={() => handlePressProject(item)}
          className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm mr-4 active:opacity-90"
          style={{ width: cardWidth }}
        >
          {/* Image Thumbnail */}
          <View className="relative h-32 w-full bg-slate-100">
            <Image
              source={item.image}
              resizeMode="cover"
              className="w-full h-full"
            />
            {/* Badge */}
            <View className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md">
              <Text className="text-[9px] font-extrabold text-white">
                {item.badge}
              </Text>
            </View>
          </View>

          {/* Details */}
          <View className="p-3">
            <Text
              numberOfLines={1}
              className="font-extrabold text-slate-900 text-sm"
            >
              {item.title}
            </Text>

            <Text
              numberOfLines={1}
              className="text-xs text-slate-500 mt-0.5 font-medium"
            >
              {item.desc}
            </Text>

            <View className="flex-row items-center mt-2 pt-2 border-t border-slate-100 justify-between">
              <View className="flex-row items-center gap-1">
                <Ionicons name="sparkles" size={12} color="#2563EB" />
                <Text className="text-[10px] font-bold text-blue-600">
                  Open Tool
                </Text>
              </View>
              <Ionicons name="arrow-forward" size={12} color="#2563EB" />
            </View>
          </View>
        </Pressable>
      )}
    />
  );
}