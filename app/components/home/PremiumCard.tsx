import React from "react";
import { Pressable, Text, View, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function PremiumCard() {
  const { width } = useWindowDimensions();

  const titleSize = width < 360 ? 22 : 26;

  return (
    <View
      style={{
        backgroundColor: "#2d3a3a",
        borderRadius: 28,
        padding: 22,
        marginVertical: 24,
        shadowColor: "#000",
        shadowOpacity: 0.12,
        shadowRadius: 10,
        shadowOffset: {
          width: 0,
          height: 6,
        },
        elevation: 6,
      }}
    >
      {/* Premium Badge */}
      <View
        style={{
          alignSelf: "flex-start",
          backgroundColor: "#040F0F",
          borderRadius: 999,
          paddingHorizontal: 16,
          paddingVertical: 8,
          flexDirection: "row",
          alignItems: "center",
        }}
      >
        <Ionicons
          name="diamond-outline"
          size={14}
          color="white"
        />

        <Text
          style={{
            color: "white",
            marginLeft: 6,
            fontWeight: "700",
            fontSize: 12,
          }}
        >
          PREMIUM
        </Text>
      </View>

      <Text
        style={{
          color: "white",
          fontWeight: "800",
          fontSize: titleSize,
          marginTop: 18,
        }}
      >
        Unlock All AI Tools
      </Text>

      <Text
        style={{
          color: "#CBD5E1",
          marginTop: 10,
          lineHeight: 22,
        }}
      >
        Unlimited background removal, HD exports,
        faster processing and upcoming AI tools.
      </Text>

      <Pressable
        style={({ pressed }) => ({
          marginTop: 22,
          backgroundColor: "#2ba84a",
          borderRadius: 18,
          paddingVertical: 15,
          justifyContent: "center",
          alignItems: "center",
          opacity: pressed ? 0.85 : 1,
        })}
        onPress={() => alert("Go Pro Coming Soon")}
      >
        <View className="flex-row items-center">
          <Ionicons
            name="rocket-outline"
            size={20}
            color="white"
          />

          <Text
            style={{
              color: "white",
              fontWeight: "800",
              fontSize: 16,
              marginLeft: 8,
            }}
          >
            Upgrade to Pro
          </Text>
        </View>
      </Pressable>
    </View>
  );
}