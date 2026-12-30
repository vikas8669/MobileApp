import React, { memo, useEffect, useRef } from "react";
import { PanResponder, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface Props {
  label: string;
  subtitle?: string;
  icon: keyof typeof Ionicons.glyphMap;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (value: number) => void;
}

const RangeSlider = memo(function RangeSlider({
  label,
  subtitle,
  icon,
  value,
  min,
  max,
  step,
  unit = "",
  onChange,
}: Props) {
  const trackWidthRef = useRef<number>(0);
  const grantXRef = useRef<number>(0);
  const lastReportedRef = useRef<number>(value);
  const configRef = useRef({ min, max, step, onChange });

  useEffect(() => {
    configRef.current = { min, max, step, onChange };
  }, [min, max, step, onChange]);

  useEffect(() => {
    lastReportedRef.current = value;
  }, [value]);

  const updateFromPosition = (posX: number) => {
    const width = trackWidthRef.current;
    if (width <= 0) return;

    const { min: minVal, max: maxVal, step: stepVal, onChange: emit } = configRef.current;
    const clampedX = Math.max(0, Math.min(width, posX));
    const ratio = clampedX / width;
    const raw = minVal + ratio * (maxVal - minVal);
    const decimals = stepVal < 1 ? 2 : 0;
    const stepped = Number(
      (Math.round((raw - minVal) / stepVal) * stepVal + minVal).toFixed(decimals)
    );
    const clampedVal = Math.max(minVal, Math.min(maxVal, stepped));

    if (clampedVal !== lastReportedRef.current) {
      lastReportedRef.current = clampedVal;
      emit(clampedVal);
    }
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onStartShouldSetPanResponderCapture: () => true,
      onMoveShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponderCapture: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (evt) => {
        grantXRef.current = evt.nativeEvent.locationX;
        updateFromPosition(grantXRef.current);
      },
      onPanResponderMove: (_evt, gestureState) => {
        updateFromPosition(grantXRef.current + gestureState.dx);
      },
    })
  ).current;

  const percent = max > min ? Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100)) : 0;

  return (
    <View className="mx-5 mt-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center flex-1 mr-3">
          <View className="w-10 h-10 rounded-full bg-slate-100 items-center justify-center mr-3">
            <Ionicons name={icon} size={20} color="#0f172a" />
          </View>
          <View className="flex-1">
            <Text className="font-bold text-slate-900 text-sm">{label}</Text>
            {subtitle ? <Text className="text-xs text-slate-500">{subtitle}</Text> : null}
          </View>
        </View>

        <View
          style={{
            backgroundColor: "#eef2ff",
            borderWidth: 1,
            borderColor: "#c7d2fe",
            paddingHorizontal: 10,
            paddingVertical: 4,
            borderRadius: 999,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: "700", color: "#4338ca" }}>
            {value}
            {unit ? ` ${unit}` : ""}
          </Text>
        </View>
      </View>

      <View
        onLayout={(e) => {
          trackWidthRef.current = e.nativeEvent.layout.width;
        }}
        {...panResponder.panHandlers}
        style={{ height: 34, justifyContent: "center" }}
      >
        <View
          pointerEvents="none"
          style={{
            height: 6,
            width: "100%",
            backgroundColor: "#e2e8f0",
            borderRadius: 999,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              height: "100%",
              width: `${percent}%`,
              backgroundColor: "#4f46e5",
              borderRadius: 999,
            }}
          />
        </View>

        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: `${percent}%`,
            marginLeft: -11,
            width: 22,
            height: 22,
            borderRadius: 11,
            backgroundColor: "#4f46e5",
            borderWidth: 3,
            borderColor: "#ffffff",
            shadowColor: "#0f172a",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.2,
            shadowRadius: 2,
            elevation: 3,
          }}
        />
      </View>

      <View className="flex-row justify-between mt-1">
        <Text className="text-[11px] font-medium text-slate-400">
          {min}
          {unit ? ` ${unit}` : ""}
        </Text>
        <Text className="text-[11px] font-medium text-slate-400">
          {max}
          {unit ? ` ${unit}` : ""}
        </Text>
      </View>
    </View>
  );
});

export default RangeSlider;
