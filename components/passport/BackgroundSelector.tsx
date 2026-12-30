import React, { memo, useCallback } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import * as Haptics from "expo-haptics";

interface Props {
  selectedColor: string;
  onChangeColor: (color: string) => void;
}

export const BACKGROUND_COLORS = [
  { id: "white", name: "Pure White", hex: "#FFFFFF" },
  { id: "off-white", name: "Soft White", hex: "#F8FAFC" },
  { id: "light-blue", name: "Studio Blue", hex: "#DCEAFE" },
  { id: "light-gray", name: "Cool Gray", hex: "#E2E8F0" },
  { id: "cream", name: "Warm Cream", hex: "#FEF9C3" },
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
    <View style={{ marginHorizontal: 16, marginTop: 18 }}>
      <Text style={{ fontSize: 15, fontWeight: "700", color: "#0f172a", marginBottom: 10 }}>
        Backdrop Tone
      </Text>

      <View style={{ flexDirection: "row", gap: 8 }}>
        {BACKGROUND_COLORS.map((item) => {
          const isSelected = selectedColor.toLowerCase() === item.hex.toLowerCase();
          return (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.85}
              onPress={() => handleSelect(item.hex)}
              style={{
                flex: 1,
                paddingVertical: 8,
                paddingHorizontal: 4,
                borderRadius: 14,
                alignItems: "center",
                borderWidth: isSelected ? 1.5 : 1,
                backgroundColor: isSelected ? "#eef2ff" : "#ffffff",
                borderColor: isSelected ? "#4f46e5" : "#e2e8f0",
              }}
            >
              <View
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: isSelected ? "#4f46e5" : "#cbd5e1",
                  marginBottom: 4,
                  backgroundColor: item.hex,
                }}
              />
              <Text
                style={{
                  fontSize: 10.5,
                  fontWeight: "600",
                  color: isSelected ? "#4338ca" : "#475569",
                }}
                numberOfLines={1}
              >
                {item.name.split(" ")[0]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
});

export default BackgroundSelector;
