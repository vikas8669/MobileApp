import React, { memo, useCallback } from "react";
import { Pressable, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

interface Props {
  rating: number;
  maxStars?: number;
  size?: number;
  interactive?: boolean;
  onChange?: (rating: number) => void;
}

const StarRating = memo(function StarRating({
  rating,
  maxStars = 5,
  size = 20,
  interactive = false,
  onChange,
}: Props) {
  const handlePress = useCallback(
    (i: number) => {
      if (!interactive || !onChange) return;
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onChange(i);
    },
    [interactive, onChange]
  );

  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: interactive ? 6 : 3 }}>
      {Array.from({ length: maxStars }).map((_, i) => {
        const filled = i < Math.round(rating);
        return (
          <Pressable
            key={i}
            onPress={() => handlePress(i + 1)}
            disabled={!interactive}
            hitSlop={interactive ? 6 : 0}
          >
            <Ionicons
              name={filled ? "star" : "star-outline"}
              size={size}
              color={filled ? "#f59e0b" : "#cbd5e1"}
            />
          </Pressable>
        );
      })}
    </View>
  );
});

export default StarRating;
