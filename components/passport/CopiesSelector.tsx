import React, { memo, useCallback } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

interface Props {
  copies: number;
  onChange: (value: number) => void;
}

const PRESETS = [4, 8, 12, 16, 32, 52];

const CopiesSelector = memo(function CopiesSelector({ copies, onChange }: Props) {
  const decrease = useCallback(() => {
    if (copies > 1) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onChange(copies - 1);
    }
  }, [copies, onChange]);

  const increase = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onChange(copies + 1);
  }, [copies, onChange]);

  const setPreset = useCallback(
    (val: number) => {
      Haptics.selectionAsync();
      onChange(val);
    },
    [onChange]
  );

  return (
    <View style={{ marginHorizontal: 16, marginTop: 20 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 10,
        }}
      >
        <Text style={{ fontSize: 15, fontWeight: "700", color: "#0f172a" }}>
          Print Copies
        </Text>
        <Text style={{ fontSize: 12, fontWeight: "600", color: "#64748b" }}>
          Photos per sheet
        </Text>
      </View>

      {/* Preset Pills */}
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 12 }}>
        {PRESETS.map((count) => {
          const isSelected = copies === count;
          return (
            <TouchableOpacity
              key={count}
              activeOpacity={0.85}
              onPress={() => setPreset(count)}
              style={{
                flex: 1,
                paddingVertical: 10,
                borderRadius: 12,
                borderWidth: isSelected ? 1.5 : 1,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: isSelected ? "#eef2ff" : "#ffffff",
                borderColor: isSelected ? "#4f46e5" : "#e2e8f0",
              }}
            >
              <Text
                style={{
                  fontWeight: "700",
                  fontSize: 14,
                  color: isSelected ? "#4338ca" : "#334155",
                }}
              >
                {count}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Stepper Control */}
      <View
        style={{
          height: 54,
          borderRadius: 14,
          backgroundColor: "#ffffff",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 12,
          borderWidth: 1,
          borderColor: "#e2e8f0",
        }}
      >
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={decrease}
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            backgroundColor: "#f1f5f9",
            borderWidth: 1,
            borderColor: "#e2e8f0",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Ionicons name="remove" size={18} color="#0f172a" />
        </TouchableOpacity>

        <View style={{ flexDirection: "row", alignItems: "baseline", gap: 6 }}>
          <Text style={{ fontSize: 20, fontWeight: "800", color: "#0f172a" }}>
            {copies}
          </Text>
          <Text style={{ fontSize: 12, fontWeight: "600", color: "#64748b" }}>
            copies
          </Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={increase}
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            backgroundColor: "#4f46e5",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Ionicons name="add" size={18} color="#ffffff" />
        </TouchableOpacity>
      </View>
    </View>
  );
});

export default CopiesSelector;
