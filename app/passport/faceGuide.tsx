import { Ionicons } from "@expo/vector-icons";
import { router, Stack } from "expo-router";
import React from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";

export default function FaceGuideScreen() {
  return (
    <ScrollView className="flex-1 bg-slate-50 px-5" showsVerticalScrollIndicator={false}>
      <Stack.Screen
        options={{
          title: "Official Compliance Guide",
          headerTitle: "Official Compliance Guide",
        }}
      />
      {/* Header */}
      <View className="items-center mt-8">
        <Text className="text-3xl font-extrabold text-slate-900">
          Official Face Rules
        </Text>
        <Text className="text-sm text-slate-500 mt-1 text-center">
          Follow these guidelines to ensure official government & embassy approval.
        </Text>
      </View>

      {/* Guide Visual Box */}
      <View className="items-center mt-6">
        <View className="w-64 h-80 rounded-3xl overflow-hidden bg-slate-900 border-4 border-slate-800 shadow-xl relative items-center justify-center">
          <Image
            source={require("../../assets/vikas.jpg")}
            className="w-full h-full"
            resizeMode="cover"
          />

          {/* Target Face Circle */}
          <View className="w-44 h-56 border-2 border-dashed border-emerald-400 rounded-full opacity-90 absolute items-center justify-center">
            <View className="w-36 h-[1px] bg-emerald-400/80 absolute top-16" />
            <Text className="text-[10px] text-emerald-400 font-bold bg-black/60 px-2 py-0.5 rounded absolute top-3">
              HEAD 70-80% HEIGHT
            </Text>
          </View>
        </View>
      </View>

      {/* Checklist Card */}
      <View className="bg-white rounded-3xl p-5 mt-6 border border-slate-200 shadow-sm">
        <View className="flex-row items-center mb-3">
          <Ionicons name="checkmark-circle" size={24} color="#16a34a" />
          <Text className="ml-2 font-bold text-lg text-slate-900">
            Passport Photo Checklist
          </Text>
        </View>

        <View className="gap-2.5">
          {[
            "Face centered with eyes looking directly at camera",
            "White, light blue, or off-white uniform background",
            "Neutral facial expression (mouth closed, no wide smile)",
            "No sunglasses, tinted glasses, or heavy shadows",
            "Head covers allowed for religious reasons only (face fully visible)",
            "High resolution lighting without glare or blur",
          ].map((rule, idx) => (
            <View key={idx} className="flex-row items-start">
              <Text className="text-emerald-600 font-bold mr-2">•</Text>
              <Text className="text-sm text-slate-700 flex-1 font-medium leading-5">
                {rule}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Got it action */}
      <Pressable
        onPress={() => router.back()}
        className="bg-blue-600 rounded-2xl py-4 items-center mt-6 mb-8 active:scale-98 shadow-md"
      >
        <Text className="text-white font-bold text-base">
          Got It! Take / Pick Photo
        </Text>
      </Pressable>
    </ScrollView>
  );
}