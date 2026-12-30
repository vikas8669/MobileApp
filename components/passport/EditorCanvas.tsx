import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Image as RNImage, PanResponder, Text, TouchableOpacity, View } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { PassportSize, PhotoTransform } from "@/utils/types";
import {
  clampPassportTransform,
  getEditorFrameSize,
  MAX_PASSPORT_ZOOM,
  MIN_PASSPORT_ZOOM,
  normalizeQuarterRotation,
} from "@/utils/passportLayout";
import * as Haptics from "expo-haptics";

export { getEditorFrameSize, MAX_PASSPORT_ZOOM, MIN_PASSPORT_ZOOM };

interface Props {
  imageUri?: string;
  naturalSize?: { width: number; height: number } | null;
  backgroundColor?: string;
  passportSize?: PassportSize;
  transform: PhotoTransform;
  onTransformChange: (transform: PhotoTransform) => void;
  onRemoveBackground?: () => void;
  isRemovingBg?: boolean;
  onImageLoad?: (width: number, height: number) => void;
  onRotatePress?: () => void;
  onReplaceGallery?: () => void;
  onReplaceCamera?: () => void;
  onClearImage?: () => void;
  onGestureActiveChange?: (active: boolean) => void;
}

const STEP_PAN = 10;
const STEP_ZOOM = 0.15;

