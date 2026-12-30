import React, { useCallback, useEffect, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { useLocalSearchParams, router, Stack } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import EditorCanvas, {
  getEditorFrameSize,
  MAX_PASSPORT_ZOOM,
  MIN_PASSPORT_ZOOM,
} from "@/components/passport/EditorCanvas";
import BackgroundSelector from "@/components/passport/BackgroundSelector";
import RangeSlider from "@/components/passport/RangeSlider";
import ActionButton from "@/components/passport/ActionButton";

import { passportSizes } from "@/utils/passportSizes";
import { PhotoTransform } from "@/utils/types";
import { FULL_PASSPORT_PLACEMENT } from "@/utils/passportLayout";
import {
  uploadImageToBackend,
  removeBackgroundOnBackend,
  getBackendImageUrl,
} from "@/utils/api";
import {
  cropFramedPassportImage,
  getPassportSessionImage,
  getPassportSessionNaturalSize,
  normalizeLocalImageUri,
  preparePassportWorkingImage,
  rotatePassportImage90,
  setPassportSessionImage,
  setPassportSessionNaturalSize,
  setPassportSessionPlacement,
} from "@/utils/passportSession";

export default function EditorScreen() {
  const { image, sizeId, copies } = useLocalSearchParams<{
    image: string;
    sizeId?: string;
    copies?: string;
  }>();

  const initialUri = normalizeLocalImageUri(image || getPassportSessionImage());
  const [activeImageUri, setActiveImageUri] = useState<string>(initialUri);
  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number } | null>(
    getPassportSessionNaturalSize()
  );
  const [backgroundColor, setBackgroundColor] = useState<string>("#FFFFFF");
  const [isRemovingBg, setIsRemovingBg] = useState<boolean>(false);
  const [isPreparingImage, setIsPreparingImage] = useState<boolean>(false);
  const [isPreparingNext, setIsPreparingNext] = useState<boolean>(false);
  const [isCanvasDragging, setIsCanvasDragging] = useState<boolean>(false);

  const [transform, setTransform] = useState<PhotoTransform>({
    scale: 1,
    translateX: 0,
    translateY: 0,
    rotate: 0,
  });

  const selectedSize =
    passportSizes.find((s) => s.id === sizeId) || passportSizes[0];

  useEffect(() => {
    let active = true;
    if (!initialUri) return;

    setIsPreparingImage(true);
    preparePassportWorkingImage(initialUri, getPassportSessionNaturalSize())
      .then((prepared) => {
        if (!active || !prepared) return;
        const nextSize =
          prepared.width > 0 && prepared.height > 0
            ? { width: prepared.width, height: prepared.height }
            : null;
        setActiveImageUri(prepared.uri);
        setPassportSessionImage(prepared.uri);
        setNaturalSize(nextSize);
        setPassportSessionNaturalSize(nextSize);
      })
      .finally(() => {
        if (active) setIsPreparingImage(false);
      });

    return () => {
      active = false;
    };
  }, [initialUri]);

  const handleImageLoadFallback = useCallback((w: number, h: number) => {
    setNaturalSize((prev) => prev || { width: w, height: h });
  }, []);

  const handleAiRemoveBg = async () => {
    if (!activeImageUri || isPreparingImage) return;

    try {
      setIsRemovingBg(true);
      const uploadRes = await uploadImageToBackend(activeImageUri);

      if (!uploadRes.success || !uploadRes.data?._id) {
        Alert.alert(
          "Studio Cloud Unavailable",
          "AI Background cutout requires an active cloud connection."
        );
        return;
      }

      const removeBgRes = await removeBackgroundOnBackend(uploadRes.data._id);

      if (removeBgRes.success && removeBgRes.data?.output) {
        const fullOutputUrl = getBackendImageUrl(removeBgRes.data.output);
        const prepared = await preparePassportWorkingImage(fullOutputUrl);
        const nextUri = prepared?.uri || fullOutputUrl;
        const nextSize =
          prepared && prepared.width > 0 && prepared.height > 0
            ? { width: prepared.width, height: prepared.height }
            : null;

        setActiveImageUri(nextUri);
        setPassportSessionImage(nextUri);
        setNaturalSize(nextSize);
        setPassportSessionNaturalSize(nextSize);
      } else {
        Alert.alert("Error", removeBgRes.message || "Background removal failed");
      }
    } catch {
      Alert.alert("Connection Error", "Could not process background removal");
    } finally {
      setIsRemovingBg(false);
    }
  };

  const handleNativeRotate = async () => {
    if (!activeImageUri || isPreparingImage) return;
    try {
      const rotated = await rotatePassportImage90(activeImageUri);
      if (rotated) {
        const nextSize = { width: rotated.width, height: rotated.height };
        setActiveImageUri(rotated.uri);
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
      console.warn("Native rotate fallback:", err);
      setTransform((prev) => ({
        ...prev,
        translateX: 0,
        translateY: 0,
        rotate: (prev.rotate + 90) % 360,
      }));
    }
  };

  const continuePrint = async () => {
    if (!activeImageUri || isPreparingNext || isPreparingImage) return;

    let finalImageUri = activeImageUri;
    let finalPlacement = { ...FULL_PASSPORT_PLACEMENT };
    try {
      setIsPreparingNext(true);
      const { frameWidth, frameHeight } = getEditorFrameSize(selectedSize);
      const cropped = await cropFramedPassportImage({
        uri: activeImageUri,
        naturalSize,
        frameWidth,
        frameHeight,
        transform,
        passportSize: selectedSize,
      });
      finalImageUri = cropped.uri || activeImageUri;
      finalPlacement = cropped.placement;
    } catch (cropErr) {
      console.warn("Native crop fallback:", cropErr);
      finalImageUri = activeImageUri;
      finalPlacement = { ...FULL_PASSPORT_PLACEMENT };
    } finally {
      setIsPreparingNext(false);
    }

    setPassportSessionImage(finalImageUri);
    setPassportSessionPlacement(finalPlacement);

    router.push({
      pathname: "/passport/print",
      params: {
        image: finalImageUri,
        sizeId: selectedSize.id,
        copies: copies || "16",
        bgColor: backgroundColor,
        placement: JSON.stringify(finalPlacement),
      },
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#f8fafc" }}>
      <Stack.Screen
        options={{
          title: "Crop & Adjust",
          headerTitle: "Crop & Adjust",
        }}
      />
      <ScrollView
        scrollEnabled={!isCanvasDragging}
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Header */}
        <View
          style={{
            paddingHorizontal: 16,
            paddingTop: 18,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View style={{ flex: 1, marginRight: 10 }}>
            <Text style={{ fontSize: 22, fontWeight: "800", color: "#0f172a" }}>
              Crop & Adjust
            </Text>
            <Text style={{ fontSize: 13, fontWeight: "500", color: "#64748b", marginTop: 2 }}>
              Drag, zoom & frame your portrait inside the guide
            </Text>
          </View>
          <View
            style={{
              paddingHorizontal: 10,
              paddingVertical: 5,
              borderRadius: 999,
              backgroundColor: "#eef2ff",
              borderWidth: 1,
              borderColor: "#c7d2fe",
            }}
          >
            <Text style={{ fontSize: 11.5, fontWeight: "700", color: "#4338ca" }}>
              {selectedSize.name}
            </Text>
          </View>
        </View>

        <EditorCanvas
          imageUri={activeImageUri}
          naturalSize={naturalSize}
          backgroundColor={backgroundColor}
          passportSize={selectedSize}
          transform={transform}
          onTransformChange={setTransform}
          onRemoveBackground={handleAiRemoveBg}
          isRemovingBg={isRemovingBg}
          onImageLoad={handleImageLoadFallback}
          onRotatePress={handleNativeRotate}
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

        <View style={{ marginHorizontal: 16, marginTop: 22 }}>
          <ActionButton
            title={
              isPreparingImage
                ? "Preparing Photo..."
                : isPreparingNext
                ? "Cropping Photo..."
                : "Continue to Print Sheet →"
            }
            variant="primary"
            loading={isPreparingNext || isPreparingImage}
            onPress={continuePrint}
            icon={<Ionicons name="arrow-forward-circle-outline" size={20} color="#ffffff" />}
          />
        </View>
      </ScrollView>
    </View>
  );
}
