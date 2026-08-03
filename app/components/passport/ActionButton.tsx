import React, { memo, useCallback } from "react";
import { ActivityIndicator, Pressable, Text, View, ViewStyle } from "react-native";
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

  const getBackgroundColor = () => {
    if (disabled) return "#cbd5e1";
    if (variant === "secondary") return "#f1f5f9";
    if (variant === "dark") return "#0f172a";
    return "#2563eb";
  };

  const getTextColor = () => {
    if (disabled) return "white";
    if (variant === "secondary") return "#0f172a";
    return "#ffffff";
  };

  const getBorderColor = () => {
    if (disabled) return "#94a3b8";
    if (variant === "secondary") return "#cbd5e1";
    if (variant === "dark") return "#1e293b";
    return "#1d4ed8";
  };

  return (
    <View style={containerStyle}>
      <Pressable
        onPress={handlePress}
        disabled={disabled || loading}
        style={({ pressed }) => ({
          height: 56,
          borderRadius: 16,
          borderWidth: 1,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: getBackgroundColor(),
          borderColor: getBorderColor(),
          opacity: pressed && !disabled ? 0.85 : 1,
          elevation: disabled ? 0 : 3,
        })}
      >
        {loading ? (
          <ActivityIndicator color={getTextColor()} />
        ) : (
          <>
            {icon && <View style={{ marginRight: 8 }}>{icon}</View>}
            <Text
              style={{
                color: getTextColor(),
                fontSize: 16,
                fontWeight: "800",
              }}
            >
              {disabled ? "Upload Photo to Continue" : title}
            </Text>
          </>
        )}
      </Pressable>
    </View>
  );
});

export default ActionButton;