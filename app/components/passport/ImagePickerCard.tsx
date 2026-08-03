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
        <View className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
          <View className="items-center mb-5">
            <View className="w-16 h-16 rounded-full bg-blue-50 items-center justify-center mb-3 border border-blue-100">
              <Ionicons name="cloud-upload-outline" size={34} color="#2563eb" />
            </View>
            <Text className="text-xl font-extrabold text-slate-900">Upload Passport Photo</Text>
            <Text className="text-sm font-medium text-slate-500 text-center mt-1">
              Select Gallery or Camera to upload your photo
            </Text>
          </View>

          {/* Gallery (Blue) & Camera (Green) Side-by-Side Buttons */}
          <View className="flex-row gap-3">
            {/* Gallery Option */}
            <Pressable
              onPress={handleGallery}
              style={({ pressed }) => ({
                flex: 1,
                backgroundColor: "#2563eb",
                paddingVertical: 16,
                paddingHorizontal: 12,
                borderRadius: 16,
                alignItems: "center",
                justifyContent: "center",
                elevation: 3,
                opacity: pressed ? 0.85 : 1,
              })}
            >
              <Ionicons name="images-outline" size={28} color="white" />
              <Text style={{ color: "#ffffff", fontSize: 16, fontWeight: "700", marginTop: 6 }}>
                Gallery
              </Text>
              <Text style={{ color: "#040F0F", fontSize: 12, fontWeight: "500", marginTop: 2 }}>
                Upload Photos
              </Text>
            </Pressable>

            {/* Camera Option */}
            <Pressable
              onPress={handleCamera}
              style={({ pressed }) => ({
                flex: 1,
                backgroundColor: "#16a34a",
                paddingVertical: 16,
                paddingHorizontal: 12,
                borderRadius: 16,
                alignItems: "center",
                justifyContent: "center",
                elevation: 3,
                opacity: pressed ? 0.85 : 1,
              })}
            >
              <Ionicons name="camera-outline" size={28} color="white" />
              <Text style={{ color: "#ffffff", fontSize: 16, fontWeight: "700", marginTop: 6 }}>
                Camera
              </Text>
              <Text style={{ color: "#2BA84A", fontSize: 12, fontWeight: "500", marginTop: 2 }}>
                Click Instantly
              </Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
});

export default ImagePickerCard;