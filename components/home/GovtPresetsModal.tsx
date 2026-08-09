import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Platform,
  StatusBar,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { GOVT_PRESETS } from '@/constants/govtPresets';
import { PresetItem } from '@/types/preset';

interface GovtPresetsModalProps {
  visible: boolean;
  onClose: () => void;
}

const getGroupIcon = (groupName: string) => {
  switch (groupName) {
    case 'Passport & Identity':
      return <Ionicons name="person-circle-outline" size={20} color="#2563EB" />;
    case 'Signatures & Thumb':
      return <MaterialCommunityIcons name="draw" size={20} color="#2563EB" />;
    case 'Railways (RRB)':
      return <Ionicons name="train-outline" size={20} color="#2563EB" />;
    case 'Social & Web':
      return <Ionicons name="image-outline" size={20} color="#2563EB" />;
    default:
      return <Ionicons name="apps-outline" size={20} color="#2563EB" />;
  }
};

export const GovtPresetsModal: React.FC<GovtPresetsModalProps> = ({
  visible,
  onClose,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const androidStatusBarHeight = StatusBar.currentHeight || 28;
  const topPadding = Math.max(insets.top, Platform.OS === 'android' ? androidStatusBarHeight : 0) + 8;

  const handleSelectPreset = (preset: PresetItem) => {
    onClose();
    setSearchQuery('');
    
    // Navigate to All Tools editor tab with preset params auto-applied
    router.push({
      pathname: '/allTools',
      params: {
        presetName: preset.name,
        width: preset.width.toString(),
        height: preset.height.toString(),
        targetKB: preset.targetKB ? preset.targetKB.toString() : '',
        isCircular: preset.isCircular ? 'true' : 'false',
      },
    });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <SafeAreaView className="flex-1 bg-white" style={{ paddingTop: topPadding }}>
        {/* Modal Header */}
        <View className="flex-row items-center justify-between px-4 py-3 border-b border-slate-200">
          <View className="flex-row items-center gap-2">
            <View className="w-9 h-9 rounded-xl bg-blue-50 justify-center items-center">
              <Ionicons name="card-outline" size={20} color="#2563EB" />
            </View>
            <View>
              <Text className="text-base font-black text-slate-900">
                Official Exam & Govt Presets
              </Text>
              <Text className="text-[11px] font-medium text-slate-500">
                Select preset to open Photo Editor Studio
              </Text>
            </View>
          </View>

          <TouchableOpacity onPress={onClose} className="p-2 rounded-full bg-slate-100">
            <Ionicons name="close" size={20} color="#64748B" />
          </TouchableOpacity>
        </View>

        {/* Search Bar Inside Modal */}
        <View className="px-4 py-2.5 bg-slate-50 border-b border-slate-200">
          <View className="flex-row items-center bg-white px-3.5 py-2 rounded-xl border border-slate-200">
            <Ionicons name="search-outline" size={18} color="#94A3B8" className="mr-2" />
            <TextInput
              placeholder="Filter SSC, IBPS, Passport, Signature..."
              placeholderTextColor="#94A3B8"
              value={searchQuery}
              onChangeText={setSearchQuery}
              className="flex-1 text-slate-900 font-semibold text-xs p-1"
            />
            {searchQuery ? (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={16} color="#94A3B8" />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        {/* Presets List */}
        <ScrollView className="flex-1 px-4 py-3" showsVerticalScrollIndicator={false}>
          {GOVT_PRESETS.map((group) => {
            const filteredItems = group.items.filter(
              (p) =>
                p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (p.desc && p.desc.toLowerCase().includes(searchQuery.toLowerCase()))
            );

            if (filteredItems.length === 0) return null;

            return (
              <View key={group.group} className="mb-6">
                <View className="flex-row items-center gap-2 mb-3">
                  <View className="p-1.5 bg-blue-50 rounded-lg">
                    {getGroupIcon(group.group)}
                  </View>
                  <Text className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {group.group}
                  </Text>
                </View>

                <View className="gap-2.5">
                  {filteredItems.map((preset) => (
                    <TouchableOpacity
                      key={preset.name}
                      activeOpacity={0.7}
                      onPress={() => handleSelectPreset(preset)}
                      className="w-full p-3.5 rounded-2xl border border-slate-200 bg-white flex-row items-center justify-between shadow-sm active:bg-blue-50/50"
                    >
                      <View className="flex-1 mr-2">
                        <Text className="font-extrabold text-slate-900 text-sm">
                          {preset.name}
                        </Text>
                        <View className="flex-row items-center justify-between mt-1">
                          <Text className="text-xs text-slate-500 font-medium">
                            {preset.desc || 'Standard Specs'}
                          </Text>
                          {preset.targetKB ? (
                            <Text className="text-xs font-bold text-blue-600">
                              Max {preset.targetKB} KB
                            </Text>
                          ) : null}
                        </View>
                      </View>

                      <View className="flex-row items-center gap-2">
                        <View className="bg-slate-100 px-2 py-1 rounded-md">
                          <Text className="text-xs font-mono font-bold text-slate-700">
                            {preset.width}×{preset.height}
                          </Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color="#2563EB" />
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            );
          })}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};
