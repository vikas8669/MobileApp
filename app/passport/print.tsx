import React, { useState } from "react";
import { Alert, Pressable, ScrollView, Switch, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Print from "expo-print";

import CopiesSelector from "@/app/components/passport/CopiesSelector";
import PreviewSheet from "@/app/components/passport/PreviewSheet";
import ActionButton from "@/app/components/passport/ActionButton";

import { passportSizes } from "@/app/utils/passportSizes";
import { PaperSize } from "@/app/utils/types";
import { generatePdf } from "@/app/utils/generatePdf";

export default function PrintScreen() {
  const { image, sizeId, copies: initialCopies } = useLocalSearchParams<{
    image: string;
    sizeId?: string;
    copies?: string;
  }>();

  const [copies, setCopies] = useState<number>(
    initialCopies ? parseInt(initialCopies, 10) || 16 : 16
  );
  const [paperSize, setPaperSize] = useState<PaperSize>("A4");
  const [showCutLines, setShowCutLines] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);

  const selectedSize =
    passportSizes.find((s) => s.id === sizeId) || passportSizes[0];

  const handleGeneratePdf = async () => {
    if (!image) {
      Alert.alert("Missing Image", "Please select a photo first.");
      return;
    }

    try {
      setLoading(true);
      await generatePdf({
        imageUri: image,
        copies,
        passportSize: selectedSize,
        paperSize,
        showCutLines,
      });
    } catch (error: any) {
      console.error("PDF generation failed:", error);
      Alert.alert("Error", "Could not generate PDF sheet.");
    } finally {
      setLoading(false);
    }
  };

  const handleDirectPrint = async () => {
    if (!image) return;

    try {
      setLoading(true);
      const photoWidthMm =
        selectedSize.unit === "inch"
          ? selectedSize.width * 25.4
          : selectedSize.width;
      const photoHeightMm =
        selectedSize.unit === "inch"
          ? selectedSize.height * 25.4
          : selectedSize.height;

      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body {
              display: flex;
              flex-wrap: wrap;
              padding: 10mm;
              gap: 2mm;
            }
            .photo {
              width: ${photoWidthMm}mm;
              height: ${photoHeightMm}mm;
              box-sizing: border-box;
              ${showCutLines ? "border: 0.5pt dashed #94a3b8;" : ""}
            }
            img {
              width: 100%;
              height: 100%;
              object-fit: cover;
            }
          </style>
        </head>
        <body>
          ${Array.from({ length: copies })
          .map(
            () => `
              <div class="photo">
                <img src="${image}" />
              </div>
            `
          )
          .join("")}
        </body>
        </html>
      `;

      await Print.printAsync({ html });
    } catch (error: any) {
      console.error("Direct print failed:", error);
      Alert.alert("Error", "Direct printing failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-slate-50 relative">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 50 }}
      >
        {/* Header */}
        <View className="px-5 pt-6">
          <Text className="text-3xl font-extrabold text-slate-900">Print Sheet</Text>
          <Text className="text-sm font-medium text-slate-500 mt-1">
            Select paper format & create high-resolution PDF
          </Text>
        </View>

        {/* Sheet Preview */}
        <PreviewSheet
          imageUri={image}
          copies={copies}
          passportSize={selectedSize}
          paperSize={paperSize}
          showCutLines={showCutLines}
        />

        {/* Paper Format Picker */}
        <View className="mx-5 mt-6">
          <Text className="text-lg font-extrabold text-slate-900 mb-3">Paper Format</Text>
          <View className="flex-row gap-3">
            <Pressable
              onPress={() => setPaperSize("A4")}
              style={({ pressed }) => ({
                flex: 1,
                padding: 16,
                borderRadius: 16,
                borderWidth: paperSize === "A4" ? 2 : 1,
                backgroundColor: paperSize === "A4" ? "#2563eb" : "#ffffff",
                borderColor: paperSize === "A4" ? "#1d4ed8" : "#cbd5e1",
                opacity: pressed ? 0.8 : 1,
                elevation: paperSize === "A4" ? 2 : 1,
              })}
            >
              <Text
                style={{
                  fontWeight: "800",
                  fontSize: 16,
                  color: paperSize === "A4" ? "#2563EB" : "#0f172a",
                }}
              >
                A4 Sheet
              </Text>
              <Text
                style={{
                  fontSize: 12,
                  marginTop: 4,
                  fontWeight: "600",
                  color: paperSize === "A4" ? "#2563EB" : "#64748b",
                }}
              >
                210 × 297 mm
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setPaperSize("4x6")}
              style={({ pressed }) => ({
                flex: 1,
                padding: 16,
                borderRadius: 16,
                borderWidth: paperSize === "4x6" ? 2 : 1,
                backgroundColor: paperSize === "4x6" ? "#2563eb" : "#ffffff",
                borderColor: paperSize === "4x6" ? "#1d4ed8" : "#cbd5e1",
                opacity: pressed ? 0.8 : 1,
                elevation: paperSize === "4x6" ? 2 : 1,
              })}
            >
              <Text
                style={{
                  fontWeight: "800",
                  fontSize: 16,
                  color: paperSize === "4x6" ? "#2563EB" : "#0f172a",
                }}
              >
                4 × 6 Inch
              </Text>
              <Text
                style={{
                  fontSize: 12,
                  marginTop: 4,
                  fontWeight: "600",
                  color: paperSize === "4x6" ? "#2563EB" : "#64748b",
                }}
              >
                102 × 152 mm (Photo Paper)
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Copies Selector */}
        <CopiesSelector copies={copies} onChange={setCopies} />

        {/* Cut Marks Switch */}
        <View className="mx-5 mt-6 bg-white p-4 rounded-2xl border border-slate-200 flex-row items-center justify-between shadow-sm">
          <View className="flex-row items-center">
            <View className="w-10 h-10 rounded-full bg-slate-100 items-center justify-center mr-3">
              <Ionicons name="cut-outline" size={20} color="#0f172a" />
            </View>
            <View>
              <Text className="font-bold text-slate-900 text-sm">Print Cut Lines</Text>
              <Text className="text-xs text-slate-500">Adds dashed borders for easy scissor cutting</Text>
            </View>
          </View>

          <Switch
            value={showCutLines}
            onValueChange={setShowCutLines}
            trackColor={{ false: "#cbd5e1", true: "#2563eb" }}
            thumbColor="white"
          />
        </View>

        {/* Inline Action Buttons inside Flow */}
        <View className="mx-5 mt-6 mb-0 gap-2  flex justify-center items-center py-5">
          <View  style={{backgroundColor:"#29b54c"}} className="p-5 w-full rounded-3xl flex-row justify-center items-center gap-3 text-white">
            <Ionicons name="cloud-download-outline" size={22} color="white" />
            <ActionButton
              title={loading ? "Generating PDF..." : "Save / Share High-Res PDF"}
              variant="primary"
              onPress={handleGeneratePdf}
              loading={loading}
            // icon={}
            />
          </View>

          <View className="flex-row mt-5 p-6 rounded-3xl w-full  justify-center items-center"  style={{backgroundColor:"#040F0F"}}>
            <Ionicons name="print-outline" size={20} color="white" />
            <Pressable
              onPress={handleDirectPrint}
              disabled={loading}
            // style={({ pressed }) => ({
            //   height: 52,
            //   borderRadius: 16,
            //   // backgroundColor: "#0f172a",
            //   flexDirection: "row",
            //   alignItems: "center",
            //   justifyContent: "center",
            //   borderWidth: 1,
            //   // borderColor: "#1e293b",
            //   opacity: pressed ? 0.8 : 1,
            // })}
            >
              <Text
                style={{
                  color: "white",
                  fontSize: 15,
                  fontWeight: "700",
                  marginLeft: 8,
                }}
              >
                Direct Printer Output
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {/* Sticky Bottom Action Bar with Safe Padding */}
      {/* <View
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: "#ffffff",
          borderTopWidth: 1,
          borderTopColor: "#e2e8f0",
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom: 24,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.15,
          shadowRadius: 8,
          elevation: 12,
        }}
      >
        <ActionButton
          title={loading ? "Generating PDF..." : "Save / Share High-Res PDF"}
          variant="primary"
          onPress={handleGeneratePdf}
          loading={loading}
          icon={<Ionicons name="cloud-download-outline" size={22} color="#ffffff" />}
        />

        <View className="bg-blue-400">
          <Pressable
            onPress={handleDirectPrint}
            disabled={loading}
            style={({ pressed }) => ({
              // height: 48,
              // borderRadius: 14,
              // backgroundColor: "#0f172a",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <Ionicons name="print-outline" size={18} color="#ffffff" />
            <Text
              style={{
                color: "#ffffff",
                fontSize: 14,
                fontWeight: "800",
                marginLeft: 8,
              }}
            >
              Direct Printer Output
            </Text>
          </Pressable>
        </View>
      </View> */}
    </View>
  );
}