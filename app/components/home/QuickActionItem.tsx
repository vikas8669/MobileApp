import React from "react";
import {
  FlatList,
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

const actions = [
  {
    id: "1",
    title: "Print & PDF",
    icon: "download-outline",
    color: "#A855F7",
    route: "/(tap)/passport",
  },
  {
    id: "2",
    title: "AI Remove BG",
    icon: "sparkles",
    color: "#8B5CF6",
    route: "/(tap)/passport",
  },
  {
    id: "3",
    title: "Passport",
    icon: "card-outline",
    color: "#3B82F6",
    route: "/(tap)/passport",
  },
  {
    id: "4",
    title: "Social Resize",
    icon: "crop-outline",
    color: "#EC4899",
    comingSoon: true,
  },
  {
    id: "5",
    title: "Photo Editor",
    icon: "layers-outline",
    color: "#10B981",
    comingSoon: true,
  },
  {
    id: "6",
    title: "Collage",
    icon: "images-outline",
    color: "#F59E0B",
    comingSoon: true,
  },
];

export default function QuickActionsGrid() {
  const { width } = useWindowDimensions();

  const iconSize = width < 360 ? 36 : 42;
  const cardWidth = (width - 52) / 3;

  return (
    <FlatList
      data={actions}
      numColumns={3}
      scrollEnabled={false}
      keyExtractor={(item) => item.id}
      columnWrapperStyle={{
        justifyContent: "space-between",
        marginBottom: 16,
      }}
      renderItem={({ item }) => (
        <Pressable
          onPress={() => {
            if (item.comingSoon) {
              alert("Coming Soon...");
              return;
            }

            router.push(item.route as any);
          }}
          style={({ pressed }) => ({
            width: cardWidth,
            backgroundColor: "#fff",
            borderRadius: 20,
            paddingVertical: 18,
            alignItems: "center",
            opacity: pressed ? 0.85 : 1,

            shadowColor: "#000",
            shadowOpacity: 0.05,
            shadowRadius: 8,
            shadowOffset: {
              width: 0,
              height: 3,
            },
            elevation: 3,
          })}
        >
          <View
            style={{
              width: 62,
              height: 62,
              borderRadius: 20,
              backgroundColor: `${item.color}15`,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Ionicons
              name={item.icon as any}
              size={iconSize}
              color={item.color}
            />
          </View>

          <Text
            numberOfLines={2}
            style={{
              marginTop: 10,
              textAlign: "center",
              fontWeight: "700",
              fontSize: 13,
              color: "#2D3A3A",
              paddingHorizontal: 6,
            }}
          >
            {item.title}
          </Text>
        </Pressable>
      )}
    />
  );
}