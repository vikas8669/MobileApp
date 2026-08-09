import React, { useState, useEffect } from "react";
import { 
  Pressable, 
  Text, 
  View, 
  useWindowDimensions 
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { authService } from "@/services/auth.service";

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Good Morning ☀️";
  if (hour >= 12 && hour < 17) return "Good Afternoon 🌤️";
  if (hour >= 17 && hour < 21) return "Good Evening 🌇";
  return "Good Night 🌙";
};

const getInitials = (name: string) => {
  if (!name) return "R";
  const parts = name.trim().split(" ");
  if (parts.length >= 2 && parts[1]) {
    return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
  }
  return name.charAt(0).toUpperCase();
};

export default function HomeHeader({
  userName: defaultUserName,
  subtitle = "Professional Passport & AI Photo Studio",
  onNotificationPress,
}: {
  userName?: string;
  subtitle?: string;
  onNotificationPress?: () => void;
}) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isCompact = width < 360;

  const [displayName, setDisplayName] = useState<string>("");
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);

  useEffect(() => {
    async function loadUser() {
      const u = await authService.getUser();
      const token = await authService.getAccessToken();

      if (u && u.name && token) {
        setDisplayName(u.name);
        setIsLoggedIn(true);
      } else {
        setIsLoggedIn(false);
        setDisplayName("Guest");
      }
    }
    loadUser();
  }, []);

  return (
    <View className="bg-slate-900 rounded-[32px] p-6 mb-6 border border-slate-800 shadow-xl relative overflow-hidden">
      {/* Curved Ambient Circles Accent */}
      <View className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-blue-600/20 blur-lg pointer-events-none" />
      <View className="absolute -left-8 -bottom-8 w-28 h-28 rounded-full bg-purple-600/20 blur-lg pointer-events-none" />

      <View className="flex-row items-center justify-between z-10">
        {/* Left Column - Clickable Profile Greeting */}
        <Pressable
          onPress={() => router.push(isLoggedIn ? "/profile" : "/login")}
          className="flex-1 mr-3 active:opacity-80"
        >
          <View className="flex-row items-center gap-1.5 mb-1">
            <View className="w-2 h-2 rounded-full bg-emerald-400" />
            <Text className="text-xs font-semibold text-emerald-400">
              {getGreeting()}
            </Text>
          </View>

          <Text
            numberOfLines={1}
            className={`font-black text-white ${isCompact ? 'text-xl' : 'text-2xl'}`}
          >
            {isLoggedIn ? `Hi, ${displayName} 👋` : "Welcome to PrintPix 👋"}
          </Text>

          <Text numberOfLines={1} className="text-xs text-slate-400 mt-1 font-medium">
            {isLoggedIn ? subtitle : "Professional Passport & AI Photo Studio"}
          </Text>
        </Pressable>

        {/* Right Column: Profile Avatar */}
        <View className="flex-row items-center">
          {/* Top Profile Icon (Initials Avatar) */}
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push(isLoggedIn ? "/profile" : "/login")}
            className="w-12 h-12 rounded-2xl bg-blue-600 border border-blue-400 justify-center items-center active:opacity-75 shadow-md"
          >
            <Text className="text-lg font-black text-white">
              {isLoggedIn ? getInitials(displayName) : "G"}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}