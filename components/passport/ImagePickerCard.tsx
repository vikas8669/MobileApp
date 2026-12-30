import React, { memo, useCallback } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

interface Props {
  imageUri?: string;
  onPickGallery: () => void;
  onPickCamera: () => void;
  onClearImage?: () => void;
}

const ImagePickerCard = memo(function ImagePickerCard({
  imageUri,
  onPickGallery,
  onPickCamera,
  onClearImage,
}: Props) {
  const handleCamera = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPickCamera();
  }, [onPickCamera]);

  const handleGallery = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPickGallery();
  }, [onPickGallery]);

  const handleClear = useCallback(() => {
    if (onClearImage) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onClearImage();
    }
  }, [onClearImage]);

  return (
    <View style={{ marginHorizontal: 16, marginTop: 12 }}>
      {imageUri ? (
        <View
          style={{
            backgroundColor: "#ffffff",
            borderRadius: 20,
            padding: 14,
            borderWidth: 1,
            borderColor: "#e2e8f0",
          }}
        >
          <View
            style={{
              width: "100%",
              height: 240,
              borderRadius: 14,
              overflow: "hidden",
              backgroundColor: "#0f172a",
              position: "relative",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Image
              source={{ uri: imageUri }}
              style={{ width: "100%", height: "100%" }}
              contentFit="contain"
              cachePolicy="memory-disk"
              transition={0}
              recyclingKey={imageUri}
            />

            {onClearImage && (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleClear}
                style={{
                  position: "absolute",
                  top: 10,
                  right: 10,
                  backgroundColor: "rgba(15, 23, 42, 0.78)",
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 999,
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <Ionicons name="close" size={14} color="#ffffff" />
                <Text style={{ color: "#ffffff", fontSize: 12, fontWeight: "700", marginLeft: 4 }}>
                  Remove
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleGallery}
              style={{
                flex: 1,
                paddingVertical: 12,
                borderRadius: 12,
                backgroundColor: "#eef2ff",
                borderWidth: 1,
                borderColor: "#c7d2fe",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="images-outline" size={17} color="#4338ca" />
              <Text style={{ color: "#4338ca", fontSize: 13, fontWeight: "700", marginLeft: 6 }}>
                Replace Photo
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleCamera}
              style={{
                flex: 1,
                paddingVertical: 12,
                borderRadius: 12,
                backgroundColor: "#f1f5f9",
                borderWidth: 1,
                borderColor: "#e2e8f0",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="camera-outline" size={17} color="#0f172a" />
              <Text style={{ color: "#0f172a", fontSize: 13, fontWeight: "700", marginLeft: 6 }}>
                Retake
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        /* SaaS Upload Dropzone */
        <View
          style={{
            backgroundColor: "#ffffff",
            borderRadius: 20,
            padding: 16,
            borderWidth: 1,
            borderColor: "#e2e8f0",
            shadowColor: "#0f172a",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.04,
            shadowRadius: 8,
            elevation: 2,
          }}
        >
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleGallery}
            style={{
              alignItems: "center",
              marginBottom: 14,
              paddingVertical: 24,
              paddingHorizontal: 16,
              borderRadius: 16,
              backgroundColor: "#f8fafc",
              borderWidth: 1.5,
              borderStyle: "dashed",
              borderColor: "#cbd5e1",
            }}
          >
            <View
              style={{
                width: 54,
                height: 54,
                borderRadius: 16,
                backgroundColor: "#eef2ff",
                borderWidth: 1,
                borderColor: "#c7d2fe",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 12,
              }}
            >
              <Ionicons name="cloud-upload-outline" size={26} color="#4f46e5" />
            </View>
            <Text style={{ fontSize: 16, fontWeight: "700", color: "#0f172a" }}>
              Select Portrait Photo
            </Text>
            <Text
              style={{
                fontSize: 12,
                fontWeight: "500",
                color: "#64748b",
                textAlign: "center",
                marginTop: 4,
              }}
            >
              Upload from gallery to crop, zoom & align instantly
            </Text>
          </TouchableOpacity>

          <View style={{ flexDirection: "row", gap: 10 }}>
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={handleGallery}
              style={{
                flex: 1,
                backgroundColor: "#4f46e5",
                paddingVertical: 13,
                paddingHorizontal: 12,
                borderRadius: 12,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="images-outline" size={18} color="#ffffff" />
              <Text style={{ color: "#ffffff", fontSize: 13.5, fontWeight: "700", marginLeft: 7 }}>
                Photo Library
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleCamera}
              style={{
                flex: 1,
                backgroundColor: "#f1f5f9",
                borderWidth: 1,
                borderColor: "#e2e8f0",
                paddingVertical: 13,
                paddingHorizontal: 12,
                borderRadius: 12,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="camera-outline" size={18} color="#0f172a" />
              <Text style={{ color: "#0f172a", fontSize: 13.5, fontWeight: "700", marginLeft: 7 }}>
                Camera
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
});

export default ImagePickerCard;
