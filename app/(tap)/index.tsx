import React from "react";
import { ScrollView, Text, View } from "react-native";
import { Link } from "expo-router";
import HomeHeader from "@/components/home/HomeHeader";
import HomeCarousel from "@/components/home/HomeCarousel";
import QuickActionsGrid from "@/components/home/QuickActionItem";
import PremiumCard from "@/components/home/PremiumCard";
import RecentProjects from "@/components/home/RecentProjects";

export default function Index() {
  return (
    <ScrollView className="flex-1 bg-slate-50" showsVerticalScrollIndicator={false}>
      <View className="px-4 pt-4 pb-12">
        {/* Curved Header */}
        <HomeHeader />

        {/* Top Auto-sliding Curved Carousel */}
        <HomeCarousel />

        {/* Quick Actions Grid */}
        <View className="flex-row justify-between items-center mb-3 mt-2">
          <Text className="font-black text-base text-slate-900">
            Quick Actions
          </Text>

          <Link href="/allTools" className="font-extrabold text-xs text-blue-600">
            All Tools ➜
          </Link>
        </View>

        <QuickActionsGrid />

        {/* Recent / Featured Projects */}
        <View className="flex-row justify-between items-center mb-3 mt-6">
          <Text className="font-black text-base text-slate-900">
            Recent Presets
          </Text>

          <Link href="/allTools" className="font-extrabold text-xs text-blue-600">
            See All ➜
          </Link>
        </View>

        <RecentProjects />

        {/* Premium Banner */}
        <PremiumCard />
      </View>
    </ScrollView>
  );
}