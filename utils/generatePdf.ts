import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
// import { readAsStringAsync, EncodingType, cacheDirectory, downloadAsync } from "expo-file-system";
import * as FileSystem from "expo-file-system/legacy"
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
 * Uses Expo FileSystem to prevent Android Print Spooler broken image icons.
 */
export async function ensureBase64Uri(uri: string): Promise<string> {
  if (!uri) return "";
  if (uri.startsWith("data:")) return uri;

  try {
    // 1. Local file:// or content:// or absolute path
    if (uri.startsWith("file://") || uri.startsWith("content://") || uri.startsWith("/")) {
      // const base64 = await readAsStringAsync(uri, {
      //   encoding: EncodingType.Base64,
      // });

      

const base64 = await FileSystem.readAsStringAsync(uri, {
  encoding: "base64",
});
console.log("new=========================================og",base64.length);

      const cleanUri = uri.toLowerCase();
      let mimeType = "image/jpeg";
      if (cleanUri.endsWith(".png")) mimeType = "image/png";
      else if (cleanUri.endsWith(".webp")) mimeType = "image/webp";

      return `data:${mimeType};base64,${base64}`;
    }

    // 2. Remote http:// or https:// URL
    const tempFilename = `${FileSystem.cacheDirectory || ""}temp_print_img_${Date.now()}.jpg`;
    const downloaded = await FileSystem.downloadAsync(uri, tempFilename);
    const base64 = await FileSystem.readAsStringAsync(downloaded.uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    return `data:image/jpeg;base64,${base64}`;
  } catch (error) {
    console.error("ensureBase64Uri FileSystem error:", error);
    return uri;
  }
}



export async function generatePdf({

  
  imageUri,
  copies = 16,
  passportSize = { id: "india", name: "India Passport", country: "India", flag: "🇮🇳", width: 35, height: 45, unit: "mm" },
  paperSize = "A4",
  showCutLines = true,
}: GeneratePdfProps) {
  try {
    // 1. Read photo directly from FileSystem as Base64 Data URI
    const base64Photo = await ensureBase64Uri(imageUri);
    console.log("Base64 starts:", base64Photo.substring(0, 100));
console.log("Length:", base64Photo.length);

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
              size: ${paperWidthMm}mm ${paperHeightMm}mm;
              margin: 0;
            }
            * {
              box-sizing: border-box;
              margin: 0;
              padding: 0;
            }
            body {
              width: ${paperWidthMm}mm;
              height: ${paperHeightMm}mm;
              padding: 8mm;
              background-color: #ffffff;
              font-size: 0;
              -webkit-print-color-adjust: exact;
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

    const { uri } = await Print.printToFileAsync({
      html,
      width: paperWidthMm * 2.83465, // 1mm = 2.83465 pt
      height: paperHeightMm * 2.83465,
    });

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, {
        UTI: ".pdf",
        mimeType: "application/pdf",
        dialogTitle: "Print or Save Passport Photos PDF",
      });
    }

    return uri;
  } catch (error) {
    console.error("PDF Generation Error:", error);
    console.error("ensureBase64Uri FileSystem error:", JSON.stringify(error));
  throw error;
    // throw error;
  }
}