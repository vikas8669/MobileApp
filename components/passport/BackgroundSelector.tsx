import React, { memo, useCallback } from "react";
import { Pressable, Text, View } from "react-native";
import * as Haptics from "expo-haptics";

interface Props {
  selectedColor: string;
  onChangeColor: (color: string) => void;
}

export const BACKGROUND_COLORS = [
  { id: "white", name: "White", hex: "#FFFFFF" },
  { id: "off-white", name: "Off-White", hex: "#F8FAFC" },
  { id: "light-blue", name: "Light Blue", hex: "#DCEAFE" },
  { id: "light-gray", name: "Light Gray", hex: "#E2E8F0" },
  { id: "cream", name: "Cream", hex: "#FEF9C3" },
];

const BackgroundSelector = memo(function BackgroundSelector({
  selectedColor,
  onChangeColor,
}: Props) {
  const handleSelect = useCallback(
    (hex: string) => {
      Haptics.selectionAsync();
      onChangeColor(hex);
    },
    [onChangeColor]
  );

  return (
    <View className="mx-5 mt-6">
      <Text className="text-lg font-bold text-slate-900 mb-3">
        Passport Background Color
      </Text>

      <View className="flex-row gap-3">
        {BACKGROUND_COLORS.map((item) => {
          const isSelected = selectedColor.toLowerCase() === item.hex.toLowerCase();
          return (
            <Pressable
              key={item.id}
              onPress={() => handleSelect(item.hex)}
              style={({ pressed }) => ({
                flex: 1,
                padding: 8,
                borderRadius: 16,
                alignItems: "center",
                borderWidth: 1,
                backgroundColor: isSelected ? "#eff6ff" : "#ffffff",
                borderColor: isSelected ? "#2563eb" : "#e2e8f0",
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <View
                className="w-8 h-8 rounded-full border border-slate-300 mb-1"
                style={{ backgroundColor: item.hex }}
              />
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "600",
                  color: isSelected ? "#1d4ed8" : "#475569",
                }}
                numberOfLines={1}
              >
                {item.name}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
});

export default BackgroundSelector;
