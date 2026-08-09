import React from "react";
import {
  Image,
  Pressable,
  Text,
  View,
  useWindowDimensions,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

// 1. Centralized theme tokens
const THEME = {
  bannerBg: "#2ba84a",
  badgeBg: "#040F0F",
  buttonBg: "#040F0F",
  textPrimary: "#ffffff",
  textSecondary: "#F5F5F5",
  ripple: "rgba(255, 255, 255, 0.15)",
};

export default function AiBanner({
  title = "Remove\nBackground\nInstantly",
  description = "AI-powered background removal with original quality.",
  onPress = () => alert("Coming Soon"),
  imageSource = require("../../../assets/images/android-icon-foreground.png"),
}) {
  const { width } = useWindowDimensions();

  // Responsive breakpoints
  const isSmallScreen = width < 360;
  const isMediumScreen = width < 420;

  const imageSize = isSmallScreen ? 110 : isMediumScreen ? 130 : 145;
  const titleSize = isSmallScreen ? 22 : 28;

  return (
    <View style={styles.container}>
      <View className="flex-row justify-between items-center">
        {/* Left Content Area */}
        <View className="flex-1 pr-3">
          {/* Badge */}
          <View style={styles.badge}>
            <View className="flex-row items-center">
              <Ionicons
                name="sparkles"
                size={14}
                color={THEME.textPrimary}
              />
              <Text style={styles.badgeText}>AI MAGIC</Text>
            </View>
          </View>

          {/* Title */}
          <Text
            style={[
              styles.title,
              {
                fontSize: titleSize,
                lineHeight: titleSize + 8,
              },
            ]}
          >
            {title}
          </Text>

          {/* Description */}
          <Text numberOfLines={2} style={styles.description}>
            {description}
          </Text>

          {/* CTA Button */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Try AI background removal"
            android_ripple={{ color: THEME.ripple }}
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
            ]}
            onPress={onPress}
          >
            <View className="flex-row items-center">
              <Text style={styles.buttonText}>Try AI</Text>
              <Ionicons
                name="arrow-forward"
                size={18}
                color={THEME.textPrimary}
                style={styles.buttonIcon}
              />
            </View>
          </Pressable>
        </View>

        {/* Right Graphic Area */}
        <Image
          source={imageSource}
          resizeMode="contain"
          style={{
            width: imageSize,
            height: imageSize,
          }}
          accessibilityIgnoresInvertColors
        />
      </View>
    </View>
  );
}

// 2. Static styles compiled once by React Native
const styles = StyleSheet.create({
  container: {
    backgroundColor: THEME.bannerBg,
    borderRadius: 28,
    padding: 22,
    marginTop: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 6,
  },
  badge: {
    backgroundColor: THEME.badgeBg,
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  badgeText: {
    color: THEME.textPrimary,
    marginLeft: 6,
    fontWeight: "700",
    fontSize: 12,
  },
  title: {
    color: THEME.textPrimary,
    fontWeight: "800",
    marginTop: 18,
  },
  description: {
    color: THEME.textSecondary,
    marginTop: 10,
    fontSize: 13,
    lineHeight: 20,
  },
  button: {
    marginTop: 18,
    backgroundColor: THEME.buttonBg,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 16,
    alignSelf: "flex-start",
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonText: {
    color: THEME.textPrimary,
    fontWeight: "700",
  },
  buttonIcon: {
    marginLeft: 8,
  },
});