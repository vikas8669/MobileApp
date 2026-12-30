import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";

export async function downloadPdf(url: string) {
  if (Platform.OS === "web") {
    if (typeof window !== "undefined") {
      window.open(url, "_blank", "noopener,noreferrer");
    }
    return url;
  }

  const baseDir = FileSystem.documentDirectory || FileSystem.cacheDirectory || "";
  const fileUri = `${baseDir}printpix_600dpi_${Date.now()}.pdf`;

  const result = await FileSystem.downloadAsync(url, fileUri);

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(result.uri, {
      UTI: ".pdf",
      mimeType: "application/pdf",
      dialogTitle: "Print or Save 600 DPI Passport PDF",
    });
  }

  return result.uri;
}
