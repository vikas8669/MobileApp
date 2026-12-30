import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system/legacy";
import { Platform } from "react-native";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { PaperSize, PassportPlacement, PassportSize } from "./types";
import {
  computePrintSheetLayout,
  DEFAULT_PASSPORT_SIZE,
  FULL_PASSPORT_PLACEMENT,
} from "./passportLayout";
import {
  downloadToLocalIfRemote,
  isPngImageUri,
  normalizeLocalImageUri,
} from "./passportSession";

interface GeneratePdfProps {
  imageUri: string;
  copies: number;
  passportSize?: PassportSize;
  paperSize?: PaperSize;
  showCutLines?: boolean;
  gapMm?: number;
  borderWidth?: number;
  backgroundColor?: string;
  placement?: PassportPlacement;
}

function safeRelease(resource: { release?: () => void } | null | undefined) {
  try {
    if (resource && typeof resource.release === "function") {
      resource.release();
    }
  } catch {
    // Ignore native release errors
  }
}

/**
 * Downscale image to print-optimal resolution (~375 DPI at 35mm width) and encode
 * as compact Base64 (preserving PNG alpha for AI cutouts) so ExpoPrint never hits Android OOM.
 */
async function prepareCompactPdfImage(rawUri: string): Promise<string> {
  const uri = normalizeLocalImageUri(rawUri);
  if (!uri) {
    throw new Error("No photo selected for PDF generation.");
  }

  const isPng = isPngImageUri(uri);
  let sourceUri = uri;

  let context: ReturnType<typeof ImageManipulator.manipulate> | null = null;
  let initialRef: Awaited<ReturnType<ReturnType<typeof ImageManipulator.manipulate>["renderAsync"]>> | null =
    null;
  let resizeCtx: ReturnType<typeof ImageManipulator.manipulate> | null = null;
  let finalRef: Awaited<ReturnType<ReturnType<typeof ImageManipulator.manipulate>["renderAsync"]>> | null =
    null;

  try {
    sourceUri = await downloadToLocalIfRemote(uri, "temp_pdf_src");

    context = ImageManipulator.manipulate(sourceUri);
    initialRef = await context.renderAsync();

    let exportRef = initialRef;
    const maxDim = Math.max(initialRef.width, initialRef.height);
    if (maxDim <= 1800) {
      const directDataUrl = await ensureBase64Uri(sourceUri);
      if (directDataUrl.startsWith("data:")) {
        return directDataUrl;
      }
    } else {
      resizeCtx = ImageManipulator.manipulate(initialRef);
      if (initialRef.width >= initialRef.height) {
        resizeCtx.resize({ width: 1800 });
      } else {
        resizeCtx.resize({ height: 1800 });
      }
      finalRef = await resizeCtx.renderAsync();
      exportRef = finalRef;
    }

    const saved = await exportRef.saveAsync({
      format: isPng ? SaveFormat.PNG : SaveFormat.JPEG,
      compress: 1,
      base64: true,
    });

    if (saved.base64) {
      const mime = isPng ? "image/png" : "image/jpeg";
      return `data:${mime};base64,${saved.base64}`;
    }
    if (saved.uri) {
      const fallbackDataUrl = await ensureBase64Uri(saved.uri);
      if (fallbackDataUrl.startsWith("data:")) {
        return fallbackDataUrl;
      }
    }
  } catch (manipErr) {
    console.warn("[prepareCompactPdfImage] Fallback to raw URI conversion:", manipErr);
  } finally {
    safeRelease(finalRef);
    safeRelease(resizeCtx);
    safeRelease(initialRef);
    safeRelease(context);
  }

  const dataUrl = await ensureBase64Uri(sourceUri);
  if (!dataUrl.startsWith("data:")) {
    throw new Error("Could not read the selected photo for PDF. Please re-select your image.");
  }
  return dataUrl;
}

/**
 * Convert any local file/content/remote URI to a self-contained Base64 Data URI
 */
export async function ensureBase64Uri(rawUri: string): Promise<string> {
  const uri = normalizeLocalImageUri(rawUri);
  if (!uri) return "";
  if (uri.startsWith("data:")) return uri;

  // 1. FileSystem direct base64 read for local file:// and content:// paths
  try {
    if (uri.startsWith("file://") || uri.startsWith("content://") || uri.startsWith("/")) {
      const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: "base64",
      });
      if (base64) {
        const cleanUri = uri.toLowerCase();
        let mimeType = "image/jpeg";
        if (cleanUri.endsWith(".png")) mimeType = "image/png";
        else if (cleanUri.endsWith(".webp")) mimeType = "image/webp";
        return `data:${mimeType};base64,${base64}`;
      }
    }
  } catch (fsReadErr) {
    console.warn("[ensureBase64Uri] FileSystem read note:", fsReadErr);
  }

  // 2. React Native fetch + blob + FileReader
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
      return dataUrl;
    }
  } catch (readerError) {
    console.warn("[ensureBase64Uri] Native fetch/FileReader conversion note:", readerError);
  }

  // 3. Remote http/https URL download fallback
  try {
    if (uri.startsWith("http://") || uri.startsWith("https://")) {
      const isPng = isPngImageUri(uri);
      const tempFilename = `${FileSystem.cacheDirectory || ""}temp_print_img_${Date.now()}.${isPng ? "png" : "jpg"}`;
      const downloaded = await FileSystem.downloadAsync(uri, tempFilename);
      const base64 = await FileSystem.readAsStringAsync(downloaded.uri, {
        encoding: "base64",
      });
      if (base64) {
        return `data:${isPng ? "image/png" : "image/jpeg"};base64,${base64}`;
      }
    }
  } catch (fsErr) {
    console.warn("[ensureBase64Uri] Remote download fallback error:", fsErr);
  }

  return uri;
}

