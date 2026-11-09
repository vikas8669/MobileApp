import React, { memo, useCallback } from "react";
import { Pressable, Text, View } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { PhotoTransform } from "@/utils/types";
import * as Haptics from "expo-haptics";

interface Props {
  imageUri?: string;
  backgroundColor?: string;
  transform: PhotoTransform;
  onTransformChange: (transform: PhotoTransform) => void;
  onRemoveBackground?: () => void;
  isRemovingBg?: boolean;
}

const STEP_PAN = 15;
const STEP_ZOOM = 0.15;

const EditorCanvas = memo(function EditorCanvas({
  imageUri,
  backgroundColor = "#FFFFFF",
  transform,
  onTransformChange,
  onRemoveBackground,
  isRemovingBg = false,
}: Props) {
  const handleZoom = useCallback(
    (direction: "in" | "out") => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const newScale =
        direction === "in"
          ? Math.min(transform.scale + STEP_ZOOM, 3.5)
          : Math.max(transform.scale - STEP_ZOOM, 0.5);

      onTransformChange({
        ...transform,
        scale: newScale,
      });
    },
    [transform, onTransformChange]
  );

  const handlePan = useCallback(
    (dx: number, dy: number) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onTransformChange({
        ...transform,
        translateX: transform.translateX + dx,
        translateY: transform.translateY + dy,
      });
    },
    [transform, onTransformChange]
  );

  const handleReset = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onTransformChange({
      scale: 1,
      translateX: 0,
      translateY: 0,
      rotate: 0,
    });
  }, [onTransformChange]);

  return (
    <View className="mx-5 mt-4 items-center">
      {/* Editor Frame */}
      <View
        className="w-64 h-80 rounded-3xl items-center justify-center overflow-hidden border-4 border-slate-900 relative"
        style={{ backgroundColor }}
      >
        {imageUri ? (
          <View className="w-full h-full items-center justify-center overflow-hidden">
            <Image
              source={{ uri: imageUri }}
              style={{
                width: "100%",
                height: "100%",
                transform: [
                  { translateX: transform.translateX },
                  { translateY: transform.translateY },
                  { scale: transform.scale },
                ],
              }}
              contentFit="cover"
            />
          </View>
        ) : (
          <Text className="text-slate-400 font-semibold">No Image Selected</Text>
        )}

        {/* Face Positioning Guide Overlay */}
        <View pointerEvents="none" className="absolute inset-0 items-center justify-center">
          {/* Head & Chin Oval Guide */}
          <View className="w-40 h-52 border-2 border-dashed border-emerald-400 rounded-full items-center justify-center">
            {/* Eye line */}
            <View style={{ height: 1 }} className="w-32 bg-emerald-400/60 absolute top-16" />
            <Text className="text-xs text-emerald-400 font-bold bg-black/40 px-2 py-0.5 rounded absolute top-2">
              ALIGN FACE HERE
            </Text>
          </View>
        </View>

        {/* AI Background Remove Badge */}
        {onRemoveBackground && (
          <Pressable
            onPress={onRemoveBackground}
            disabled={isRemovingBg}
            style={({ pressed }) => ({
              position: "absolute",
              bottom: 12,
              backgroundColor: "rgba(79, 70, 229, 0.9)",
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 999,
              flexDirection: "row",
              alignItems: "center",
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <Ionicons name="sparkles" size={14} color="white" />
            <Text className="text-white text-xs font-bold ml-1.5">
              {isRemovingBg ? "AI Removing BG..." : "AI Auto Cutout"}
            </Text>
          </Pressable>
        )}
      </View>

      {/* Touch Pan & Zoom Control Suite */}
      <View className="w-full mt-5 bg-slate-900 rounded-3xl p-4 border border-slate-800">
        <Text className="text-slate-300 font-bold text-xs uppercase tracking-wider text-center mb-3">
          Adjust Photo Position & Size
        </Text>

        <View className="flex-row items-center justify-around">
          {/* Zoom Controls */}
          <View className="items-center gap-2">
            <Text className="text-slate-400 text-xs font-bold uppercase">Zoom</Text>
            <View className="flex-row gap-2">
              <Pressable
                onPress={() => handleZoom("out")}
                style={({ pressed }) => ({
                  width: 48,
                  height: 48,
                  borderRadius: 16,
                  backgroundColor: "#1e293b",
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 1,
                  borderColor: "#334155",
                  opacity: pressed ? 0.8 : 1,
                })}
              >
                <Ionicons name="remove-circle-outline" size={24} color="#38bdf8" />
              </Pressable>

              <Pressable
                onPress={() => handleZoom("in")}
                style={({ pressed }) => ({
                  width: 48,
                  height: 48,
                  borderRadius: 16,
                  backgroundColor: "#1e293b",
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 1,
                  borderColor: "#334155",
                  opacity: pressed ? 0.8 : 1,
                })}
              >
                <Ionicons name="add-circle-outline" size={24} color="#38bdf8" />
              </Pressable>
            </View>
            <Text className="text-slate-400 text-xs font-semibold">
              {Math.round(transform.scale * 100)}%
            </Text>
          </View>

          {/* D-Pad Pan Controls */}
          <View className="items-center">
            <Text className="text-slate-400 text-xs font-bold uppercase mb-1">Pan Move</Text>
            <View className="items-center">
              {/* Up */}
              <Pressable
                onPress={() => handlePan(0, -STEP_PAN)}
                style={({ pressed }) => ({
                  width: 40,
                  height: 36,
                  borderTopLeftRadius: 12,
                  borderTopRightRadius: 12,
                  backgroundColor: "#1e293b",
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 1,
                  borderColor: "#334155",
                  opacity: pressed ? 0.8 : 1,
                })}
              >
                <Ionicons name="chevron-up" size={20} color="white" />
              </Pressable>

              {/* Left / Reset / Right */}
              <View className="flex-row">
                <Pressable
                  onPress={() => handlePan(-STEP_PAN, 0)}
                  style={({ pressed }) => ({
                    width: 40,
                    height: 36,
                    borderTopLeftRadius: 12,
                    borderBottomLeftRadius: 12,
                    backgroundColor: "#1e293b",
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 1,
                    borderColor: "#334155",
                    opacity: pressed ? 0.8 : 1,
                  })}
                >
                  <Ionicons name="chevron-back" size={20} color="white" />
                </Pressable>

                <Pressable
                  onPress={handleReset}
                  style={({ pressed }) => ({
                    width: 40,
                    height: 36,
                    backgroundColor: "#334155",
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: pressed ? 0.8 : 1,
                  })}
                >
                  <Ionicons name="refresh" size={16} color="#fbbf24" />
                </Pressable>

                <Pressable
                  onPress={() => handlePan(STEP_PAN, 0)}
                  style={({ pressed }) => ({
                    width: 40,
                    height: 36,
                    borderTopRightRadius: 12,
                    borderBottomRightRadius: 12,
                    backgroundColor: "#1e293b",
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 1,
                    borderColor: "#334155",
                    opacity: pressed ? 0.8 : 1,
                  })}
                >
                  <Ionicons name="chevron-forward" size={20} color="white" />
                </Pressable>
              </View>

              {/* Down */}
              <Pressable
                onPress={() => handlePan(0, STEP_PAN)}
                style={({ pressed }) => ({
                  width: 40,
                  height: 36,
                  borderBottomLeftRadius: 12,
                  borderBottomRightRadius: 12,
                  backgroundColor: "#1e293b",
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 1,
                  borderColor: "#334155",
                  opacity: pressed ? 0.8 : 1,
                })}
              >
                <Ionicons name="chevron-down" size={20} color="white" />
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
});

export default EditorCanvas;