import { Image as RNImage, Platform } from "react-native";
import * as FileSystem from "expo-file-system/legacy";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import {
  computePassportCropGeometry,
  FULL_PASSPORT_PLACEMENT,
  normalizeQuarterRotation,
} from "./passportLayout";
import { PassportPlacement, PassportSize, PhotoTransform } from "./types";

let currentPassportImageUri: string | undefined;
let currentPassportPlacement: PassportPlacement = { ...FULL_PASSPORT_PLACEMENT };
let currentPassportNaturalSize: { width: number; height: number } | null = null;

export function setPassportSessionImage(uri?: string) {
  currentPassportImageUri = uri;
}

export function getPassportSessionImage(): string | undefined {
  return currentPassportImageUri;
}

export function setPassportSessionPlacement(placement: PassportPlacement) {
  currentPassportPlacement = placement;
}

export function getPassportSessionPlacement(): PassportPlacement {
  return currentPassportPlacement;
}

export function setPassportSessionNaturalSize(
  size: { width: number; height: number } | null
) {
  currentPassportNaturalSize = size;
}

export function getPassportSessionNaturalSize(): {
  width: number;
  height: number;
} | null {
  return currentPassportNaturalSize;
}

export function normalizeLocalImageUri(uri?: string): string {
  if (!uri) return "";
  const trimmed = uri.trim();
  if (
    trimmed.startsWith("file://") ||
    trimmed.startsWith("content://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }
  if (trimmed.startsWith("/")) {
    return `file://${trimmed}`;
  }
  return trimmed;
}

export function isPngImageUri(uri?: string): boolean {
  if (!uri) return false;
  const lower = uri.toLowerCase();
  if (lower.startsWith("data:image/png")) return true;
  const pathPart = lower.split("?")[0].split("#")[0];
  return pathPart.endsWith(".png");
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

export async function downloadToLocalIfRemote(
  rawUri: string,
  prefix: string = "passport_src"
): Promise<string> {
  const uri = normalizeLocalImageUri(rawUri);
  if (!uri) return "";
  if (
    Platform.OS !== "web" &&
    (uri.startsWith("http://") || uri.startsWith("https://"))
  ) {
    const ext = isPngImageUri(uri) ? "png" : "jpg";
    const tempFilename = `${FileSystem.cacheDirectory || ""}${prefix}_${Date.now()}.${ext}`;
    const downloaded = await FileSystem.downloadAsync(uri, tempFilename);
    return normalizeLocalImageUri(downloaded.uri);
  }
  return uri;
}

export function getImageNaturalSize(
  uri: string
): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    RNImage.getSize(
      uri,
      (width, height) => resolve({ width, height }),
      () => resolve(null)
    );
  });
}

/**
 * Decode through ImageManipulator once so EXIF orientation is permanently baked into pixels,
 * oversized 48MP photos are capped safely at 1800px, and exact dimensions are guaranteed
 * to match EditorCanvas and cropFramedPassportImage.
 */
export async function preparePassportWorkingImage(
  rawUri: string,
  hintSize?: { width?: number; height?: number } | null
): Promise<{
  uri: string;
  width: number;
  height: number;
  isPng: boolean;
} | null> {
  const cleanUri = normalizeLocalImageUri(rawUri);
  if (!cleanUri) return null;

  const isPng = isPngImageUri(cleanUri);
  let localUri = cleanUri;

  try {
    localUri = await downloadToLocalIfRemote(cleanUri, "passport_work");
  } catch {
    localUri = cleanUri;
  }

  let baseCtx: ReturnType<typeof ImageManipulator.manipulate> | null = null;
  let baseRef: Awaited<ReturnType<ReturnType<typeof ImageManipulator.manipulate>["renderAsync"]>> | null =
    null;
  let resizeCtx: ReturnType<typeof ImageManipulator.manipulate> | null = null;
  let resizedRef: Awaited<
    ReturnType<ReturnType<typeof ImageManipulator.manipulate>["renderAsync"]>
  > | null = null;

  try {
    baseCtx = ImageManipulator.manipulate(localUri);
    baseRef = await baseCtx.renderAsync();

    const w = baseRef.width;
    const h = baseRef.height;
    if (w <= 0 || h <= 0) {
      throw new Error("Invalid decoded image dimensions");
    }

    const maxSide = 3600;
    let targetRef = baseRef;
    if (Math.max(w, h) > maxSide) {
      resizeCtx = ImageManipulator.manipulate(baseRef);
      if (w >= h) {
        resizeCtx.resize({ width: maxSide });
      } else {
        resizeCtx.resize({ height: maxSide });
      }
      resizedRef = await resizeCtx.renderAsync();
      targetRef = resizedRef;
    }

    const saved = await targetRef.saveAsync({
      format: isPng ? SaveFormat.PNG : SaveFormat.JPEG,
      compress: 1,
    });

    if (saved.uri) {
      const normalized = normalizeLocalImageUri(saved.uri);
      return {
        uri: normalized,
        width: saved.width || targetRef.width,
        height: saved.height || targetRef.height,
        isPng,
      };
    }
  } catch (err) {
    console.warn("[preparePassportWorkingImage] Fallback to raw image:", err);
  } finally {
    safeRelease(resizedRef);
    safeRelease(resizeCtx);
    safeRelease(baseRef);
    safeRelease(baseCtx);
  }

  const measured =
    hintSize?.width && hintSize?.height
      ? { width: hintSize.width, height: hintSize.height }
      : await getImageNaturalSize(localUri);

  return {
    uri: localUri,
    width: measured?.width || 0,
    height: measured?.height || 0,
    isPng,
  };
}

