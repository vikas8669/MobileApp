import React, { memo, useMemo } from "react";
import { Text, View } from "react-native";
import { Image } from "expo-image";
import { PaperSize, PassportPlacement, PassportSize } from "@/utils/types";
import {
  computePrintSheetLayout,
  DEFAULT_PASSPORT_SIZE,
  FULL_PASSPORT_PLACEMENT,
} from "@/utils/passportLayout";

interface Props {
  imageUri?: string;
  copies: number;
  passportSize?: PassportSize;
  paperSize?: PaperSize;
  showCutLines?: boolean;
  gapMm?: number;
  borderWidth?: number;
  backgroundColor?: string;
  placement?: PassportPlacement;
}

interface TileProps {
  imageUri?: string;
  width: number;
  height: number;
  showCutLines: boolean;
  borderWidth: number;
  backgroundColor: string;
  placement: PassportPlacement;
}

const PassportTile = memo(function PassportTile({
  imageUri,
  width,
  height,
  showCutLines,
  borderWidth,
  backgroundColor,
  placement,
}: TileProps) {
  const imgLeft = Math.round((placement.leftPct / 100) * width);
  const imgTop = Math.round((placement.topPct / 100) * height);
  const imgWidth = Math.max(1, Math.round((placement.widthPct / 100) * width));
  const imgHeight = Math.max(1, Math.round((placement.heightPct / 100) * height));

  return (
    <View
      style={{
        width,
        height,
        position: "relative",
        overflow: "hidden",
        backgroundColor,
      }}
    >
      {imageUri ? (
        <Image
          source={{ uri: imageUri }}
          style={{
            position: "absolute",
            left: imgLeft,
            top: imgTop,
            width: imgWidth,
            height: imgHeight,
          }}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={0}
          priority="high"
          recyclingKey={imageUri}
        />
      ) : (
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#f1f5f9",
          }}
        >
          <Text style={{ fontSize: 10, color: "#94a3b8", fontWeight: "600" }}>
            Photo
          </Text>
        </View>
      )}

      {/* Inner hairline border overlay — never shrinks or distorts photo aspect ratio */}
      {borderWidth > 0 ? (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            borderWidth: Math.max(0.75, borderWidth * 0.55),
            borderColor: "#0f172a",
          }}
        />
      ) : null}

      {/* Cut line overlay — toggling opacity never causes layout shift */}
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          borderWidth: 1,
          borderStyle: "dashed",
          borderColor: "#94a3b8",
          opacity: showCutLines ? 1 : 0,
        }}
      />
    </View>
  );
});

