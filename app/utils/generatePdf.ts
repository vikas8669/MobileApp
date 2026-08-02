import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { PaperSize, PassportSize } from "./types";
import { generateBackendPrintPdf } from "./api";

interface GeneratePdfProps {
  imageUri: string;
  copies: number;
  passportSize?: PassportSize;
  paperSize?: PaperSize;
  showCutLines?: boolean;
}

export async function generatePdf({
  imageUri,
  copies = 16,
  passportSize = { id: "india", name: "India Passport", country: "India", flag: "🇮🇳", width: 35, height: 45, unit: "mm" },
  paperSize = "A4",
  showCutLines = true,
}: GeneratePdfProps) {
  try {
    // Attempt backend generation if possible
    try {
      const backendResult = await generateBackendPrintPdf([imageUri], copies, 2);
      if (backendResult.success && backendResult.downloadUrl) {
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(backendResult.downloadUrl);
        }
        return backendResult.downloadUrl;
      }
    } catch (e) {
      console.log("Backend PDF fallback to local expo-print:", e);
    }

    // Determine dimensions in mm
    const photoWidthMm = passportSize.unit === "inch" ? passportSize.width * 25.4 : passportSize.width;
    const photoHeightMm = passportSize.unit === "inch" ? passportSize.height * 25.4 : passportSize.height;

    const paperWidthMm = paperSize === "4x6" ? 102 : 210;
    const paperHeightMm = paperSize === "4x6" ? 152 : 297;

    const imagesHtml = Array.from({ length: copies })
      .map(
        () => `
        <div class="photo-card ${showCutLines ? "with-border" : ""}">
          <img src="${imageUri}" />
        </div>
      `
      )
      .join("");

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no" />
          <style>
            @page {
              size: ${paperWidthMm}mm ${paperHeightMm}mm;
              margin: 0;
            }
            body {
              margin: 0;
              padding: 8mm;
              box-sizing: border-box;
              width: ${paperWidthMm}mm;
              height: ${paperHeightMm}mm;
              display: flex;
              flex-wrap: wrap;
              align-content: flex-start;
              justify-content: flex-start;
              gap: 2mm;
              background-color: #ffffff;
              -webkit-print-color-adjust: exact;
            }
            .photo-card {
              width: ${photoWidthMm}mm;
              height: ${photoHeightMm}mm;
              box-sizing: border-box;
              overflow: hidden;
              background-color: #ffffff;
            }
            .photo-card.with-border {
              border: 0.5pt dashed #cbd5e1;
            }
            .photo-card img {
              width: 100%;
              height: 100%;
              object-fit: cover;
              display: block;
            }
          </style>
        </head>
        <body>
          ${imagesHtml}
        </body>
      </html>
    `;

    const { uri } = await Print.printToFileAsync({
      html,
      width: paperWidthMm * 2.83465, // convert mm to pt (1mm = 2.83465 pt)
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
    throw error;
  }
}