import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system/legacy";
import { PaperSize, PassportSize } from "./types";

interface GeneratePdfProps {
  imageUri: string;
  copies: number;
  passportSize?: PassportSize;
  paperSize?: PaperSize;
  showCutLines?: boolean;
}

/**
 * Convert any local file/content/remote URI to a self-contained Base64 Data URI
 * Uses React Native's native fetch & FileReader to prevent Android permission errors.
 */
export async function ensureBase64Uri(uri: string): Promise<string> {
  if (!uri) return "";
  if (uri.startsWith("data:")) return uri;

  // 1. React Native native fetch + blob + FileReader (universally supported on Android content:// and file://)
  try {
    const res = await fetch(uri);
    const blob = await res.blob();
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string" && reader.result.startsWith("data:")) {
          resolve(reader.result);
        } else {
          reject(new Error("FileReader result is not a data URL"));
        }
      };
      reader.onerror = () => reject(reader.error || new Error("FileReader error"));
      reader.readAsDataURL(blob);
    });

    if (dataUrl && dataUrl.startsWith("data:")) {
      console.log("[ensureBase64Uri] Converted to data URI successfully, length:", dataUrl.length);
      return dataUrl;
    }
  } catch (readerError) {
    console.warn("[ensureBase64Uri] Native fetch/FileReader conversion note:", readerError);
  }

  // 2. FileSystem fallback for legacy storage paths
  try {
    if (uri.startsWith("file://") || uri.startsWith("content://") || uri.startsWith("/")) {
      const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: "base64",
      });
      const cleanUri = uri.toLowerCase();
      let mimeType = "image/jpeg";
      if (cleanUri.endsWith(".png")) mimeType = "image/png";
      else if (cleanUri.endsWith(".webp")) mimeType = "image/webp";

      return `data:${mimeType};base64,${base64}`;
    }

    // Remote http/https URL
    const tempFilename = `${FileSystem.cacheDirectory || ""}temp_print_img_${Date.now()}.jpg`;
    const downloaded = await FileSystem.downloadAsync(uri, tempFilename);
    const base64 = await FileSystem.readAsStringAsync(downloaded.uri, {
      encoding: "base64",
    });
    return `data:image/jpeg;base64,${base64}`;
  } catch (fsErr) {
    console.warn("[ensureBase64Uri] FileSystem fallback error:", fsErr);
  }

  return uri;
}

export async function generatePdf({
  imageUri,
  copies = 16,
  passportSize = { id: "india", name: "India Passport", country: "India", flag: "🇮🇳", width: 35, height: 45, unit: "mm" },
  paperSize = "A4",
  showCutLines = true,
}: GeneratePdfProps) {
  try {
    // 1. Read photo as Base64 Data URI
    const base64Photo = await ensureBase64Uri(imageUri);

    // 2. High-speed local PDF generation with explicit pixel & millimeter layout
    const photoWidthMm = passportSize.unit === "inch" ? passportSize.width * 25.4 : passportSize.width;
    const photoHeightMm = passportSize.unit === "inch" ? passportSize.height * 25.4 : passportSize.height;

    const paperWidthMm = paperSize === "4x6" ? 102 : 210;
    const paperHeightMm = paperSize === "4x6" ? 152 : 297;

    const pxW = Math.round(photoWidthMm * 3.78);
    const pxH = Math.round(photoHeightMm * 3.78);

    const imagesHtml = Array.from({ length: copies })
      .map(
        () => `
        <div class="photo-card">
          <img class="photo-img" src="${base64Photo}" width="${pxW}" height="${pxH}" />
        </div>
      `
      )
      .join("");

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <style>
            @page {
              size: ${paperSize === "4x6" ? "4in 6in" : "A4"};
              margin: 8mm;
            }
            * {
              box-sizing: border-box;
              margin: 0;
              padding: 0;
            }
            body {
              background-color: #ffffff;
              width: 100%;
              height: 100%;
            }
            .grid {
              display: block;
              width: 100%;
              height: 100%;
            }
            .photo-card {
              display: inline-block;
              vertical-align: top;
              width: ${photoWidthMm}mm;
              height: ${photoHeightMm}mm;
              margin-right: 2mm;
              margin-bottom: 2mm;
              overflow: hidden;
              background-color: #ffffff;
              ${showCutLines ? "border: 0.5pt dashed #94a3b8;" : ""}
            }
            .photo-img {
              width: ${photoWidthMm}mm !important;
              height: ${photoHeightMm}mm !important;
              max-width: 100%;
              max-height: 100%;
              object-fit: cover;
              display: block;
            }
          </style>
        </head>
        <body>
          <div class="grid">
            ${imagesHtml}
          </div>
        </body>
      </html>
    `;

    // 3. Generate high-resolution PDF file
    const { uri } = await Print.printToFileAsync({
      html,
      width: paperWidthMm * 2.83465, // 1mm = 2.83465 pt
      height: paperHeightMm * 2.83465,
    });

    // 4. Try Sharing; if Android scoped storage blocks reading file URI, open Print dialog directly!
    let shared = false;
    try {
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          UTI: ".pdf",
          mimeType: "application/pdf",
          dialogTitle: "Print or Save Passport Photos PDF",
        });
        shared = true;
      }
    } catch (sharingError) {
      console.warn("Sharing.shareAsync blocked by Android storage sandbox. Opening system Print dialog:", sharingError);
    }

    if (!shared) {
      // Direct native print dialog (allows instant Save as PDF or physical print)
      await Print.printAsync({ html });
    }

    return uri;
  } catch (error) {
    console.error("PDF Generation Error:", error);
    throw error;
  }
}
