import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useLocalSearchParams, Stack } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { uploadImageToBackend } from "@/utils/api";
import CopiesSelector from "@/components/passport/CopiesSelector";
import PreviewSheet from "@/components/passport/PreviewSheet";
import RangeSlider from "@/components/passport/RangeSlider";
import ActionButton from "@/components/passport/ActionButton";

import { passportSizes } from "@/utils/passportSizes";
import { PaperSize } from "@/utils/types";
import { getPassportSizeMm, parsePlacementParam } from "@/utils/passportLayout";
import { generatePdf } from "@/utils/generatePdf";
import { downloadPdf } from "@/utils/pdfDownload";
import { useGeneratePrintPdf } from "@/hooks/usePrint";
import {
  getPassportSessionImage,
  getPassportSessionPlacement,
  isPngImageUri,
  normalizeLocalImageUri,
} from "@/utils/passportSession";

export default function PrintScreen() {
  const {
    image,
    sizeId,
    copies: initialCopies,
    bgColor,
    placement: placementParam,
  } = useLocalSearchParams<{
    image: string;
    sizeId?: string;
    copies?: string;
    bgColor?: string;
    placement?: string;
  }>();

  const resolvedImageUri = useMemo(
    () => normalizeLocalImageUri(image || getPassportSessionImage()),
    [image]
  );

  const resolvedPlacement = useMemo(() => {
    if (placementParam) return parsePlacementParam(placementParam);
    if (!image) return getPassportSessionPlacement();
    return parsePlacementParam();
  }, [placementParam, image]);

  const [copies, setCopies] = useState<number>(
    initialCopies ? parseInt(initialCopies, 10) || 16 : 16
  );
  const [paperSize, setPaperSize] = useState<PaperSize>("A4");
  const [showCutLines, setShowCutLines] = useState<boolean>(true);
  const [photoGapMm, setPhotoGapMm] = useState<number>(2);
  const [imageBorder, setImageBorder] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);

  const selectedSize =
    passportSizes.find((s) => s.id === sizeId) || passportSizes[0];

  const printPdfMutation = useGeneratePrintPdf();

  const handleGeneratePdf = async () => {
    if (!resolvedImageUri) {
      Alert.alert("Missing Image", "Please select a photo first.");
      return;
    }

    try {
      setLoading(true);

      const { photoWidthMm, photoHeightMm } = getPassportSizeMm(selectedSize);
      const isStandardA4Sheet =
        paperSize === "A4" &&
        Math.abs(photoWidthMm - 35) < 0.1 &&
        Math.abs(photoHeightMm - 45) < 0.1 &&
        resolvedPlacement.widthPct === 100 &&
        resolvedPlacement.heightPct === 100 &&
        (!isPngImageUri(resolvedImageUri) ||
          (bgColor || "#FFFFFF").toUpperCase() === "#FFFFFF");

      if (isStandardA4Sheet) {
        try {
          const uploadResponse = await uploadImageToBackend(resolvedImageUri);
          if (!uploadResponse.success || !uploadResponse.data?.originalPath) {
            console.warn("Backend image upload notice:", uploadResponse.message);
          } else {
            const response = await printPdfMutation.mutateAsync({
              images: [uploadResponse.data.originalPath],
              copies,
              gapMm: photoGapMm,
            });

            if (response.success && response.downloadUrl) {
              await downloadPdf(response.downloadUrl);
              return;
            }
            console.warn("Backend 600 DPI generate notice:", response.message);
          }
        } catch (backendErr) {
          console.warn(
            "Backend 600 DPI PDF unavailable, falling back to high-res local PDF:",
            backendErr
          );
        }
      }

      await generatePdf({
        imageUri: resolvedImageUri,
        copies,
        passportSize: selectedSize,
        paperSize,
        showCutLines,
        gapMm: photoGapMm,
        borderWidth: imageBorder,
        backgroundColor: bgColor || "#FFFFFF",
        placement: resolvedPlacement,
      });
    } catch (error: any) {
      console.log("PDF ERROR", error);
      Alert.alert(
        "Error",
        error.message ||
          "Could not generate 600 DPI PDF sheet. Please try fewer copies or another photo."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#f8fafc" }}>
      <Stack.Screen
        options={{
          title: "Print & Export",
          headerTitle: "Print & Export",
        }}
      />
      <ScrollView
        scrollEnabled={!loading}
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 44 }}
      >
        {/* Clean SaaS Header + Stepper */}
        <View style={{ paddingHorizontal: 16, paddingTop: 18 }}>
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
                STEP 2 OF 2
              </Text>
            </View>
            <Text style={{ fontSize: 11.5, fontWeight: "600", color: "#64748b" }}>
              Sheet Layout & PDF
            </Text>
          </View>
          <Text style={{ fontSize: 24, fontWeight: "800", color: "#0f172a", letterSpacing: -0.4 }}>
            Print & Export
          </Text>
          <Text style={{ fontSize: 13, fontWeight: "500", color: "#64748b", marginTop: 2 }}>
            Configure paper format, spacing, and export print-ready PDF
          </Text>
        </View>

        {/* Sheet Preview */}
        <PreviewSheet
          imageUri={resolvedImageUri}
          copies={copies}
          passportSize={selectedSize}
          paperSize={paperSize}
          showCutLines={showCutLines}
          gapMm={photoGapMm}
          borderWidth={imageBorder}
          backgroundColor={bgColor || "#FFFFFF"}
          placement={resolvedPlacement}
        />

        {/* Paper Format Picker */}
        <View style={{ marginHorizontal: 16, marginTop: 22 }}>
          <Text style={{ fontSize: 15, fontWeight: "700", color: "#0f172a", marginBottom: 10 }}>
            Paper Format
          </Text>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setPaperSize("A4")}
              style={{
                flex: 1,
                padding: 14,
                borderRadius: 14,
                borderWidth: paperSize === "A4" ? 1.5 : 1,
                backgroundColor: paperSize === "A4" ? "#eef2ff" : "#ffffff",
                borderColor: paperSize === "A4" ? "#4f46e5" : "#e2e8f0",
              }}
            >
              <Text
                style={{
                  fontWeight: "700",
                  fontSize: 14.5,
                  color: paperSize === "A4" ? "#312e81" : "#0f172a",
                }}
              >
                A4 Sheet
              </Text>
              <Text
                style={{
                  fontSize: 11.5,
                  marginTop: 3,
                  fontWeight: "600",
                  color: paperSize === "A4" ? "#4f46e5" : "#64748b",
                }}
              >
                210 × 297 mm
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setPaperSize("4x6")}
              style={{
                flex: 1,
                padding: 14,
                borderRadius: 14,
                borderWidth: paperSize === "4x6" ? 1.5 : 1,
                backgroundColor: paperSize === "4x6" ? "#eef2ff" : "#ffffff",
                borderColor: paperSize === "4x6" ? "#4f46e5" : "#e2e8f0",
              }}
            >
              <Text
                style={{
                  fontWeight: "700",
                  fontSize: 14.5,
                  color: paperSize === "4x6" ? "#312e81" : "#0f172a",
                }}
              >
                4 × 6 Inch
              </Text>
              <Text
                style={{
                  fontSize: 11.5,
                  marginTop: 3,
                  fontWeight: "600",
                  color: paperSize === "4x6" ? "#4f46e5" : "#64748b",
                }}
              >
                101.6 × 152.4 mm
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Copies Selector */}
        <CopiesSelector copies={copies} onChange={setCopies} />

        {/* Cut Marks Switch */}
        <View
          style={{
            marginHorizontal: 16,
            marginTop: 18,
            backgroundColor: "#ffffff",
            padding: 14,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: "#e2e8f0",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", flex: 1, marginRight: 12 }}>
            <View
              style={{
                width: 38,
                height: 38,
                borderRadius: 11,
                backgroundColor: "#f1f5f9",
                alignItems: "center",
                justifyContent: "center",
                marginRight: 12,
              }}
            >
              <Ionicons name="cut-outline" size={18} color="#0f172a" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: "700", color: "#0f172a", fontSize: 14 }}>
                Cut Guides
              </Text>
              <Text style={{ fontSize: 11.5, color: "#64748b" }}>
                Subtle dashed lines for clean trimming
              </Text>
            </View>
          </View>

          <Switch
            value={showCutLines}
            onValueChange={setShowCutLines}
            trackColor={{ false: "#cbd5e1", true: "#4f46e5" }}
            thumbColor="#ffffff"
          />
        </View>

        {/* Photo Distance / Spacing Slider */}
        <RangeSlider
          label="Photo Spacing"
          subtitle="Distance between photos on sheet"
          icon="resize-outline"
          value={photoGapMm}
          min={0}
          max={10}
          step={0.5}
          unit="mm"
          onChange={setPhotoGapMm}
        />

        {/* Image Border Slider */}
        <RangeSlider
          label="Border Thickness"
          subtitle="Clean hairline frame around each photo"
          icon="square-outline"
          value={imageBorder}
          min={0}
          max={6}
          step={1}
          unit="px"
          onChange={setImageBorder}
        />

        {/* Primary SaaS Export CTA */}
        <View style={{ marginHorizontal: 16, marginTop: 22 }}>
          <ActionButton
            title={loading ? "Generating PDF..." : "Export & Share High-Res PDF"}
            variant="primary"
            onPress={handleGeneratePdf}
            loading={loading}
            disabled={loading}
            icon={<Ionicons name="download-outline" size={19} color="#ffffff" />}
          />
        </View>
      </ScrollView>

      <Modal
        visible={loading}
        transparent
        animationType="fade"
        statusBarTranslucent
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(15,23,42,0.55)",
            justifyContent: "center",
            alignItems: "center",
            paddingHorizontal: 24,
          }}
        >
          <View
            style={{
              width: "88%",
              maxWidth: 340,
              backgroundColor: "#ffffff",
              borderRadius: 20,
              paddingVertical: 26,
              paddingHorizontal: 22,
              alignItems: "center",
              borderWidth: 1,
              borderColor: "#e2e8f0",
            }}
          >
            <ActivityIndicator size="large" color="#4f46e5" />

            <Text
              style={{
                marginTop: 16,
                fontSize: 18,
                fontWeight: "700",
                color: "#0f172a",
                textAlign: "center",
              }}
            >
              Generating 600 DPI PDF
            </Text>

            <Text
              style={{
                marginTop: 6,
                fontSize: 13,
                color: "#64748b",
                textAlign: "center",
                lineHeight: 20,
              }}
            >
              Preparing 600 DPI {paperSize} sheet with {copies} copies...
            </Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}