function printHtmlOnWeb(html: string): boolean {
  if (typeof document === "undefined") return false;
  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return false;
  }

  doc.open();
  doc.write(html);
  doc.close();

  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      setTimeout(() => {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      }, 1000);
    }
  }, 250);

  return true;
}

export async function generatePdf({
  imageUri,
  copies = 16,
  passportSize = DEFAULT_PASSPORT_SIZE,
  paperSize = "A4",
  showCutLines = true,
  gapMm = 2,
  borderWidth = 1,
  backgroundColor = "#FFFFFF",
  placement = FULL_PASSPORT_PLACEMENT,
}: GeneratePdfProps) {
  try {
    // 1. Downscale & encode photo compactly to prevent OutOfMemoryError on Android WebView
    const base64Photo = await prepareCompactPdfImage(imageUri);

    // 2. Exact shared physical millimeter layout (matches PreviewSheet 1:1)
    const layout = computePrintSheetLayout({
      passportSize,
      paperSize,
      copies,
      gapMm,
    });

    const pagesHtml = layout.pages
      .map((pageCount) => {
        const cardsHtml = Array.from({ length: pageCount })
          .map(
            () => `
            <div class="photo-card">
              <img class="photo-img" src="${base64Photo}" />
              ${borderWidth > 0 ? '<div class="photo-border"></div>' : ""}
              ${showCutLines ? '<div class="cut-guide"></div>' : ""}
            </div>
          `
          )
          .join("");
        return `
          <div class="page">
            <div class="grid">
              ${cardsHtml}
            </div>
          </div>
        `;
      })
      .join("");

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <style>
            @page {
              size: ${layout.cssPageSize};
              margin: ${layout.marginMm}mm;
            }
            * {
              box-sizing: border-box;
              margin: 0;
              padding: 0;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            html, body {
              background-color: #ffffff;
              width: 100%;
            }
            .page {
              width: ${layout.gridWidthMm.toFixed(2)}mm;
            }
            .page:not(:last-child) {
              page-break-after: always;
              break-after: page;
            }
            .grid {
              display: grid;
              grid-template-columns: repeat(${layout.cols}, ${layout.photoWidthMm}mm);
              grid-auto-rows: ${layout.photoHeightMm}mm;
              gap: ${layout.gapMm}mm;
              width: ${layout.gridWidthMm.toFixed(2)}mm;
              justify-content: start;
              align-content: start;
            }
            .photo-card {
              position: relative;
              width: ${layout.photoWidthMm}mm;
              height: ${layout.photoHeightMm}mm;
              overflow: hidden;
              background-color: ${backgroundColor};
              break-inside: avoid;
              page-break-inside: avoid;
            }
            .photo-img {
              position: absolute;
              left: ${placement.leftPct.toFixed(3)}%;
              top: ${placement.topPct.toFixed(3)}%;
              width: ${placement.widthPct.toFixed(3)}%;
              height: ${placement.heightPct.toFixed(3)}%;
              object-fit: cover;
              display: block;
            }
            .photo-border {
              position: absolute;
              top: 0;
              right: 0;
              bottom: 0;
              left: 0;
              pointer-events: none;
              border: ${(borderWidth * 0.25).toFixed(2)}mm solid #0f172a;
            }
            .cut-guide {
              position: absolute;
              top: 0;
              right: 0;
              bottom: 0;
              left: 0;
              pointer-events: none;
              border: 0.5pt dashed #94a3b8;
            }
          </style>
        </head>
        <body>
          ${pagesHtml}
        </body>
      </html>
    `;

    // Web support: print via hidden iframe since expo-print printToFileAsync returns undefined on web
    if (Platform.OS === "web") {
      if (!printHtmlOnWeb(html)) {
        await Print.printAsync({ html });
      }
      return "web-print";
    }

    // 3. Generate PDF file with exact 72 PPI PDF point dimensions
    const { uri } = await Print.printToFileAsync({
      html,
      width: layout.pagePtsWidth,
      height: layout.pagePtsHeight,
    });

    // 4. Share or open print dialog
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
      console.warn(
        "Sharing.shareAsync blocked by Android storage sandbox. Opening system Print dialog:",
        sharingError
      );
    }

    if (!shared) {
      await Print.printAsync({
        html,
        width: layout.pagePtsWidth,
        height: layout.pagePtsHeight,
      });
    }

    return uri;
  } catch (error) {
    console.error("PDF Generation Error:", error);
    throw error;
  }
}
