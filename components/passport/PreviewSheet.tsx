import React, { memo, useMemo } from "react";
import { Text, View } from "react-native";
import { Image } from "expo-image";
import { PaperSize, PassportSize } from "@/utils/types";

interface Props {
  imageUri?: string;
  copies: number;
  passportSize?: PassportSize;
  paperSize?: PaperSize;
  showCutLines?: boolean;
}

const PreviewSheet = memo(function PreviewSheet({
  imageUri,
  copies,
  passportSize = { id: "india", name: "India Passport", country: "India", flag: "🇮🇳", width: 35, height: 45, unit: "mm" },
  paperSize = "A4",
  showCutLines = true,
}: Props) {
  const isA4 = paperSize === "A4";

  const gridArray = useMemo(() => Array.from({ length: copies }), [copies]);

  return (
    <View className="mx-5 mt-4 items-center">
      <View className="flex-row items-center justify-between w-full mb-3 px-1">
        <Text className="text-lg font-bold text-slate-900">
          Print Sheet Layout ({paperSize})
        </Text>
        <Text className="text-xs font-semibold text-slate-500">
          {copies} Photos Grid
        </Text>
      </View>

      {/* Sheet Simulation Container */}
      <View
        className="bg-white rounded-3xl p-4 shadow border border-slate-300 items-center justify-center relative overflow-hidden"
        style={{
          width: 300,
          height: isA4 ? 420 : 250,
        }}
      >
        {/* Paper Format Tag */}
        <View className="absolute top-2 left-3 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
          <Text className="text-xs font-bold text-slate-600">
            {paperSize} ({isA4 ? "210 x 297 mm" : "4 x 6 in"})
          </Text>
        </View>

        {/* Passport Grid */}
        <View className="flex-row flex-wrap justify-center items-center gap-1.5 mt-5">
          {gridArray.map((_, index) => (
            <View
              key={index}
              className={`rounded overflow-hidden ${
                showCutLines ? "border border-dashed border-slate-300" : ""
              }`}
              style={{
                width: isA4 ? 48 : 42,
                height: isA4 ? 60 : 54,
              }}
            >
              {imageUri ? (
                <Image
                  source={{ uri: imageUri }}
                  style={{ width: "100%", height: "100%" }}
                  contentFit="cover"
                />
              ) : (
                <View className="flex-1 bg-slate-100 items-center justify-center">
                  <Text className="text-xs text-slate-400">Photo</Text>
                </View>
              )}
            </View>
          ))}
        </View>
      </View>
    </View>
  );
});

export default PreviewSheet;