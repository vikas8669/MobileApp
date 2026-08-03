import React, { useEffect, useState } from "react";
import { Alert, ScrollView, Text, View, Pressable } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import ImagePickerCard from "@/app/components/passport/ImagePickerCard";
import PhotoSizeSelector from "@/app/components/passport/PhotoSizeSelector";
import CopiesSelector from "@/app/components/passport/CopiesSelector";
import ActionButton from "@/app/components/passport/ActionButton";

import { passportSizes } from "@/app/utils/passportSizes";
import { PassportSize } from "@/app/utils/types";
import { checkBackendHealth } from "@/app/utils/api";

export default function PassportScreen() {
  const [imageUri, setImageUri] = useState<string>();
  const [selectedSize, setSelectedSize] = useState<PassportSize>(passportSizes[0]);
  const [copies, setCopies] = useState(16);
  const [isBackendConnected, setIsBackendConnected] = useState<boolean>(false);

  useEffect(() => {
    checkBackendHealth().then((connected) => {
      setIsBackendConnected(connected);
    });
  }, []);

  const pickFromGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission Required", "Gallery permission is needed to select a photo.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 1,
      allowsEditing: false,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setImageUri(result.assets[0].uri);
    }
  };

  const pickFromCamera = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission Required", "Camera permission is needed to take a photo.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 1,
      allowsEditing: false,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setImageUri(result.assets[0].uri);
    }
  };

  const openEditor = () => {
    if (!imageUri) return;

    router.push({
      pathname: "/passport/editors",
      params: {
        image: imageUri,
        sizeId: selectedSize.id,
        copies: copies.toString(),
      },
    });
  };

  return (
    <ScrollView className="flex-1 bg-slate-50" 
    showsVerticalScrollIndicator={false}
    
    >
      {/* Header Banner */}
      <View className="px-5 pt-6 pb-2">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-3xl font-extrabold text-slate-900">Passport Photo</Text>
            <Text className="text-sm font-medium text-slate-500 mt-1">
              Click or upload photo to create print ready sheets
            </Text>
          </View>

          {/* Backend Connection Indicator */}
          <View
            className={`px-2.5 py-1 rounded-full flex-row items-center border ${
              isBackendConnected
                ? "bg-emerald-50 border-emerald-200"
                : "bg-amber-50 border-amber-200"
            }`}
          >
            <View
              className={`w-2 h-2 rounded-full mr-1.5 ${
                isBackendConnected ? "bg-emerald-500" : "bg-amber-500"
              }`}
            />
            <Text
              className={`text-xs font-bold ${
                isBackendConnected ? "text-emerald-700" : "text-amber-700"
              }`}
            >
              {isBackendConnected ? "Backend Ready" : "Local Mode"}
            </Text>
          </View>
        </View>

        {/* Face Guide shortcut banner */}
        <Pressable
          onPress={() => router.push("/passport/faceGuide")}
          style={({ pressed }) => pressed && { opacity: 0.8 }}
          className="mt-4 bg-blue-50 border border-blue-200 rounded-2xl p-3.5 flex-row items-center justify-between"
        >
          <View className="flex-row items-center flex-1">
            <View className="w-8 h-8 rounded-full bg-blue-600 items-center justify-center mr-3">
              <Ionicons name="information-circle-outline" size={20} color="white" />
            </View>
            <View className="flex-1">
              <Text className="text-xs font-bold text-blue-900">Official Compliance Guide</Text>
              <Text className="text-xs text-blue-700">Check photo rules for official approval</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={16} color="#2563eb" />
        </Pressable>
      </View>

      {/* Dual Option Photo Picker: Camera & Gallery */}
      <ImagePickerCard
        imageUri={imageUri}
        onPickCamera={pickFromCamera}
        onPickGallery={pickFromGallery}
        onClearImage={() => setImageUri(undefined)}
      />

      {/* Prominent Action Button Right Under Photo Picker */}
      {/* <View className="mx-5 mt-4">
        <ActionButton
          title={imageUri ? "Continue to Adjust Position →" : "Upload Photo to Continue"}
          onPress={openEditor}
          disabled={!imageUri}
          icon={<Ionicons name="arrow-forward" size={20} color="white" />}
        />
      </View> */}

      {/* Passport Size Selector */}
      <PhotoSizeSelector
        sizes={passportSizes}
        selected={selectedSize}
        onChange={setSelectedSize}
      />

      {/* Copies Selector */}
      <CopiesSelector copies={copies} onChange={setCopies} />

      {/* Additional Action Button at Bottom of Options */}
      <View className="mx-5 mt-6 mb-3 bg-blue-600 text-white px-4 py-4 rounded-full text-center flex justify-center items-center">
        <ActionButton
          title={imageUri ? "Continue to Adjust Position →" : "Upload Photo to Continue"}
          onPress={openEditor}
          disabled={!imageUri}
          // icon={<Ionicons name="arrow-forward" size={20} color="white" />}
        />
      </View>

      <View className="h-10" />
    </ScrollView>
  );
}