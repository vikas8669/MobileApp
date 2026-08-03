import React, { memo } from "react";
import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import StarRating from "./StarRating";
import { FeedbackItem } from "@/app/types/feedback.types";

interface Props {
  item: FeedbackItem;
}

function getInitials(name: string): string {
  return name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

const FeedbackCard = memo(function FeedbackCard({ item }: Props) {
  const isSuggestion = item.type === "suggestion";

  return (
    <View style={{
      backgroundColor: "#fff",
      borderRadius: 18,
      padding: 18,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: "#e5e7eb",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 2,
    }}>
      {/* Header row */}
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
        {/* Avatar */}
        <View style={{
          width: 44, height: 44, borderRadius: 999,
          backgroundColor: "#111",
          alignItems: "center", justifyContent: "center", marginRight: 12,
        }}>
          <Text style={{ color: "#fff", fontSize: 14, fontWeight: "800" }}>
            {getInitials(item.name)}
          </Text>
        </View>

        {/* Name + date */}
        <View style={{ flex: 1 }}>
          <Text style={{ color: "#111", fontSize: 15, fontWeight: "800" }} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={{ color: "#9ca3af", fontSize: 11, fontWeight: "600", marginTop: 2 }}>
            {formatDate(item.createdAt)}
          </Text>
        </View>

        {/* Type badge */}
        <View style={{
          backgroundColor: isSuggestion ? "#f9fafb" : "#f3f4f6",
          paddingHorizontal: 10, paddingVertical: 4,
          borderRadius: 999, borderWidth: 1,
          borderColor: isSuggestion ? "#d1d5db" : "#e5e7eb",
        }}>
          <Text style={{ color: "#374151", fontSize: 10, fontWeight: "800", textTransform: "uppercase", letterSpacing: 0.8 }}>
            {isSuggestion ? "💡 Idea" : "⭐ Review"}
          </Text>
        </View>
      </View>

      {/* Stars */}
      <StarRating rating={item.rating} size={17} interactive={false} />

      {/* Comment */}
      <Text style={{ color: "#374151", fontSize: 14, fontWeight: "500", lineHeight: 22, marginTop: 10 }}>
        {item.comment}
      </Text>

      {/* Admin reply */}
      {item.adminReply && (
        <View style={{
          marginTop: 12, backgroundColor: "#f9fafb",
          borderRadius: 12, padding: 12,
          borderLeftWidth: 3, borderLeftColor: "#111",
        }}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 5 }}>
            <Ionicons name="shield-checkmark-outline" size={13} color="#111" />
            <Text style={{ color: "#111", fontSize: 11, fontWeight: "800", marginLeft: 5, letterSpacing: 0.5 }}>
              OFFICIAL REPLY
            </Text>
          </View>
          <Text style={{ color: "#6b7280", fontSize: 13, lineHeight: 20 }}>
            {item.adminReply}
          </Text>
        </View>
      )}
    </View>
  );
});

export default FeedbackCard;
