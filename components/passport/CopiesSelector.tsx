import React, { memo, useCallback } from "react";
import { Pressable, Text, View } from "react-native";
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
    <View style={{ marginHorizontal: 20, marginTop: 24 }}>
      <Text style={{ fontSize: 18, fontWeight: "800", color: "#0f172a", marginBottom: 12 }}>
        Print Copies
      </Text>

      {/* Preset Pills */}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
        {PRESETS.map((count) => {
          const isSelected = copies === count;
          return (
            <Pressable
              key={count}
              onPress={() => setPreset(count)}
              style={({ pressed }) => ({
                minWidth: 48,
                flex: 1,
                paddingHorizontal: 12,
                paddingVertical: 12,
                borderRadius: 14,
                borderWidth: isSelected ? 2 : 1,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: isSelected ? "#2563eb" : "#f8fafc",
                borderColor: isSelected ? "#1d4ed8" : "#94a3b8",
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Text
                style={{
                  fontWeight: "800",
                  fontSize: 16,
                  color: isSelected ? "#2563EB" : "#0f172a",
                }}
              >
                {count}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Stepper Control */}
      <View
        style={{
          height: 60,
          borderRadius: 16,
          backgroundColor: "#ffffff",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 16,
          borderWidth: 1,
          borderColor: "#cbd5e1",
        }}
      >
        <Pressable
          onPress={decrease}
          style={({ pressed }) => ({
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor: "#e2e8f0",
            borderWidth: 1,
            borderColor: "#94a3b8",
            alignItems: "center",
            justifyContent: "center",
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <Ionicons name="remove" size={22} color="#0f172a" />
        </Pressable>

        <View style={{ alignItems: "center" }}>
          <Text style={{ fontSize: 22, fontWeight: "900", color: "#2BA84A" }}>{copies}</Text>
          <Text style={{ fontSize: 11, fontWeight: "700", color: "#475569", textTransform: "uppercase" }}>
            Total Copies
          </Text>
        </View>

        <Pressable
          onPress={increase}
          style={({ pressed }) => ({
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor: "#2563eb",
            alignItems: "center",
            justifyContent: "center",
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <Ionicons name="add" size={22} color="black" />
        </Pressable>
      </View>
    </View>
  );
});

export default CopiesSelector;