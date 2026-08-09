import React from 'react';
import { View, Text, TouchableOpacity, Modal, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import { PRINT_LAYOUTS } from '@/constants/govtPresets';
import { generatePrintPdf } from '@/services/print.service';

interface PrintLayoutModalProps {
  visible: boolean;
  imageUri: string | null;
  serverImagePath: string | null;
  onClose: () => void;
}

export const PrintLayoutModal: React.FC<PrintLayoutModalProps> = ({
  visible,
  imageUri,
  serverImagePath,
  onClose,
}) => {
  const [loadingCount, setLoadingCount] = React.useState<number | null>(null);

  const handleGeneratePrint = async (copies: number) => {
    if (!imageUri) return;
    setLoadingCount(copies);

    try {
      if (serverImagePath) {
        const res = await generatePrintPdf([serverImagePath], copies, 2);
        if (res.success && res.downloadUrl) {
          onClose();
          let localPdfUri = res.downloadUrl;
          if (res.downloadUrl.startsWith('http://') || res.downloadUrl.startsWith('https://')) {
            const pdfFileUri = `${FileSystem.cacheDirectory}print_sheet_${Date.now()}.pdf`;
            const downloadRes = await FileSystem.downloadAsync(res.downloadUrl, pdfFileUri);
            localPdfUri = downloadRes.uri;
          }
          if (await Sharing.isAvailableAsync()) {
            await Sharing.shareAsync(localPdfUri, { mimeType: 'application/pdf' });
          } else {
            Alert.alert("Print PDF Ready", `Download URL: ${res.downloadUrl}`);
          }
          setLoadingCount(null);
          return;
        }
      }

      // Offline / Local HTML fallback for Expo Print
      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              @page { size: A4 portrait; margin: 10mm; }
              body { margin: 0; font-family: sans-serif; display: flex; flex-wrap: wrap; gap: 4mm; justify-content: flex-start; }
              .photo-card {
                width: 35mm;
                height: 45mm;
                border: 1px solid #ccc;
                box-sizing: border-box;
                overflow: hidden;
              }
              .photo-card img {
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
              <div class="photo-card">
                <img src="${imageUri}" />
              </div>
            `
              )
              .join('')}
          </body>
        </html>
      `;

      const { uri } = await Print.printToFileAsync({ html: htmlContent });
      onClose();

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri);
      } else {
        await Print.printAsync({ uri });
      }
    } catch (err: any) {
      console.error("Print generation error:", err);
      Alert.alert("Print Error", err.message || "Failed to generate print layout");
    } finally {
      setLoadingCount(null);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white dark:bg-slate-900 rounded-t-3xl p-6 border-t border-slate-200 dark:border-slate-800">
          {/* Header */}
          <View className="flex-row justify-between items-center mb-4">
            <View>
              <Text className="text-lg font-bold text-slate-900 dark:text-white">
                A4 Passport Print Layout
              </Text>
              <Text className="text-xs text-slate-500">
                Select number of copies for A4 sheet print
              </Text>
            </View>

            <TouchableOpacity onPress={onClose} className="p-2 rounded-full bg-slate-100 dark:bg-slate-800">
              <Ionicons name="close" size={20} color="#64748B" />
            </TouchableOpacity>
          </View>

          {/* Copies Grid */}
          <View className="gap-3 my-4">
            {PRINT_LAYOUTS.map((layout) => (
              <TouchableOpacity
                key={layout.name}
                activeOpacity={0.7}
                disabled={loadingCount !== null}
                onPress={() => handleGeneratePrint(layout.count)}
                className="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex-row items-center justify-between"
              >
                <View className="flex-row items-center gap-3">
                  <View className="p-2 bg-blue-100 dark:bg-blue-950 rounded-lg">
                    <Ionicons name="print-outline" size={22} color="#2563EB" />
                  </View>
                  <View>
                    <Text className="font-bold text-slate-900 dark:text-white text-base">
                      {layout.name}
                    </Text>
                    <Text className="text-xs text-slate-500">
                      Arranged neatly on A4 page (3.5x4.5cm)
                    </Text>
                  </View>
                </View>

                {loadingCount === layout.count ? (
                  <ActivityIndicator color="#2563EB" />
                ) : (
                  <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
};
