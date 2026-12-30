import React, { useCallback, useRef, useState } from "react";
import { Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import ImagePickerCard from "@/components/passport/ImagePickerCard";
import EditorCanvas, {
  getEditorFrameSize,
  MAX_PASSPORT_ZOOM,
  MIN_PASSPORT_ZOOM,
} from "@/components/passport/EditorCanvas";
import BackgroundSelector from "@/components/passport/BackgroundSelector";
import RangeSlider from "@/components/passport/RangeSlider";
import PhotoSizeSelector from "@/components/passport/PhotoSizeSelector";
import CopiesSelector from "@/components/passport/CopiesSelector";
import ActionButton from "@/components/passport/ActionButton";

import { passportSizes } from "@/utils/passportSizes";
import { PassportSize, PhotoTransform } from "@/utils/types";
import { FULL_PASSPORT_PLACEMENT } from "@/utils/passportLayout";
import {
  uploadImageToBackend,
  removeBackgroundOnBackend,
  getBackendImageUrl,
} from "@/utils/api";
import {
  cropFramedPassportImage,
  preparePassportWorkingImage,
  rotatePassportImage90,
  setPassportSessionImage,
  setPassportSessionNaturalSize,
  setPassportSessionPlacement,
} from "@/utils/passportSession";

export default function PassportScreen() {
  const [imageUri, setImageUri] = useState<string>();
  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number } | null>(null);
  const [selectedSize, setSelectedSize] = useState<PassportSize>(passportSizes[0]);
  const [copies, setCopies] = useState(16);
  const [backgroundColor, setBackgroundColor] = useState<string>("#FFFFFF");
  const [isRemovingBg, setIsRemovingBg] = useState<boolean>(false);
  const [isPreparingImage, setIsPreparingImage] = useState<boolean>(false);
  const [isPreparingNext, setIsPreparingNext] = useState<boolean>(false);
  const [isCanvasDragging, setIsCanvasDragging] = useState<boolean>(false);
  const imageSeqRef = useRef<number>(0);

  const [transform, setTransform] = useState<PhotoTransform>({
    scale: 1,
    translateX: 0,
    translateY: 0,
    rotate: 0,
  });

  const applyPickedImage = async (rawUri: string, width?: number, height?: number) => {
    const seq = ++imageSeqRef.current;
    const hint = width && height ? { width, height } : null;

    setImageUri(rawUri);
    setPassportSessionImage(rawUri);
    setNaturalSize(hint);
    setPassportSessionNaturalSize(hint);
    setPassportSessionPlacement({ ...FULL_PASSPORT_PLACEMENT });
    setTransform({ scale: 1, translateX: 0, translateY: 0, rotate: 0 });
    setIsPreparingImage(true);

    try {
      const prepared = await preparePassportWorkingImage(rawUri, hint);
      if (seq !== imageSeqRef.current || !prepared) return;

      const resolvedSize =
        prepared.width > 0 && prepared.height > 0
          ? { width: prepared.width, height: prepared.height }
          : hint;

      setImageUri(prepared.uri);
      setPassportSessionImage(prepared.uri);
      setNaturalSize(resolvedSize);
      setPassportSessionNaturalSize(resolvedSize);
    } finally {
      if (seq === imageSeqRef.current) {
        setIsPreparingImage(false);
      }
    }
  };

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
      base64: false,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const asset = result.assets[0];
      await applyPickedImage(asset.uri, asset.width, asset.height);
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
      base64: false,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const asset = result.assets[0];
      await applyPickedImage(asset.uri, asset.width, asset.height);
    }
  };

  const handleClearImage = () => {
    imageSeqRef.current += 1;
    setImageUri(undefined);
    setNaturalSize(null);
    setIsPreparingImage(false);
    setPassportSessionImage(undefined);
    setPassportSessionNaturalSize(null);
    setPassportSessionPlacement({ ...FULL_PASSPORT_PLACEMENT });
    setTransform({ scale: 1, translateX: 0, translateY: 0, rotate: 0 });
  };

  const handleImageLoadFallback = useCallback((w: number, h: number) => {
    setNaturalSize((prev) => prev || { width: w, height: h });
  }, []);

  const handleRotate = async () => {
    if (!imageUri || isPreparingImage) return;
    try {
      const rotated = await rotatePassportImage90(imageUri);
      if (rotated) {
        const nextSize = { width: rotated.width, height: rotated.height };
        setImageUri(rotated.uri);
        setPassportSessionImage(rotated.uri);
        setNaturalSize(nextSize);
        setPassportSessionNaturalSize(nextSize);
        setTransform((prev) => ({
          ...prev,
          translateX: 0,
          translateY: 0,
          rotate: 0,
        }));
      }
    } catch (err) {
      console.warn("Rotate fallback:", err);
      setTransform((prev) => ({
        ...prev,
        translateX: 0,
        translateY: 0,
        rotate: (prev.rotate + 90) % 360,
      }));
    }
  };

  const handleAiRemoveBg = async () => {
    if (!imageUri || isPreparingImage) return;
    const seq = imageSeqRef.current;
    try {
      setIsRemovingBg(true);
      const uploadRes = await uploadImageToBackend(imageUri);
      if (!uploadRes.success || !uploadRes.data?._id) {
        Alert.alert(
          "Studio Cloud Unavailable",
          "AI Background cutout requires an active cloud connection. You can still crop and export offline."
        );
        return;
      }

      const removeBgRes = await removeBackgroundOnBackend(uploadRes.data._id);
      if (removeBgRes.success && removeBgRes.data?.output) {
        const fullOutputUrl = getBackendImageUrl(removeBgRes.data.output);
        const prepared = await preparePassportWorkingImage(fullOutputUrl);
        if (seq !== imageSeqRef.current) return;

        const nextUri = prepared?.uri || fullOutputUrl;
        const nextSize =
          prepared && prepared.width > 0 && prepared.height > 0
            ? { width: prepared.width, height: prepared.height }
            : null;

        setImageUri(nextUri);
        setPassportSessionImage(nextUri);
        setNaturalSize(nextSize);
        setPassportSessionNaturalSize(nextSize);
      } else {
        Alert.alert("Error", removeBgRes.message || "Background removal failed");
      }
    } catch {
      Alert.alert("Connection Error", "Could not reach AI Cutout service.");
    } finally {
      setIsRemovingBg(false);
    }
  };

  const continueToPrintSheet = async () => {
    if (!imageUri || isPreparingNext || isPreparingImage) return;

    let finalUri = imageUri;
    let finalPlacement = { ...FULL_PASSPORT_PLACEMENT };
    try {
      setIsPreparingNext(true);
      const { frameWidth, frameHeight } = getEditorFrameSize(selectedSize);
      const cropped = await cropFramedPassportImage({
        uri: imageUri,
        naturalSize,
        frameWidth,
        frameHeight,
        transform,
        passportSize: selectedSize,
      });
      finalUri = cropped.uri || imageUri;
      finalPlacement = cropped.placement;
    } catch (cropErr) {
      console.warn("Crop fallback:", cropErr);
      finalUri = imageUri;
      finalPlacement = { ...FULL_PASSPORT_PLACEMENT };
    } finally {
      setIsPreparingNext(false);
    }

    setPassportSessionImage(finalUri);
    setPassportSessionPlacement(finalPlacement);

    router.push({
      pathname: "/passport/print",
      params: {
        image: finalUri,
        sizeId: selectedSize.id,
        copies: copies.toString(),
        bgColor: backgroundColor,
        placement: JSON.stringify(finalPlacement),
      },
    });
  };

  return (
    <ScrollView
      scrollEnabled={!isCanvasDragging}
      style={{ flex: 1, backgroundColor: "#f8fafc" }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      {/* Clean SaaS Header + Stepper */}
      <View style={{ paddingHorizontal: 16, paddingTop: 18, paddingBottom: 4 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View style={{ flex: 1, marginRight: 10 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <View
                style={{
                  backgroundColor: "#eef2ff",
                  paddingHorizontal: 8,
                  paddingVertical: 3,
                  borderRadius: 999,
                  borderWidth: 1,
                  borderColor: "#c7d2fe",
                }}
              >
                <Text style={{ fontSize: 10.5, fontWeight: "700", color: "#4338ca" }}>
                  STEP 1 OF 2
                </Text>
              </View>
              <Text style={{ fontSize: 11.5, fontWeight: "600", color: "#64748b" }}>
                Upload & Frame
              </Text>
            </View>
            <Text style={{ fontSize: 24, fontWeight: "800", color: "#0f172a", letterSpacing: -0.4 }}>
              Passport Studio
            </Text>
            <Text style={{ fontSize: 13, fontWeight: "500", color: "#64748b", marginTop: 2 }}>
              Upload a portrait, frame it cleanly, and generate print sheets
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push("/passport/faceGuide")}
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: "#ffffff",
              borderWidth: 1,
              borderColor: "#e2e8f0",
              paddingHorizontal: 10,
              paddingVertical: 7,
              borderRadius: 12,
            }}
          >
            <Ionicons name="help-circle-outline" size={16} color="#475569" />
            <Text style={{ fontSize: 11.5, fontWeight: "600", color: "#334155", marginLeft: 4 }}>
              Specs
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Immediate Upload -> Live Adjustment Studio */}
      {imageUri ? (
        <>
          <EditorCanvas
            imageUri={imageUri}
            naturalSize={naturalSize}
            backgroundColor={backgroundColor}
            passportSize={selectedSize}
            transform={transform}
            onTransformChange={setTransform}
            onRemoveBackground={handleAiRemoveBg}
            isRemovingBg={isRemovingBg}
            onImageLoad={handleImageLoadFallback}
            onRotatePress={handleRotate}
            onReplaceGallery={pickFromGallery}
            onReplaceCamera={pickFromCamera}
            onClearImage={handleClearImage}
            onGestureActiveChange={setIsCanvasDragging}
          />

          <RangeSlider
            label="Zoom Level"
            subtitle="Zoom out to fit or zoom in to align face"
            icon="search-outline"
            value={Number(transform.scale.toFixed(2))}
            min={MIN_PASSPORT_ZOOM}
            max={MAX_PASSPORT_ZOOM}
            step={0.05}
            unit="x"
            onChange={(val) =>
              setTransform((prev) => ({
                ...prev,
                scale: val,
              }))
            }
          />

          <BackgroundSelector
            selectedColor={backgroundColor}
            onChangeColor={setBackgroundColor}
          />
        </>
      ) : (
        <ImagePickerCard
          imageUri={imageUri}
          onPickCamera={pickFromCamera}
          onPickGallery={pickFromGallery}
          onClearImage={handleClearImage}
        />
      )}

      {/* Passport Size Selector */}
      <PhotoSizeSelector
        sizes={passportSizes}
        selected={selectedSize}
        onChange={setSelectedSize}
      />

      {/* Copies Selector */}
      <CopiesSelector copies={copies} onChange={setCopies} />

      {/* Primary SaaS Action Button */}
      <View style={{ marginHorizontal: 16, marginTop: 22 }}>
        <ActionButton
          title={
            isPreparingImage
              ? "Preparing Photo..."
              : isPreparingNext
              ? "Cropping Photo..."
              : imageUri
              ? "Continue to Print Sheet →"
              : "Upload Photo to Continue"
          }
          variant={imageUri ? "primary" : "dark"}
          loading={isPreparingNext || isPreparingImage}
          onPress={imageUri ? continueToPrintSheet : pickFromGallery}
          icon={
            <Ionicons
              name={imageUri ? "arrow-forward-circle-outline" : "images-outline"}
              size={20}
              color="#ffffff"
            />
          }
        />
      </View>
    </ScrollView>
  );
}
