import React, { useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import EditorCanvas from "@/app/components/passport/EditorCanvas";
import BackgroundSelector from "@/app/components/passport/BackgroundSelector";
import ActionButton from "@/app/components/passport/ActionButton";

import { passportSizes } from "@/app/utils/passportSizes";
import { PhotoTransform } from "@/app/utils/types";
import {
  uploadImageToBackend,
  removeBackgroundOnBackend,
  getBackendImageUrl,
} from "@/app/utils/api";

export default function EditorScreen() {
  const { image, sizeId, copies } = useLocalSearchParams<{
    image: string;
    sizeId?: string;
    copies?: string;
  }>();

  const [activeImageUri, setActiveImageUri] = useState<string>(image || "");
  const [backgroundColor, setBackgroundColor] = useState<string>("#FFFFFF");
  const [isRemovingBg, setIsRemovingBg] = useState<boolean>(false);

  const [transform, setTransform] = useState<PhotoTransform>({
    scale: 1,
    translateX: 0,
    translateY: 0,
    rotate: 0,
  });

  const selectedSize =
    passportSizes.find((s) => s.id === sizeId) || passportSizes[0];

  const handleAiRemoveBg = async () => {
    if (!activeImageUri) return;

    try {
      setIsRemovingBg(true);
      // Step 1: Upload image to backend
      const uploadRes = await uploadImageToBackend(activeImageUri);

      if (!uploadRes.success || !uploadRes.data?._id) {
        Alert.alert(
          "Backend Offline",
          "AI Background removal requires the backend server running at C:\\resizer\\backend."
        );
        return;
      }

      // Step 2: Trigger AI remove background
      const removeBgRes = await removeBackgroundOnBackend(uploadRes.data._id);

      if (removeBgRes.success && removeBgRes.data?.output) {
        const fullOutputUrl = getBackendImageUrl(removeBgRes.data.output);
        setActiveImageUri(fullOutputUrl);
        Alert.alert("Success", "Background removed successfully!");
      } else {
        Alert.alert("Error", removeBgRes.message || "Background removal failed");
      }
    } catch (error: any) {
      console.error("AI Remove BG error:", error);
      Alert.alert("Error", "Could not process background removal");
    } finally {
      setIsRemovingBg(false);
    }
  };

  const continuePrint = () => {
    router.push({
      pathname: "/passport/print",
      params: {
        image: activeImageUri,
        sizeId: selectedSize.id,
        copies: copies || "16",
        bgColor: backgroundColor,
        scale: transform.scale.toString(),
        translateX: transform.translateX.toString(),
        translateY: transform.translateY.toString(),
      },
    });
  };

  return (
    <View className="flex-1 bg-slate-50 relative">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110 }}
      >
        {/* Header */}
        <View className="px-5 pt-6 flex-row items-center justify-between">
          <View>
            <Text className="text-3xl font-extrabold text-slate-900">Adjust Position</Text>
            <Text className="text-sm font-medium text-slate-500 mt-1">
              Fit face into the guide line & choose background
            </Text>
          </View>
          <View className="px-3 py-1.5 rounded-full bg-blue-100 border border-blue-200">
            <Text className="text-xs font-bold text-blue-800">
              {selectedSize.flag} {selectedSize.name}
            </Text>
          </View>
        </View>

        {/* Editor Canvas with D-Pad & Zoom Controls */}
        <EditorCanvas
          imageUri={activeImageUri}
          backgroundColor={backgroundColor}
          transform={transform}
          onTransformChange={setTransform}
          onRemoveBackground={handleAiRemoveBg}
          isRemovingBg={isRemovingBg}
        />

        {/* Background Color Selector */}
        <BackgroundSelector
          selectedColor={backgroundColor}
          onChangeColor={setBackgroundColor}
        />

        {/* Inline Action Button under Background Selector */}
        <View className="mx-5 mt-6 mb-4 py-  rounded-full flex-row gap-3 justify-center items-center bg-blue-600 text-white">
         <Pressable
  onPress={continuePrint}
  className="mx-5 mt-6 mb-4 rounded-full bg-blue-600 flex-row items-center justify-center"
>
  <Ionicons
    name="document-text-outline"
    size={22}
    color="#FFFFFF"
  />

  <Text
    style={{
      color: "#FFFFFF",
      marginLeft: 3,
      fontSize: 16,
      fontWeight: "700",
    }}
  >
    Generate Print PDF Sheet →
  </Text>
</Pressable>
        </View>
      </ScrollView>

      {/* Sticky Always-Visible Bottom Action Bar */}
      <View
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: "#FCFFFC",
          borderTopWidth: 1,
          borderTopColor: "#e2e8f0",
          paddingHorizontal: 20,
          paddingVertical: 14,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -3 },
          shadowOpacity: 0.1,
          shadowRadius: 6,
          elevation: 10,
        }}
      >
        {/* <ActionButton
          variant="secondary"
          title="Generate Print PDF Sheet"
          onPress={continuePrint}
          icon={<Ionicons name="document-text-outline" size={22} color="#ffffff" />}
        /> */}
      </View>
    </View>
  );
}