import React, { memo, useMemo } from "react";
import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AverageRating } from "@/types/feedback.types";

interface Props {
  data: AverageRating;
}

const RatingSummaryBanner = memo(function RatingSummaryBanner({ data }: Props) {
  const avg = data.averageRating ?? 0;
  const total = data.totalCount ?? 0;
  const stars = useMemo(() => Math.round(avg), [avg]);
  const pct = useMemo(() => Math.min(100, Math.max(0, (avg / 5) * 100)).toFixed(0), [avg]);

  return (
    <View
      style={{
        backgroundColor: "#ffffff",
        borderRadius: 20,
        padding: 18,
        marginBottom: 18,
        borderWidth: 1,
        borderColor: "#e2e8f0",
        flexDirection: "row",
        alignItems: "center",
        gap: 16,
        shadowColor: "#0f172a",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
      }}
    >
      {/* Score Pill */}
      <View
        style={{
          width: 78,
          height: 78,
          borderRadius: 20,
          backgroundColor: "#0f172a",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={{ color: "#ffffff", fontSize: 25, fontWeight: "800" }}>
          {avg.toFixed(1)}
        </Text>
        <Text style={{ color: "#94a3b8", fontSize: 10.5, fontWeight: "700" }}>
          out of 5
        </Text>
      </View>

      {/* Breakdown */}
      <View style={{ flex: 1 }}>
        <Text style={{ color: "#0f172a", fontSize: 15, fontWeight: "800", marginBottom: 5 }}>
          Community Rating
        </Text>

        <View style={{ flexDirection: "row", gap: 3, marginBottom: 8 }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Ionicons
              key={i}
              name={i < stars ? "star" : "star-outline"}
              size={16}
              color={i < stars ? "#f59e0b" : "#cbd5e1"}
            />
          ))}
        </View>

        <View
          style={{
            backgroundColor: "#f1f5f9",
            height: 6,
            borderRadius: 999,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              width: `${pct}%` as any,
              height: "100%",
              backgroundColor: "#4f46e5",
              borderRadius: 999,
            }}
          />
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 7 }}>
          <Ionicons name="people-outline" size={13} color="#64748b" />
          <Text style={{ color: "#64748b", fontSize: 12, fontWeight: "600", marginLeft: 5 }}>
            Based on {total} review{total !== 1 ? "s" : ""}
          </Text>
        </View>
      </View>
    </View>
  );
});

export default RatingSummaryBanner;