export async function rotatePassportImage90(uri: string): Promise<{
  uri: string;
  width: number;
  height: number;
} | null> {
  const cleanUri = normalizeLocalImageUri(uri);
  if (!cleanUri) return null;

  const isPng = isPngImageUri(cleanUri);
  const localUri = await downloadToLocalIfRemote(cleanUri, "passport_rot");

  const ctx = ImageManipulator.manipulate(localUri);
  let rendered: Awaited<ReturnType<typeof ctx.renderAsync>> | null = null;
  try {
    ctx.rotate(90);
    rendered = await ctx.renderAsync();
    const saved = await rendered.saveAsync({
      format: isPng ? SaveFormat.PNG : SaveFormat.JPEG,
      compress: 1,
    });

    if (!saved.uri) return null;
    return {
      uri: normalizeLocalImageUri(saved.uri),
      width: saved.width || rendered.width,
      height: saved.height || rendered.height,
    };
  } finally {
    safeRelease(rendered);
    safeRelease(ctx);
  }
}

export async function cropFramedPassportImage(params: {
  uri: string;
  naturalSize?: { width: number; height: number } | null;
  frameWidth: number;
  frameHeight: number;
  transform: PhotoTransform;
  passportSize?: PassportSize;
}): Promise<{
  uri: string;
  placement: PassportPlacement;
  isPng: boolean;
}> {
  const { uri, frameWidth, frameHeight, transform } = params;
  const cleanUri = normalizeLocalImageUri(uri);
  const isPng = isPngImageUri(cleanUri);

  if (!cleanUri) {
    return { uri: "", placement: { ...FULL_PASSPORT_PLACEMENT }, isPng };
  }

  const localUri = await downloadToLocalIfRemote(cleanUri, "passport_crop_in");

  let baseCtx: ReturnType<typeof ImageManipulator.manipulate> | null = null;
  let baseRef: Awaited<ReturnType<ReturnType<typeof ImageManipulator.manipulate>["renderAsync"]>> | null =
    null;
  let rotCtx: ReturnType<typeof ImageManipulator.manipulate> | null = null;
  let rotRef: Awaited<ReturnType<ReturnType<typeof ImageManipulator.manipulate>["renderAsync"]>> | null =
    null;
  let cropCtx: ReturnType<typeof ImageManipulator.manipulate> | null = null;
  let croppedRef: Awaited<
    ReturnType<ReturnType<typeof ImageManipulator.manipulate>["renderAsync"]>
  > | null = null;

  try {
    baseCtx = ImageManipulator.manipulate(localUri);
    baseRef = await baseCtx.renderAsync();

    const normRotate = normalizeQuarterRotation(transform.rotate);
    let workingRef = baseRef;
    if (normRotate !== 0) {
      rotCtx = ImageManipulator.manipulate(baseRef);
      rotCtx.rotate(normRotate);
      rotRef = await rotCtx.renderAsync();
      workingRef = rotRef;
    }

    const imgW = workingRef.width;
    const imgH = workingRef.height;
    if (imgW <= 0 || imgH <= 0) {
      throw new Error("Invalid source bitmap dimensions");
    }

    const { cropRect, placement } = computePassportCropGeometry({
      imgWidth: imgW,
      imgHeight: imgH,
      frameWidth,
      frameHeight,
      transform,
    });

    cropCtx = ImageManipulator.manipulate(workingRef);
    cropCtx.crop(cropRect);

    const maxExportSide = 2400;
    if (cropRect.width > maxExportSide || cropRect.height > maxExportSide) {
      if (cropRect.width >= cropRect.height) {
        cropCtx.resize({ width: maxExportSide });
      } else {
        cropCtx.resize({ height: maxExportSide });
      }
    }

    croppedRef = await cropCtx.renderAsync();
    const saved = await croppedRef.saveAsync({
      format: isPng ? SaveFormat.PNG : SaveFormat.JPEG,
      compress: 1,
    });

    const finalUri = saved.uri ? normalizeLocalImageUri(saved.uri) : localUri;
    setPassportSessionImage(finalUri);
    setPassportSessionPlacement(placement);

    return {
      uri: finalUri,
      placement,
      isPng,
    };
  } finally {
    safeRelease(croppedRef);
    safeRelease(cropCtx);
    safeRelease(rotRef);
    safeRelease(rotCtx);
    safeRelease(baseRef);
    safeRelease(baseCtx);
  }
}
