import React, { memo } from "react";
import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import StarRating from "./StarRating";
import { FeedbackItem } from "@/types/feedback.types";

interface Props {
  item: FeedbackItem;
}

function getInitials(name: string): string {
  const parts = (name || "U").trim().split(/\s+/);
  return parts
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Recent";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

const FeedbackCard = memo(function FeedbackCard({ item }: Props) {
  const isSuggestion = item.type === "suggestion";

  return (
    <View
      style={{
        backgroundColor: "#ffffff",
        borderRadius: 18,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "#e2e8f0",
        shadowColor: "#0f172a",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
      }}
    >
      {/* Header row */}
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 10 }}>
        <View
          style={{
            width: 42,
            height: 42,
            borderRadius: 21,
            backgroundColor: "#eef2ff",
            borderWidth: 1,
            borderColor: "#c7d2fe",
            alignItems: "center",
            justifyContent: "center",
            marginRight: 12,
          }}
        >
          <Text style={{ color: "#4338ca", fontSize: 13.5, fontWeight: "800" }}>
            {getInitials(item.name)}
          </Text>
        </View>

        <View style={{ flex: 1, marginRight: 8 }}>
          <Text style={{ color: "#0f172a", fontSize: 14.5, fontWeight: "700" }} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={{ color: "#64748b", fontSize: 11.5, fontWeight: "500", marginTop: 1 }}>
            {formatDate(item.createdAt)}
          </Text>
        </View>

        <View
          style={{
            backgroundColor: isSuggestion ? "#fffbeb" : "#eef2ff",
            paddingHorizontal: 9,
            paddingVertical: 4,
            borderRadius: 999,
            borderWidth: 1,
            borderColor: isSuggestion ? "#fde68a" : "#c7d2fe",
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
          }}
        >
          <Ionicons
            name={isSuggestion ? "bulb-outline" : "star"}
            size={11}
            color={isSuggestion ? "#b45309" : "#4338ca"}
          />
          <Text
            style={{
              color: isSuggestion ? "#b45309" : "#4338ca",
              fontSize: 10.5,
              fontWeight: "700",
            }}
          >
            {isSuggestion ? "Idea" : "Review"}
          </Text>
        </View>
      </View>

      <StarRating rating={item.rating} size={15} interactive={false} />

      <Text
        style={{
          color: "#334155",
          fontSize: 13.5,
          fontWeight: "500",
          lineHeight: 20,
          marginTop: 9,
        }}
      >
        {item.comment}
      </Text>

      {item.adminReply ? (
        <View
          style={{
            marginTop: 12,
            backgroundColor: "#f8fafc",
            borderRadius: 12,
            padding: 12,
            borderLeftWidth: 3,
            borderLeftColor: "#4f46e5",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 4 }}>
            <Ionicons name="checkmark-circle" size={13} color="#4f46e5" />
            <Text
              style={{
                color: "#4338ca",
                fontSize: 11,
                fontWeight: "700",
                marginLeft: 5,
              }}
            >
              Official Reply
            </Text>
          </View>
          <Text style={{ color: "#475569", fontSize: 12.5, lineHeight: 18 }}>
            {item.adminReply}
          </Text>
        </View>
      ) : null}
    </View>
  );
});

export default FeedbackCard;
