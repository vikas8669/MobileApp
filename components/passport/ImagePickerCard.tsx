import React, { memo, useCallback } from "react";
import { Image, Pressable, Text, View } from "react-native";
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
    <View className="mx-5 mt-4">
      {imageUri ? (
        /* Image Selected Preview Card */
        <View className="bg-white rounded-3xl p-4 border border-slate-200 shadow-sm">
          <View
            style={{ width: "100%", height: 260 }}
            className="rounded-2xl overflow-hidden bg-slate-900 relative items-center justify-center border border-slate-300"
          >
            <Image
              source={{ uri: imageUri }}
              style={{ width: "100%", height: "100%" }}
              resizeMode="contain"
            />

            {/* Remove / Clear Overlay Button Top Right */}
            {onClearImage && (
              <View className="absolute top-3 right-3 z-10">
                <Pressable
                  onPress={handleClear}
                  style={({ pressed }) => ({
                    backgroundColor: "#ef4444",
                    paddingHorizontal: 14,
                    paddingVertical: 8,
                    borderRadius: 999,
                    flexDirection: "row",
                    alignItems: "center",
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.3,
                    shadowRadius: 3,
                    elevation: 4,
                    opacity: pressed ? 0.8 : 1,
                  })}
                >
                  <Ionicons name="trash-outline" size={16} color="white" />
                  <Text style={{ color: "#ffffff", fontSize: 13, fontWeight: "700", marginLeft: 4 }}>
                    Remove
                  </Text>
                </Pressable>
              </View>
            )}
          </View>

          {/* Change Photo Action Bar */}
          <View className="flex-row gap-3 mt-4">
            <Pressable
              onPress={handleGallery}
              style={({ pressed }) => ({
                flex: 1,
                paddingVertical: 14,
                paddingHorizontal: 12,
                borderRadius: 14,
                backgroundColor: "#2563eb",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.85 : 1,
              })}
            >
              <Ionicons name="images-outline" size={20} color="white" />
              <Text style={{ color: "#ffffff", fontSize: 14, fontWeight: "700", marginLeft: 8 }}>
                Change Photo
              </Text>
            </Pressable>

            <Pressable
              onPress={handleCamera}
              style={({ pressed }) => ({
                flex: 1,
                paddingVertical: 14,
                paddingHorizontal: 12,
                borderRadius: 14,
                backgroundColor: "#16a34a",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.85 : 1,
              })}
            >
              <Ionicons name="camera-outline" size={20} color="white" />
              <Text style={{ color: "#ffffff", fontSize: 14, fontWeight: "700", marginLeft: 8 }}>
                Retake Camera
              </Text>
            </Pressable>
          </View>
        </View>
      ) : (
        /* Empty Upload Choice State */
        <View className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm">
          {/* Main Clickable Upload Card - Automatically opens Gallery */}
          <Pressable
            onPress={handleGallery}
            style={({ pressed }) => ({
              opacity: pressed ? 0.85 : 1,
            })}
            className="items-center mb-5 p-5 rounded-2xl bg-blue-50/60 border-2 border-dashed border-blue-300 active:bg-blue-100/50"
          >
            <View className="w-16 h-16 rounded-full bg-blue-600 items-center justify-center mb-3 shadow-md">
              <Ionicons name="cloud-upload-outline" size={32} color="#ffffff" />
            </View>
            <Text className="text-xl font-extrabold text-slate-900">Upload Passport Photo</Text>
            <Text className="text-xs font-bold text-blue-600 text-center mt-1">
              Tap here to automatically select photo from Gallery 📱
            </Text>
          </Pressable>

          {/* Gallery (Blue) & Camera (Green) Side-by-Side Buttons */}
          <View className="flex-row gap-3">
            {/* Gallery Option */}
            <Pressable
              onPress={handleGallery}
              style={({ pressed }) => ({
                flex: 1,
                backgroundColor: "#2563eb",
                paddingVertical: 14,
                paddingHorizontal: 12,
                borderRadius: 16,
                alignItems: "center",
                justifyContent: "center",
                elevation: 3,
                opacity: pressed ? 0.85 : 1,
              })}
            >
              <Ionicons name="images-outline" size={24} color="white" />
              <Text style={{ color: "#ffffff", fontSize: 15, fontWeight: "700", marginTop: 4 }}>
                Gallery
              </Text>
              <Text style={{ color: "#2563EB", fontSize: 11, fontWeight: "600", marginTop: 1 }}>
                Choose Existing
              </Text>
            </Pressable>

            {/* Camera Option */}
            <Pressable
              onPress={handleCamera}
              style={({ pressed }) => ({
                flex: 1,
                backgroundColor: "#16a34a",
                paddingVertical: 14,
                paddingHorizontal: 12,
                borderRadius: 16,
                alignItems: "center",
                justifyContent: "center",
                elevation: 3,
                opacity: pressed ? 0.85 : 1,
              })}
            >
              <Ionicons name="camera-outline" size={24} color="white" />
              <Text style={{ color: "#ffffff", fontSize: 15, fontWeight: "700", marginTop: 4 }}>
                Camera
              </Text>
              <Text style={{ color: "#22C55E", fontSize: 11, fontWeight: "600", marginTop: 1 }}>
                Take New Photo
              </Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
});

export default ImagePickerCard;