import React, { memo, useCallback } from "react";
import { ActivityIndicator, Text, TouchableOpacity, View, ViewStyle } from "react-native";
import * as Haptics from "expo-haptics";

interface Props {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  variant?: "primary" | "secondary" | "dark";
  containerStyle?: ViewStyle;
}

const ActionButton = memo(function ActionButton({
  title,
  onPress,
  disabled = false,
  loading = false,
  icon,
  variant = "primary",
  containerStyle,
}: Props) {
  const handlePress = useCallback(() => {
    if (disabled || loading) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress();
  }, [disabled, loading, onPress]);

  const backgroundColor = disabled
    ? "#cbd5e1"
    : variant === "secondary"
    ? "#f1f5f9"
    : variant === "dark"
    ? "#0f172a"
    : "#4f46e5";

  const textColor = disabled
    ? "#ffffff"
    : variant === "secondary"
    ? "#0f172a"
    : "#ffffff";

  const borderColor = disabled
    ? "#cbd5e1"
    : variant === "secondary"
    ? "#e2e8f0"
    : variant === "dark"
    ? "#0f172a"
    : "#4338ca";

  return (
    <View style={containerStyle}>
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={handlePress}
        disabled={disabled || loading}
        style={{
          height: 52,
          borderRadius: 14,
          borderWidth: 1,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor,
          borderColor,
          paddingHorizontal: 18,
          shadowColor: disabled ? "transparent" : "#0f172a",
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: disabled ? 0 : 0.12,
          shadowRadius: 8,
          elevation: disabled ? 0 : 3,
        }}
      >
        {loading ? (
          <ActivityIndicator color={textColor} />
        ) : (
          <>
            {icon ? <View style={{ marginRight: 8 }}>{icon}</View> : null}
            <Text
              style={{
                color: textColor,
                fontSize: 15,
                fontWeight: "700",
                letterSpacing: -0.2,
              }}
            >
              {disabled ? "Select a photo to continue" : title}
            </Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
});

export default ActionButton;
