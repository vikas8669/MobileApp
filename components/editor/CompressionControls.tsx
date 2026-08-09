import React from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';

interface CompressionControlsProps {
  quality: number;
  format: 'jpeg' | 'png' | 'webp';
  targetSizeValue: string;
  targetSizeUnit: 'KB' | 'MB';
  originalSizeBytes: number | null;
  onChangeQuality: (q: number) => void;
  onChangeFormat: (f: 'jpeg' | 'png' | 'webp') => void;
  onChangeTargetSize: (val: string, unit: 'KB' | 'MB') => void;
}

export const CompressionControls: React.FC<CompressionControlsProps> = ({
  quality,
  format,
  targetSizeValue,
  targetSizeUnit,
  originalSizeBytes,
  onChangeQuality,
  onChangeFormat,
  onChangeTargetSize,
}) => {
  const formats: Array<'jpeg' | 'png' | 'webp'> = ['jpeg', 'png', 'webp'];
  const quickQualities = [20, 50, 75, 90, 100];

  return (
    <ScrollView className="flex-1 px-4 py-3 bg-white" showsVerticalScrollIndicator={false}>
      {/* Format Selection */}
      <View className="mb-6">
        <Text className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
          Output Format
        </Text>

        <View className="flex-row gap-2">
          {formats.map((fmt) => (
            <TouchableOpacity
              key={fmt}
              activeOpacity={0.7}
              onPress={() => onChangeFormat(fmt)}
              className={`flex-1 py-3 items-center rounded-xl border ${
                format === fmt
                  ? 'bg-blue-600 border-blue-600'
                  : 'bg-white border-slate-200'
              }`}
            >
              <Text
                className={`text-xs font-bold uppercase ${
                  format === fmt ? 'text-white' : 'text-slate-700'
                }`}
              >
                {fmt}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Target File Size */}
      <View className="mb-6 bg-slate-50 p-4 rounded-2xl border border-slate-200">
        <View className="flex-row justify-between items-center mb-2">
          <Text className="text-xs font-bold text-slate-700">
            Target File Size
          </Text>
          {targetSizeValue ? (
            <TouchableOpacity onPress={() => onChangeTargetSize('', targetSizeUnit)}>
              <Text className="text-xs font-bold text-red-500">Clear</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <Text className="text-xs text-slate-500 mb-3">
          Automatically calculates compression parameters to fit requirement.
        </Text>

        <View className="flex-row items-center gap-3">
          <TextInput
            keyboardType="numeric"
            placeholder="e.g. 50"
            value={targetSizeValue}
            onChangeText={(val) => onChangeTargetSize(val, targetSizeUnit)}
            className="flex-1 bg-white text-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold"
          />

          <View className="flex-row bg-white rounded-xl border border-slate-200 p-1">
            {(['KB', 'MB'] as const).map((unit) => (
              <TouchableOpacity
                key={unit}
                onPress={() => onChangeTargetSize(targetSizeValue, unit)}
                className={`px-3 py-1.5 rounded-lg ${
                  targetSizeUnit === unit ? 'bg-blue-600' : 'bg-transparent'
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    targetSizeUnit === unit ? 'text-white' : 'text-slate-500'
                  }`}
                >
                  {unit}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* Quality Adjustment */}
      <View className="mb-6 bg-slate-50 p-4 rounded-2xl border border-slate-200">
        <View className="flex-row justify-between items-center mb-3">
          <Text className="text-xs font-bold text-slate-700">
            JPEG Quality
          </Text>
          <Text className="text-xs font-bold text-blue-600">{quality}%</Text>
        </View>

        <View className="flex-row justify-between items-center gap-2">
          {quickQualities.map((qVal) => (
            <TouchableOpacity
              key={qVal}
              activeOpacity={0.7}
              onPress={() => onChangeQuality(qVal)}
              className={`flex-1 py-2 rounded-xl border items-center ${
                quality === qVal
                  ? 'bg-blue-600 border-blue-600'
                  : 'bg-white border-slate-200'
              }`}
            >
              <Text
                className={`text-xs font-bold ${
                  quality === qVal ? 'text-white' : 'text-slate-600'
                }`}
              >
                {qVal}%
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};