const PreviewSheet = memo(function PreviewSheet({
  imageUri,
  copies,
  passportSize = DEFAULT_PASSPORT_SIZE,
  paperSize = "A4",
  showCutLines = true,
  gapMm = 2,
  borderWidth = 1,
  backgroundColor = "#FFFFFF",
  placement = FULL_PASSPORT_PLACEMENT,
}: Props) {
  const layout = useMemo(
    () =>
      computePrintSheetLayout({
        passportSize,
        paperSize,
        copies,
        gapMm,
      }),
    [passportSize, paperSize, copies, gapMm]
  );

  const isA4 = paperSize === "A4";
  const sheetWidth = isA4 ? 300 : 232;
  const sheetBorder = 1;
  const innerSheetW = sheetWidth - sheetBorder * 2;
  const mmToPx = innerSheetW / layout.paperWidthMm;
  const sheetHeight = Math.ceil(layout.paperHeightMm * mmToPx) + sheetBorder * 2;
  const padPx = Math.floor(layout.marginMm * mmToPx);

  const tileWidth = Math.max(12, Math.floor(layout.photoWidthMm * mmToPx));
  const tileHeight = Math.max(12, Math.floor(layout.photoHeightMm * mmToPx));
  const tileGap = Math.max(0, Math.floor(layout.gapMm * mmToPx));

  return (
    <View style={{ marginHorizontal: 16, marginTop: 14, alignItems: "center" }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          marginBottom: 10,
          paddingHorizontal: 2,
        }}
      >
        <View>
          <Text style={{ fontSize: 15, fontWeight: "700", color: "#0f172a" }}>
            Sheet Preview ({paperSize})
          </Text>
          <Text style={{ fontSize: 11, fontWeight: "600", color: "#64748b", marginTop: 1 }}>
            {layout.photoWidthMm.toFixed(1).replace(/\.0$/, "")} ×{" "}
            {layout.photoHeightMm.toFixed(1).replace(/\.0$/, "")} mm each · {layout.cols}×
            {layout.rows} grid ({layout.perPage}/page)
          </Text>
        </View>
        <View
          style={{
            backgroundColor: "#eef2ff",
            paddingHorizontal: 9,
            paddingVertical: 3,
            borderRadius: 999,
            borderWidth: 1,
            borderColor: "#c7d2fe",
          }}
        >
          <Text style={{ fontSize: 11.5, fontWeight: "700", color: "#4338ca" }}>
            {copies} Photos{layout.pageCount > 1 ? ` · ${layout.pageCount} Pages` : ""}
          </Text>
        </View>
      </View>

      {/* Artboard Mat */}
      <View
        style={{
          width: "100%",
          backgroundColor: "#f1f5f9",
          borderRadius: 18,
          paddingVertical: 14,
          alignItems: "center",
          gap: 14,
          borderWidth: 1,
          borderColor: "#e2e8f0",
        }}
      >
        {layout.pages.map((pageCountOnSheet, pageIdx) => {
          const rowCount = Math.ceil(pageCountOnSheet / layout.cols);
          return (
            <View key={pageIdx} style={{ alignItems: "center" }}>
              {/* Sheet Header Tag outside paper bounds so paper margins remain physically accurate */}
              <View
                style={{
                  width: sheetWidth,
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 6,
                  paddingHorizontal: 2,
                }}
              >
                <Text style={{ fontSize: 10.5, fontWeight: "700", color: "#475569" }}>
                  {paperSize} · {isA4 ? "210 × 297 mm" : "101.6 × 152.4 mm"}
                </Text>
                {layout.pageCount > 1 ? (
                  <Text style={{ fontSize: 10.5, fontWeight: "700", color: "#4f46e5" }}>
                    Page {pageIdx + 1} of {layout.pageCount} ({pageCountOnSheet})
                  </Text>
                ) : null}
              </View>

              {/* Sheet Simulation Container — Exact Physical Proportions & Margins */}
              <View
                style={{
                  width: sheetWidth,
                  height: sheetHeight,
                  backgroundColor: "#ffffff",
                  borderRadius: 8,
                  padding: padPx,
                  borderWidth: sheetBorder,
                  borderColor: "#cbd5e1",
                  alignItems: "flex-start",
                  justifyContent: "flex-start",
                  shadowColor: "#0f172a",
                  shadowOffset: { width: 0, height: 3 },
                  shadowOpacity: 0.08,
                  shadowRadius: 10,
                  elevation: 3,
                }}
              >
                <View style={{ gap: tileGap }}>
                  {Array.from({ length: rowCount }).map((_, rowIdx) => {
                    const start = rowIdx * layout.cols;
                    const countInRow = Math.min(layout.cols, pageCountOnSheet - start);
                    return (
                      <View
                        key={rowIdx}
                        style={{
                          flexDirection: "row",
                          gap: tileGap,
                        }}
                      >
                        {Array.from({ length: countInRow }).map((__, colIdx) => (
                          <PassportTile
                            key={start + colIdx}
                            imageUri={imageUri}
                            width={tileWidth}
                            height={tileHeight}
                            showCutLines={showCutLines}
                            borderWidth={borderWidth}
                            backgroundColor={backgroundColor}
                            placement={placement}
                          />
                        ))}
                      </View>
                    );
                  })}
                </View>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
});

export default PreviewSheet;