const EditorCanvas = memo(function EditorCanvas({
  imageUri,
  naturalSize,
  backgroundColor = "#FFFFFF",
  passportSize,
  transform,
  onTransformChange,
  onRemoveBackground,
  isRemovingBg = false,
  onImageLoad,
  onRotatePress,
  onReplaceGallery,
  onReplaceCamera,
  onClearImage,
  onGestureActiveChange,
}: Props) {
  const { frameWidth, frameHeight } = getEditorFrameSize(passportSize);
  const [imgSize, setImgSize] = useState<{ width: number; height: number } | null>(
    naturalSize && naturalSize.width > 0 && naturalSize.height > 0 ? naturalSize : null
  );

  const onImageLoadRef = useRef(onImageLoad);
  onImageLoadRef.current = onImageLoad;

  const onGestureActiveChangeRef = useRef(onGestureActiveChange);
  onGestureActiveChangeRef.current = onGestureActiveChange;

  const propWidth = naturalSize?.width ?? 0;
  const propHeight = naturalSize?.height ?? 0;

  useEffect(() => {
    if (propWidth > 0 && propHeight > 0) {
      setImgSize({ width: propWidth, height: propHeight });
      return;
    }

    let active = true;
    setImgSize(null);
    if (!imageUri) return;

    RNImage.getSize(
      imageUri,
      (width, height) => {
        if (active && width > 0 && height > 0) {
          setImgSize({ width, height });
          onImageLoadRef.current?.(width, height);
        }
      },
      () => {}
    );

    return () => {
      active = false;
    };
  }, [imageUri, propWidth, propHeight]);

  const normRotate = normalizeQuarterRotation(transform.rotate);

  // Compute exact display box matching the passport frame and active image orientation
  const { dispW, dispH } = useMemo(() => {
    if (!imgSize || imgSize.width <= 0 || imgSize.height <= 0) {
      return { dispW: frameWidth, dispH: frameHeight };
    }
    const swapped = normRotate === 90 || normRotate === 270;
    const effW = swapped ? imgSize.height : imgSize.width;
    const effH = swapped ? imgSize.width : imgSize.height;
    const baseScale = Math.max(frameWidth / effW, frameHeight / effH);
    return {
      dispW: imgSize.width * baseScale,
      dispH: imgSize.height * baseScale,
    };
  }, [imgSize, frameWidth, frameHeight, normRotate]);

  const clampTransform = useCallback(
    (next: PhotoTransform): PhotoTransform =>
      clampPassportTransform({
        transform: next,
        imgSize,
        frameWidth,
        frameHeight,
        minZoom: MIN_PASSPORT_ZOOM,
        maxZoom: MAX_PASSPORT_ZOOM,
      }),
    [imgSize, frameWidth, frameHeight]
  );

  // Re-clamp only after imgSize is known when zoom or target passport size changes
  useEffect(() => {
    if (!imgSize) return;
    const clamped = clampTransform(transform);
    if (
      clamped.translateX !== transform.translateX ||
      clamped.translateY !== transform.translateY ||
      clamped.scale !== transform.scale ||
      clamped.rotate !== transform.rotate
    ) {
      onTransformChange(clamped);
    }
  }, [imgSize, clampTransform, transform, onTransformChange]);

  const transformRef = useRef(transform);
  transformRef.current = transform;
  const clampTransformRef = useRef(clampTransform);
  clampTransformRef.current = clampTransform;
  const onTransformChangeRef = useRef(onTransformChange);
  onTransformChangeRef.current = onTransformChange;
  const panStartRef = useRef({ x: 0, y: 0 });

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gesture) =>
        Math.abs(gesture.dx) > 2 || Math.abs(gesture.dy) > 2,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        onGestureActiveChangeRef.current?.(true);
        panStartRef.current = {
          x: transformRef.current.translateX,
          y: transformRef.current.translateY,
        };
      },
      onPanResponderMove: (_, gesture) => {
        const next = clampTransformRef.current({
          ...transformRef.current,
          translateX: panStartRef.current.x + gesture.dx,
          translateY: panStartRef.current.y + gesture.dy,
        });
        onTransformChangeRef.current(next);
      },
      onPanResponderRelease: () => {
        onGestureActiveChangeRef.current?.(false);
      },
      onPanResponderTerminate: () => {
        onGestureActiveChangeRef.current?.(false);
      },
    })
  ).current;

  const handleZoom = useCallback(
    (direction: "in" | "out") => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const newScale =
        direction === "in"
          ? Math.min(Number((transform.scale + STEP_ZOOM).toFixed(2)), MAX_PASSPORT_ZOOM)
          : Math.max(Number((transform.scale - STEP_ZOOM).toFixed(2)), MIN_PASSPORT_ZOOM);

      onTransformChange(
        clampTransform({
          ...transform,
          scale: newScale,
        })
      );
    },
    [transform, onTransformChange, clampTransform]
  );

  const handlePan = useCallback(
    (dx: number, dy: number) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onTransformChange(
        clampTransform({
          ...transform,
          translateX: transform.translateX + dx,
          translateY: transform.translateY + dy,
        })
      );
    },
    [transform, onTransformChange, clampTransform]
  );

  const handleRotate = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (onRotatePress) {
      onRotatePress();
      return;
    }
    onTransformChange({
      ...transform,
      translateX: 0,
      translateY: 0,
      rotate: (transform.rotate + 90) % 360,
    });
  }, [onRotatePress, transform, onTransformChange]);

  const handleReset = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onTransformChange({
      scale: 1,
      translateX: 0,
      translateY: 0,
      rotate: 0,
    });
  }, [onTransformChange]);

  const ovalWidth = Math.round(Math.min(frameWidth * 0.62, frameHeight * 0.52));
  const ovalHeight = Math.round(frameHeight * 0.62);
  const ovalBottomOffset = Math.round(frameHeight * 0.06);

  return (
    <View
      style={{
        marginHorizontal: 16,
        marginTop: 12,
        backgroundColor: "#ffffff",
        borderRadius: 20,
        padding: 14,
        borderWidth: 1,
        borderColor: "#e2e8f0",
        shadowColor: "#0f172a",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
      }}
    >
      {/* Studio Top Bar */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 12,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flex: 1, marginRight: 8 }}>
          <View
            style={{
              width: 26,
              height: 26,
              borderRadius: 8,
              backgroundColor: "#eef2ff",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="crop" size={14} color="#4f46e5" />
          </View>
          <Text style={{ fontSize: 13.5, fontWeight: "700", color: "#0f172a" }}>
            Crop & Adjust
          </Text>
          {passportSize ? (
            <View
              style={{
                backgroundColor: "#f1f5f9",
                paddingHorizontal: 7,
                paddingVertical: 2,
                borderRadius: 999,
                borderWidth: 1,
                borderColor: "#e2e8f0",
              }}
            >
              <Text style={{ fontSize: 10.5, fontWeight: "700", color: "#475569" }}>
                {passportSize.width}×{passportSize.height} {passportSize.unit}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          {onReplaceGallery && (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={onReplaceGallery}
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: "#f1f5f9",
                paddingHorizontal: 9,
                paddingVertical: 5,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: "#e2e8f0",
              }}
            >
              <Ionicons name="images-outline" size={13} color="#334155" />
              <Text style={{ fontSize: 11, fontWeight: "600", color: "#334155", marginLeft: 4 }}>
                Replace
              </Text>
            </TouchableOpacity>
          )}
          {onReplaceCamera && (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={onReplaceCamera}
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                backgroundColor: "#f1f5f9",
                borderWidth: 1,
                borderColor: "#e2e8f0",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="camera-outline" size={14} color="#334155" />
            </TouchableOpacity>
          )}
          {onClearImage && (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={onClearImage}
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                backgroundColor: "#fef2f2",
                borderWidth: 1,
                borderColor: "#fecaca",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="trash-outline" size={14} color="#dc2626" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Canvas Stage */}
      <View
        style={{
          backgroundColor: "#f1f5f9",
          borderRadius: 16,
          paddingVertical: 16,
          alignItems: "center",
          justifyContent: "center",
          borderWidth: 1,
          borderColor: "#e2e8f0",
        }}
      >
        <View
          style={{
            width: frameWidth + 4,
            height: frameHeight + 4,
            borderRadius: 8,
            borderWidth: 2,
            borderColor: "#4f46e5",
            overflow: "hidden",
            position: "relative",
            backgroundColor,
            alignItems: "center",
            justifyContent: "center",
            shadowColor: "#0f172a",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.12,
            shadowRadius: 10,
            elevation: 4,
          }}
        >
          {/* Interactive Drag Surface */}
          <View
            {...panResponder.panHandlers}
            style={{
              width: frameWidth,
              height: frameHeight,
              backgroundColor,
              overflow: "hidden",
              position: "relative",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {imageUri ? (
              <Image
                source={{ uri: imageUri }}
                style={{
                  position: "absolute",
                  left: (frameWidth - dispW) / 2,
                  top: (frameHeight - dispH) / 2,
                  width: dispW,
                  height: dispH,
                  transform: [
                    { translateX: transform.translateX },
                    { translateY: transform.translateY },
                    { scale: transform.scale },
                    { rotate: `${normRotate}deg` },
                  ],
                }}
                contentFit="cover"
                cachePolicy="memory-disk"
                transition={0}
                recyclingKey={imageUri}
              />
            ) : (
              <Text style={{ color: "#94a3b8", fontWeight: "600" }}>No Image Selected</Text>
            )}
          </View>

          {/* Subtle Studio Alignment Guide Overlay */}
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <View
              style={{
                width: ovalWidth,
                height: ovalHeight,
                marginBottom: ovalBottomOffset,
                borderWidth: 1.5,
                borderStyle: "dashed",
                borderColor: "rgba(255, 255, 255, 0.85)",
                borderRadius: 999,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <View
                style={{
                  height: 1,
                  width: Math.round(ovalWidth * 0.74),
                  backgroundColor: "rgba(255, 255, 255, 0.55)",
                  position: "absolute",
                  top: "38%",
                }}
              />
            </View>
          </View>

          {/* Drag Hint Pill */}
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              top: 8,
              left: 8,
              backgroundColor: "rgba(15, 23, 42, 0.62)",
              paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: 999,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <Ionicons name="move" size={10} color="#ffffff" />
            <Text style={{ color: "#ffffff", fontSize: 10, fontWeight: "600", marginLeft: 4 }}>
              Drag to frame
            </Text>
          </View>

          {/* AI Cutout Chip */}
          {onRemoveBackground && (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={onRemoveBackground}
              disabled={isRemovingBg}
              style={{
                position: "absolute",
                bottom: 8,
                backgroundColor: "rgba(15, 23, 42, 0.84)",
                paddingHorizontal: 11,
                paddingVertical: 5,
                borderRadius: 999,
                flexDirection: "row",
                alignItems: "center",
                borderWidth: 1,
                borderColor: "rgba(255,255,255,0.22)",
              }}
            >
              <Ionicons name="sparkles" size={12} color="#a5b4fc" />
              <Text style={{ color: "#ffffff", fontSize: 11, fontWeight: "700", marginLeft: 5 }}>
                {isRemovingBg ? "Removing BG..." : "AI Cutout"}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Clean SaaS Toolbar Controls */}
      <View style={{ marginTop: 12 }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: "700", color: "#475569" }}>
            Zoom {Math.round(transform.scale * 100)}%
          </Text>

          <View style={{ flexDirection: "row", gap: 6 }}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleRotate}
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: "#f8fafc",
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: "#e2e8f0",
              }}
            >
              <Ionicons name="refresh-circle-outline" size={14} color="#4f46e5" />
              <Text style={{ color: "#0f172a", fontSize: 11.5, fontWeight: "600", marginLeft: 4 }}>
                Rotate 90°
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleReset}
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: "#f8fafc",
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: "#e2e8f0",
              }}
            >
              <Ionicons name="refresh" size={13} color="#64748b" />
              <Text style={{ color: "#475569", fontSize: 11.5, fontWeight: "600", marginLeft: 4 }}>
                Reset
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: "#f8fafc",
            borderRadius: 14,
            padding: 10,
            borderWidth: 1,
            borderColor: "#e2e8f0",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => handleZoom("out")}
              style={{
                width: 40,
                height: 40,
                borderRadius: 11,
                backgroundColor: "#ffffff",
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 1,
                borderColor: "#e2e8f0",
              }}
            >
              <Ionicons name="remove" size={18} color="#0f172a" />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => handleZoom("in")}
              style={{
                width: 40,
                height: 40,
                borderRadius: 11,
                backgroundColor: "#ffffff",
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 1,
                borderColor: "#e2e8f0",
              }}
            >
              <Ionicons name="add" size={18} color="#4f46e5" />
            </TouchableOpacity>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => handlePan(-STEP_PAN, 0)}
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                backgroundColor: "#ffffff",
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 1,
                borderColor: "#e2e8f0",
              }}
            >
              <Ionicons name="chevron-back" size={16} color="#334155" />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => handlePan(0, -STEP_PAN)}
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                backgroundColor: "#ffffff",
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 1,
                borderColor: "#e2e8f0",
              }}
            >
              <Ionicons name="chevron-up" size={16} color="#334155" />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => handlePan(0, STEP_PAN)}
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                backgroundColor: "#ffffff",
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 1,
                borderColor: "#e2e8f0",
              }}
            >
              <Ionicons name="chevron-down" size={16} color="#334155" />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => handlePan(STEP_PAN, 0)}
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                backgroundColor: "#ffffff",
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 1,
                borderColor: "#e2e8f0",
              }}
            >
              <Ionicons name="chevron-forward" size={16} color="#334155" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
});

export default EditorCanvas;
