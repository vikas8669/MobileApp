import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, Stack } from "expo-router";
import { authService } from "@/services/auth.service";

export interface ProjectHistoryItem {
  id: string;
  name: string;
  specs: string;
  dateCreated: string;
  daysRemaining: number;
  type: "passport" | "exam" | "bg-remove" | "print";
}

export default function HistoryScreen() {
  const router = useRouter();
  const [filterType, setFilterType] = useState<string>("all");
  const [projectHistory, setProjectHistory] = useState<ProjectHistoryItem[]>([]);

  useEffect(() => {
    async function loadHistory() {
      // 1. Check local persistent storage first
      const stored = await authService.getStoredHistory();
      if (Array.isArray(stored) && stored.length > 0) {
        setProjectHistory(stored);
      }

      // 2. Sync with backend API (/api/auth/history)
      try {
        const res = await authService.getHistory();
        if (res.success && Array.isArray(res.data)) {
          const items: ProjectHistoryItem[] = res.data.map((item: any, idx: number) => ({
            id: item._id || item.id || `h-${idx}`,
            name: item.name || item.title || "Saved Project",
            specs: item.specs || item.details || "Custom Dimensions",
            dateCreated: item.createdAt ? new Date(item.createdAt).toISOString().split("T")[0] : "Recent",
            daysRemaining: item.daysRemaining || 30,
            type: item.type || "passport",
          }));
          setProjectHistory(items);
          await authService.saveStoredHistory(items);
        }
      } catch (e) {
        console.log("Error loading backend history:", e);
      }
    }
    loadHistory();
  }, []);

  const handleDeleteHistory = async (id: string) => {
    Alert.alert(
      "Delete Project",
      "Are you sure you want to remove this project permanently from history?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            const updated = await authService.deleteHistoryItem(id);
            setProjectHistory(updated);
          },
        },
      ]
    );
  };

  const handleClearAll = () => {
    Alert.alert(
      "Clear Entire History",
      "Permanently remove all items from your 30-day saved project history?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear All",
          style: "destructive",
          onPress: async () => {
            await authService.clearStoredHistory();
            setProjectHistory([]);
          },
        },
      ]
    );
  };

  const filteredHistory = filterType === "all"
    ? projectHistory
    : projectHistory.filter((item) => item.type === filterType);

  return (
    <SafeAreaView className="flex-1 bg-white">
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

      {/* Header */}
      <View className="bg-white pt-10 pb-4 px-6 border-b border-slate-100 flex-row items-center justify-between">
        <TouchableOpacity
          onPress={() => router.back()}
          className="p-2 rounded-full bg-slate-100"
        >
          <Ionicons name="arrow-back" size={20} color="#0F172A" />
        </TouchableOpacity>

        <View className="items-center">
          <Text className="text-lg font-black text-slate-900">Project History</Text>
          <Text className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">
            Auto-Deletes After 30 Days
          </Text>
        </View>

        {projectHistory.length > 0 ? (
          <TouchableOpacity onPress={handleClearAll} className="p-2">
            <Ionicons name="trash-outline" size={20} color="#DC2626" />
          </TouchableOpacity>
        ) : (
          <View style={{ width: 36 }} />
        )}
      </View>

      <ScrollView className="flex-1 px-4 py-4" showsVerticalScrollIndicator={false}>
        {/* Info Banner */}
        <View className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-4 flex-row items-center gap-3">
          <Ionicons name="time" size={22} color="#2563EB" />
          <View className="flex-1">
            <Text className="text-xs font-extrabold text-blue-900">
              30-Day Auto Cleanup Active
            </Text>
            <Text className="text-[11px] text-blue-700 mt-0.5 leading-tight font-medium">
              Projects and print layouts are stored for 30 days so you can re-download or edit across devices.
            </Text>
          </View>
        </View>

        {/* Filter Pills */}
        <View className="flex-row gap-2 mb-4">
          {[
            { label: "All", value: "all" },
            { label: "Passport", value: "passport" },
            { label: "Exam", value: "exam" },
            { label: "BG Removal", value: "bg-remove" },
            { label: "Print", value: "print" },
          ].map((tab) => (
            <TouchableOpacity
              key={tab.value}
              onPress={() => setFilterType(tab.value)}
              className={`px-3 py-1.5 rounded-full border ${
                filterType === tab.value
                  ? "bg-blue-600 border-blue-600"
                  : "bg-slate-50 border-slate-200"
              }`}
            >
              <Text
                className={`text-xs font-bold ${
                  filterType === tab.value ? "text-white" : "text-slate-700"
                }`}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* History List */}
        {filteredHistory.length === 0 ? (
          <View className="p-10 items-center bg-slate-50 rounded-3xl border border-slate-200 my-4">
            <Ionicons name="folder-open-outline" size={40} color="#94A3B8" />
            <Text className="text-sm font-bold text-slate-600 mt-2">No projects found</Text>
            <Text className="text-xs text-slate-400 mt-1 text-center">
              Your created passport photos, resizes, and print sheets will appear here.
            </Text>
          </View>
        ) : (
          <View className="gap-3 mb-10">
            {filteredHistory.map((item) => (
              <View
                key={item.id}
                className="bg-white p-4 rounded-2xl border border-slate-200 flex-row items-center justify-between shadow-sm"
              >
                <View className="flex-row items-center flex-1 mr-2">
                  <View className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-100 justify-center items-center mr-3">
                    <Ionicons
                      name={
                        item.type === "print"
                          ? "print-outline"
                          : item.type === "bg-remove"
                          ? "sparkles"
                          : item.type === "exam"
                          ? "school-outline"
                          : "card-outline"
                      }
                      size={22}
                      color="#2563EB"
                    />
                  </View>
                  <View className="flex-1">
                    <Text className="font-extrabold text-slate-900 text-sm">
                      {item.name}
                    </Text>
                    <Text className="text-xs text-slate-500 font-medium mt-0.5">
                      {item.specs}
                    </Text>
                    <Text className="text-[10px] text-slate-400 font-medium mt-0.5">
                      Created: {item.dateCreated}
                    </Text>
                  </View>
                </View>

                <View className="flex-row items-center gap-2">
                  <View className="bg-amber-50 border border-amber-200 px-2 py-1 rounded-lg">
                    <Text className="text-[10px] font-bold text-amber-700">
                      {item.daysRemaining} days left
                    </Text>
                  </View>

                  <TouchableOpacity
                    onPress={() => handleDeleteHistory(item.id)}
                    className="p-2 rounded-xl bg-slate-100"
                  >
                    <Ionicons name="trash-outline" size={16} color="#DC2626" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
