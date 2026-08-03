import React, { memo, useCallback } from "react";
import { Pressable, Text, View } from "react-native";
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
  size = 22,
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
    <View style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
      {Array.from({ length: maxStars }).map((_, i) => {
        const filled = i < Math.round(rating);
        return (
          <Pressable
            key={i}
            onPress={() => handlePress(i + 1)}
            disabled={!interactive}
            hitSlop={interactive ? 6 : 0}
          >
            <Text style={{ fontSize: size, color: filled ? "#111111" : "#d1d5db" }}>
              {filled ? "★" : "☆"}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
});

export default StarRating;
