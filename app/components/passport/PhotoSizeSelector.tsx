import React, { memo, useCallback } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { PassportSize } from "@/app/utils/types";
import * as Haptics from "expo-haptics";

interface Props {
  sizes: PassportSize[];
  selected: PassportSize;
  onChange: (size: PassportSize) => void;
}

const PhotoSizeSelector = memo(function PhotoSizeSelector({
  sizes,
  selected,
  onChange,
}: Props) {
  const handleSelect = useCallback(
    (item: PassportSize) => {
      Haptics.selectionAsync();
      onChange(item);
    },
    [onChange]
  );

  return (
    <View style={{ marginTop: 24 }}>
      <View style={{ marginHorizontal: 20, marginBottom: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Text style={{ fontSize: 18, fontWeight: "800", color: "#0f172a" }}>
          Select Photo Size
        </Text>
        <Text style={{ fontSize: 13, fontWeight: "700", color: "#2563eb" }}>
          {selected.name} ({selected.width}×{selected.height} {selected.unit})
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
      >
        {sizes.map((item) => {
          const isSelected = selected.id === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => handleSelect(item)}
              style={({ pressed }) => ({
                minWidth: 145,
                padding: 16,
                borderRadius: 16,
                borderWidth: isSelected ? 2 : 1,
                backgroundColor: isSelected ? "#2563eb" : "#f8fafc",
                borderColor: isSelected ? "#1d4ed8" : "#cbd5e1",
                opacity: pressed ? 0.85 : 1,
              })}
            >
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <Text style={{ fontSize: 24 }}>{item.flag}</Text>
                {isSelected && (
                  <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: "#ffffff", alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ color: "#2563eb", fontSize: 12, fontWeight: "900" }}>✓</Text>
                  </View>
                )}
              </View>

              <Text
                style={{
                  fontWeight: "800",
                  fontSize: 15,
                  color: isSelected ? "#2563EB" : "#0f172a",
                }}
                numberOfLines={1}
              >
                {item.name}
              </Text>

              <Text
                style={{
                  fontSize: 12,
                  marginTop: 4,
                  fontWeight: "600",
                  color: isSelected ? "#2563EB" : "#475569",
                }}
              >
                {item.width} × {item.height} {item.unit}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
});

export default PhotoSizeSelector;