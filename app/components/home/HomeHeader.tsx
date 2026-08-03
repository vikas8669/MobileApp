import React from "react";
import { 
  Pressable, 
  Text, 
  View, 
  useWindowDimensions, 
  StyleSheet 
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

// 1. Centralized color theme tokens
const THEME = {
  cardBg: "#2d3a3a",
  buttonBg: "#040F0F",
  textPrimary: "#fcfffc",
  textSecondary: "#D1D5DB",
  ripple: "#444444",
};

// 2. Hoisted outside the render loop for performance
const getGreeting = () => {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 12) return "Good Morning ☀️";
  if (hour >= 12 && hour < 17) return "Good Afternoon 🌤️";
  if (hour >= 17 && hour < 21) return "Good Evening 🌇";
  return "Good Night 🌙";
};

export default function HomeHeader({
  userName = "Bom~x John",
  subtitle = "Create amazing passport & AI edited photos.",
  onNotificationPress = () => alert("Coming Soon"),
}) {
  const { width } = useWindowDimensions();
  const isCompact = width < 360;

  // Responsive scaling tokens
  const titleSize = isCompact ? 24 : 30;
  const subtitleSize = isCompact ? 13 : 14;
  const iconSize = isCompact ? 22 : 26;

  return (
    <View style={styles.cardContainer}>
      <View className="flex-row items-center justify-between">
        {/* Left Column: Greeting & Titles */}
        <View className="flex-1">
          <Text
            style={[
              styles.greetingText,
              { fontSize: subtitleSize },
            ]}
          >
            {getGreeting()}
          </Text>

          <Text
            numberOfLines={1}
            style={[
              styles.titleText,
              { fontSize: titleSize },
            ]}
          >
            {userName}
          </Text>

          <Text numberOfLines={2} style={styles.subtitleText}>
            {subtitle}
          </Text>
        </View>

        {/* Right Column: Action Button */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="View notifications"
          android_ripple={{ color: THEME.ripple, borderless: false }}
          style={({ pressed }) => [
            styles.notificationButton,
            pressed && styles.notificationButtonPressed,
          ]}
          onPress={onNotificationPress}
        >
          <Ionicons
            name="notifications-outline"
            size={iconSize}
            color={THEME.textPrimary}
          />
        </Pressable>
      </View>
    </View>
  );
}

// 3. Static styles compiled once by React Native
const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: THEME.cardBg,
    borderRadius: 24,
    paddingHorizontal: 22,
    paddingVertical: 24,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 6,
  },
  greetingText: {
    color: THEME.textPrimary,
    fontWeight: "500",
  },
  titleText: {
    color: THEME.textPrimary,
    fontWeight: "800",
    marginTop: 4,
  },
  subtitleText: {
    color: THEME.textSecondary,
    fontSize: 13,
    marginTop: 6,
  },
  notificationButton: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: THEME.buttonBg,
    justifyContent: "center",
    alignItems: "center",
  },
  notificationButtonPressed: {
    opacity: 0.85,
  },
});