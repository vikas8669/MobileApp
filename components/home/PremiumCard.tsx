import React from "react";
import { Pressable, Text, View, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function PremiumCard() {
  const { width } = useWindowDimensions();

  return (
    <View className="bg-slate-900 rounded-[32px] p-6 my-6 border border-amber-500/30 shadow-2xl overflow-hidden relative">
      {/* Decorative Glowing Curve Background */}
      <View className="absolute -right-12 -bottom-12 w-44 h-44 rounded-full bg-amber-500/20 blur-xl pointer-events-none" />
      <View className="absolute -left-12 -top-12 w-36 h-36 rounded-full bg-purple-600/20 blur-xl pointer-events-none" />

      {/* Premium Badge */}
      <View className="self-start bg-gradient-to-r bg-amber-500/20 px-3.5 py-1.5 rounded-full flex-row items-center border border-amber-500/40">
        <Ionicons name="diamond" size={14} color="#F59E0B" />
        <Text className="text-amber-400 font-extrabold text-xs ml-1.5 tracking-wider">
          PRINTPIX PRO
        </Text>
      </View>

      <Text className="text-2xl font-black text-white mt-4 leading-tight">
        Unlock All Professional Tools & AI Features
      </Text>

      <Text className="text-xs text-slate-300 mt-2 leading-relaxed font-medium">
        Unlimited HD exports, 1-tap AI background remover, custom exam specs & high-speed server processing.
      </Text>

      <Pressable
        onPress={() => alert("Go Pro Coming Soon!")}
        className="mt-5 bg-gradient-to-r bg-amber-500 rounded-2xl py-3.5 px-5 flex-row justify-center items-center gap-2 active:opacity-85 shadow-lg shadow-amber-500/30"
      >
        <Ionicons name="rocket-sharp" size={18} color="#000" />
        <Text className="text-black font-extrabold text-sm uppercase tracking-wide">
          Upgrade to Pro
        </Text>
      </Pressable>
    </View>
  );
}