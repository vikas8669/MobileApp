import React, { memo, useCallback } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { PassportSize } from "@/utils/types";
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
    <View style={{ marginTop: 20 }}>
      <View
        style={{
          marginHorizontal: 16,
          marginBottom: 10,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text style={{ fontSize: 15, fontWeight: "700", color: "#0f172a" }}>
          Output Format
        </Text>
        <View
          style={{
            backgroundColor: "#eef2ff",
            paddingHorizontal: 9,
            paddingVertical: 3,
            borderRadius: 999,
            borderWidth: 1,
            borderColor: "#c7d2fe",
          }}
        >
          <Text style={{ fontSize: 11.5, fontWeight: "700", color: "#4338ca" }}>
            {selected.width} × {selected.height} {selected.unit}
          </Text>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}
      >
        {sizes.map((item) => {
          const isSelected = selected.id === item.id;
          return (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.85}
              onPress={() => handleSelect(item)}
              style={{
                minWidth: 148,
                padding: 13,
                borderRadius: 16,
                borderWidth: isSelected ? 1.5 : 1,
                backgroundColor: isSelected ? "#eef2ff" : "#ffffff",
                borderColor: isSelected ? "#4f46e5" : "#e2e8f0",
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 8,
                }}
              >
                <View
                  style={{
                    backgroundColor: isSelected ? "#e0e7ff" : "#f1f5f9",
                    paddingHorizontal: 7,
                    paddingVertical: 3,
                    borderRadius: 7,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 10.5,
                      fontWeight: "800",
                      color: isSelected ? "#4338ca" : "#475569",
                      textTransform: "uppercase",
                    }}
                  >
                    {item.country}
                  </Text>
                </View>

                <View
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: 9,
                    backgroundColor: isSelected ? "#4f46e5" : "#f1f5f9",
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 1,
                    borderColor: isSelected ? "#4f46e5" : "#cbd5e1",
                  }}
                >
                  {isSelected ? (
                    <Text style={{ color: "#ffffff", fontSize: 10.5, fontWeight: "900" }}>
                      ✓
                    </Text>
                  ) : null}
                </View>
              </View>

              <Text
                style={{
                  fontWeight: "700",
                  fontSize: 14,
                  color: isSelected ? "#1e1b4b" : "#0f172a",
                }}
                numberOfLines={1}
              >
                {item.name}
              </Text>

              <Text
                style={{
                  fontSize: 11.5,
                  marginTop: 3,
                  fontWeight: "600",
                  color: isSelected ? "#4f46e5" : "#64748b",
                }}
              >
                {item.width} × {item.height} {item.unit}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
});

export default PhotoSizeSelector;
