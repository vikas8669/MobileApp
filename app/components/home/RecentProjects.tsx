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

const projects = [
  {
    id: "1",
    title: "Photo Editor",
    image: require("../../../assets/expo-5.jpg"),
  },
  {
    id: "2",
    title: "Passport Photo",
    image: require("../../../assets/expo-4.jpg"),
  },
  {
    id: "3",
    title: "AI Remove BG",
    image: require("../../../assets/expo-7.jpg"),
  },
  {
    id: "4",
    title: "Collage",
    image: require("../../../assets/expo-6.jpg"),
  },
];

export default function RecentProjects() {
  const { width } = useWindowDimensions();

  const cardWidth = width < 380 ? 145 : 165;
  const imageHeight = width < 380 ? 120 : 140;

  return (
    <FlatList
      horizontal
      data={projects}
      keyExtractor={(item) => item.id}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{
        paddingRight: 20,
      }}
      renderItem={({ item }) => (
        <Pressable
          onPress={() => alert(item.title)}
          style={({ pressed }) => ({
            width: cardWidth,
            marginRight: 16,
            borderRadius: 22,
            backgroundColor: "#fff",
            overflow: "hidden",
            opacity: pressed ? 0.85 : 1,

            shadowColor: "#000",
            shadowOpacity: 0.08,
            shadowRadius: 8,
            shadowOffset: {
              width: 0,
              height: 4,
            },
            elevation: 4,
          })}
        >
          <Image
            source={item.image}
            resizeMode="cover"
            style={{
              width: "100%",
              height: imageHeight,
            }}
          />

          <View className="rounded-full"
            style={{
              padding: 14,
            }}
          >
            <Text
              numberOfLines={1}
              style={{
                fontWeight: "700",
                fontSize: 15,
                color: "#2D3A3A",
              }}
            >
              {item.title}
            </Text>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginTop: 8,
              }}
            >
              <Ionicons
                name="time-outline"
                size={14}
                color="#64748B"
              />

              <Text
                style={{
                  marginLeft: 5,
                  color: "#64748B",
                  fontSize: 12,
                }}
              >
                Recently Edited
              </Text>
            </View>
          </View>
        </Pressable>
      )}
    />
  );
}