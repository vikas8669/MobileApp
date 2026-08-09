import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { GOVT_PRESETS } from '@/constants/govtPresets';
import { PresetItem } from '@/types/preset';

interface PresetSelectorProps {
  selectedPreset: string | null;
  onSelectPreset: (preset: PresetItem) => void;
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

export const PresetSelector: React.FC<PresetSelectorProps> = ({
  selectedPreset,
  onSelectPreset,
}) => {
  return (
    <ScrollView className="flex-1 px-4 py-3 bg-white" showsVerticalScrollIndicator={false}>
      {GOVT_PRESETS.map((group) => (
        <View key={group.group} className="mb-6">
          {/* Header */}
          <View className="flex-row items-center gap-2 mb-3">
            <View className="p-1.5 bg-blue-50 rounded-lg">
              {getGroupIcon(group.group)}
            </View>
            <Text className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {group.group}
            </Text>
          </View>

          {/* Preset Items */}
          <View className="gap-2.5">
            {group.items.map((preset) => {
              const isSelected = selectedPreset === preset.name;
              return (
                <TouchableOpacity
                  key={preset.name}
                  activeOpacity={0.7}
                  onPress={() => onSelectPreset(preset)}
                  className={`w-full p-3.5 rounded-xl border flex-row items-center justify-between transition-all ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/70'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <View className="flex-1 mr-2">
                    <View className="flex-row items-center justify-between mb-1">
                      <Text className="font-bold text-slate-900 text-sm">
                        {preset.name}
                      </Text>
                    </View>

                    <View className="flex-row items-center justify-between mt-0.5">
                      <Text className="text-xs text-slate-500">
                        {preset.desc || 'Standard Size'}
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
                      <Text className="text-xs font-mono font-medium text-slate-600">
                        {preset.width}×{preset.height}
                      </Text>
                    </View>

                    {isSelected ? (
                      <Ionicons name="checkmark-circle" size={20} color="#2563EB" />
                    ) : null}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      ))}
    </ScrollView>
  );
};
