import React from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ResizeControlsProps {
  width: number | null;
  height: number | null;
  lockAspectRatio: boolean;
  originalAspectRatio: number | null;
  zoom: number;
  focalX: number;
  focalY: number;
  onChangeWidth: (val: number | null) => void;
  onChangeHeight: (val: number | null) => void;
  onToggleLock: () => void;
  onSwapDimensions: () => void;
  onApplyRatio: (ratio: number) => void;
  onChangeZoom: (newZoom: number) => void;
  onNudgeFocus: (dx: number, dy: number) => void;
}

export const ResizeControls: React.FC<ResizeControlsProps> = ({
  width,
  height,
  lockAspectRatio,
  originalAspectRatio,
  zoom,
  focalX,
  focalY,
  onChangeWidth,
  onChangeHeight,
  onToggleLock,
  onSwapDimensions,
  onApplyRatio,
  onChangeZoom,
  onNudgeFocus,
}) => {
  const NUDGE_STEP = 0.3;

  const ratioOptions = [
    { label: '1:1', ratio: 1 },
    { label: '4:3', ratio: 4 / 3 },
    { label: '16:9', ratio: 16 / 9 },
    { label: 'Orig.', ratio: originalAspectRatio || 1 },
  ];

  return (
    <ScrollView className="flex-1 px-4 py-3 bg-white" showsVerticalScrollIndicator={false}>
      {/* Width & Height Inputs */}
      <View className="mb-6">
        <Text className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
          Dimensions (Pixels)
        </Text>

        <View className="flex-row items-center justify-between gap-3 relative">
          {/* Width */}
          <View className="flex-1">
            <View className="flex-row items-center gap-1 mb-1">
              <Text className="text-xs font-semibold text-slate-700">
                Width (px)
              </Text>
              {lockAspectRatio && (
                <Ionicons name="lock-closed" size={12} color="#2563EB" />
              )}
            </View>
            <TextInput
              keyboardType="numeric"
              placeholder="Auto"
              value={width ? width.toString() : ''}
              onChangeText={(text) => {
                const val = text ? parseInt(text, 10) : null;
                onChangeWidth(isNaN(val as number) ? null : val);
              }}
              className="bg-slate-50 text-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
            />
          </View>

          {/* Aspect Lock Toggle Button */}
          <View className="justify-center items-center mt-5">
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onToggleLock}
              className={`p-2.5 rounded-full border ${
                lockAspectRatio
                  ? 'bg-blue-50 border-blue-200'
                  : 'bg-slate-100 border-slate-200'
              }`}
            >
              <Ionicons
                name={lockAspectRatio ? 'link' : 'link-outline'}
                size={18}
                color={lockAspectRatio ? '#2563EB' : '#94A3B8'}
              />
            </TouchableOpacity>
          </View>

          {/* Height */}
          <View className="flex-1">
            <View className="flex-row items-center gap-1 mb-1">
              <Text className="text-xs font-semibold text-slate-700">
                Height (px)
              </Text>
              {lockAspectRatio && (
                <Ionicons name="lock-closed" size={12} color="#2563EB" />
              )}
            </View>
            <TextInput
              keyboardType="numeric"
              placeholder="Auto"
              value={height ? height.toString() : ''}
              onChangeText={(text) => {
                const val = text ? parseInt(text, 10) : null;
                onChangeHeight(isNaN(val as number) ? null : val);
              }}
              className="bg-slate-50 text-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
            />
          </View>
        </View>
      </View>

      {/* Quick Ratios & Swap */}
      <View className="mb-6">
        <View className="flex-row items-center gap-2 mb-2">
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onSwapDimensions}
            className="flex-row items-center gap-1.5 px-3 py-2 bg-slate-100 rounded-xl border border-slate-200"
          >
            <Ionicons name="swap-horizontal" size={16} color="#64748B" />
            <Text className="text-xs font-bold text-slate-700">
              Swap W/H
            </Text>
          </TouchableOpacity>

          <View className="flex-1 flex-row gap-1 justify-end">
            {ratioOptions.map((r) => (
              <TouchableOpacity
                key={r.label}
                activeOpacity={0.7}
                onPress={() => onApplyRatio(r.ratio)}
                className="px-2.5 py-2 bg-slate-100 rounded-lg border border-slate-200"
              >
                <Text className="text-xs font-bold text-slate-600">
                  {r.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* Zoom Factor */}
      <View className="mb-6 bg-slate-50 p-4 rounded-2xl border border-slate-200">
        <View className="flex-row justify-between items-center mb-3">
          <Text className="text-xs font-bold text-slate-700">
            Zoom Factor
          </Text>
          <Text className="text-xs font-bold text-blue-600">
            {(zoom * 100).toFixed(0)}%
          </Text>
        </View>

        <View className="flex-row items-center justify-between gap-3">
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => onChangeZoom(Math.max(1, zoom - 0.1))}
            className="p-2 bg-white rounded-full border border-slate-200 shadow-sm"
          >
            <Ionicons name="remove" size={18} color="#2563EB" />
          </TouchableOpacity>

          <View className="flex-1 flex-row justify-around items-center bg-white py-2.5 px-3 rounded-xl border border-slate-200">
            {[1, 1.25, 1.5, 2, 2.5, 3].map((zVal) => (
              <TouchableOpacity
                key={zVal}
                onPress={() => onChangeZoom(zVal)}
                className={`px-2 py-1 rounded-md ${
                  Math.abs(zoom - zVal) < 0.05
                    ? 'bg-blue-600'
                    : 'bg-transparent'
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    Math.abs(zoom - zVal) < 0.05
                      ? 'text-white'
                      : 'text-slate-500'
                  }`}
                >
                  {zVal}x
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => onChangeZoom(Math.min(3, zoom + 0.1))}
            className="p-2 bg-white rounded-full border border-slate-200 shadow-sm"
          >
            <Ionicons name="add" size={18} color="#2563EB" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Framing Position Nudge D-Pad */}
      <View className="mb-6 bg-slate-50 p-4 rounded-2xl border border-slate-200 items-center">
        <View className="flex-row justify-between items-center w-full mb-3">
          <Text className="text-xs font-bold text-slate-700">
            Framing Focal Position
          </Text>
          <View className="flex-row items-center gap-2">
            <Text className="text-xs font-mono font-bold text-blue-600">
              X:{focalX.toFixed(1)} Y:{focalY.toFixed(1)}
            </Text>
            {(focalX !== 0 || focalY !== 0) && (
              <TouchableOpacity
                onPress={() => {
                  onNudgeFocus(-focalX, -focalY);
                }}
              >
                <Text className="text-[10px] font-bold text-red-500 underline">Reset</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View className="items-center justify-center gap-1">
          {/* Top Arrow */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => onNudgeFocus(0, -NUDGE_STEP)}
            className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm mb-1"
          >
            <Ionicons name="chevron-up" size={22} color="#2563EB" />
          </TouchableOpacity>

          <View className="flex-row items-center gap-2">
            {/* Left Arrow */}
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => onNudgeFocus(-NUDGE_STEP, 0)}
              className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm mr-2"
            >
              <Ionicons name="chevron-back" size={22} color="#2563EB" />
            </TouchableOpacity>

            <View className="w-10 h-10 rounded-full bg-blue-100 justify-center items-center">
              <View className="w-3.5 h-3.5 rounded-full bg-blue-600" />
            </View>

            {/* Right Arrow */}
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => onNudgeFocus(NUDGE_STEP, 0)}
              className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm ml-2"
            >
              <Ionicons name="chevron-forward" size={22} color="#2563EB" />
            </TouchableOpacity>
          </View>

          {/* Bottom Arrow */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => onNudgeFocus(0, NUDGE_STEP)}
            className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm mt-1"
          >
            <Ionicons name="chevron-down" size={22} color="#2563EB" />
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};
