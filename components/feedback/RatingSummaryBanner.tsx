import React, { memo, useMemo } from "react";
import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AverageRating } from "@/types/feedback.types";

interface Props {
  data: AverageRating;
}

const RatingSummaryBanner = memo(function RatingSummaryBanner({ data }: Props) {
  // Use correct backend field names: averageRating, totalCount
  const avg   = data.averageRating ?? 0;
  const total = data.totalCount ?? 0;
  const stars = useMemo(() => Math.round(avg), [avg]);
  const pct   = useMemo(() => ((avg / 5) * 100).toFixed(0), [avg]);

  return (
    <View style={{
      backgroundColor: "#fff",
      borderRadius: 20,
      padding: 20,
      marginBottom: 20,
      borderWidth: 1,
      borderColor: "#e5e7eb",
      flexDirection: "row",
      alignItems: "center",
      gap: 18,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 10,
      elevation: 3,
    }}>
      {/* Big score circle */}
      <View style={{
        width: 80,
        height: 80,
        borderRadius: 999,
        backgroundColor: "#111",
        alignItems: "center",
        justifyContent: "center",
      }}>
        <Text style={{ color: "#fff", fontSize: 26, fontWeight: "900" }}>
          {avg.toFixed(1)}
        </Text>
        <Text style={{ color: "#aaa", fontSize: 10, fontWeight: "700" }}>/ 5.0</Text>
      </View>

      {/* Right column */}
      <View style={{ flex: 1 }}>
        <Text style={{ color: "#111", fontSize: 15, fontWeight: "800", marginBottom: 6 }}>
          Overall Rating
        </Text>

        {/* Star row */}
        <View style={{ flexDirection: "row", gap: 2, marginBottom: 8 }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Text key={i} style={{ fontSize: 18, color: i < stars ? "#111" : "#d1d5db" }}>
              {i < stars ? "★" : "☆"}
            </Text>
          ))}
        </View>

        {/* Progress bar */}
        <View style={{ backgroundColor: "#f3f4f6", height: 6, borderRadius: 999, overflow: "hidden" }}>
          <View style={{ width: `${pct}%` as any, height: "100%", backgroundColor: "#111", borderRadius: 999 }} />
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 7 }}>
          <Ionicons name="people-outline" size={13} color="#6b7280" />
          <Text style={{ color: "#6b7280", fontSize: 12, fontWeight: "600", marginLeft: 5 }}>
            Based on {total} review{total !== 1 ? "s" : ""}
          </Text>
        </View>
      </View>
    </View>
  );
});

export default RatingSummaryBanner;
