import { PaperSize, PassportPlacement, PassportSize, PhotoTransform } from "./types";

export const MIN_PASSPORT_ZOOM = 0.5;
export const MAX_PASSPORT_ZOOM = 4.5;

export const DEFAULT_PASSPORT_SIZE: PassportSize = {
  id: "india",
  name: "India Passport",
  country: "India",
  flag: "🇮🇳",
  width: 35,
  height: 45,
  unit: "mm",
};

export const FULL_PASSPORT_PLACEMENT: PassportPlacement = {
  leftPct: 0,
  topPct: 0,
  widthPct: 100,
  heightPct: 100,
};

export function normalizeQuarterRotation(rotate: number): 0 | 90 | 180 | 270 {
  const normalized = ((Math.round(rotate / 90) * 90) % 360 + 360) % 360;
  if (normalized === 90 || normalized === 180 || normalized === 270) {
    return normalized;
  }
  return 0;
}

export function getPassportSizeMm(passportSize?: PassportSize): {
  photoWidthMm: number;
  photoHeightMm: number;
} {
  const size = passportSize || DEFAULT_PASSPORT_SIZE;
  const photoWidthMm = size.unit === "inch" ? size.width * 25.4 : size.width;
  const photoHeightMm = size.unit === "inch" ? size.height * 25.4 : size.height;
  return {
    photoWidthMm: Math.max(5, photoWidthMm),
    photoHeightMm: Math.max(5, photoHeightMm),
  };
}

export function getEditorFrameSize(passportSize?: PassportSize): {
  frameWidth: number;
  frameHeight: number;
} {
  const ratio =
    passportSize && passportSize.width > 0 && passportSize.height > 0
      ? passportSize.height / passportSize.width
      : 45 / 35;

  const maxWidth = 228;
  const maxHeight = 294;
  let frameWidth = maxWidth;
  let frameHeight = Math.round(frameWidth * ratio);

  if (frameHeight > maxHeight) {
    frameHeight = maxHeight;
    frameWidth = Math.round(frameHeight / ratio);
  }

  return { frameWidth, frameHeight };
}

export function clampPassportTransform(params: {
  transform: PhotoTransform;
  imgSize: { width: number; height: number } | null;
  frameWidth: number;
  frameHeight: number;
  minZoom?: number;
  maxZoom?: number;
}): PhotoTransform {
  const {
    transform,
    imgSize,
    frameWidth,
    frameHeight,
    minZoom = MIN_PASSPORT_ZOOM,
    maxZoom = MAX_PASSPORT_ZOOM,
  } = params;

  const safeScale = Math.max(minZoom, Math.min(maxZoom, transform.scale));
  const normRotate = normalizeQuarterRotation(transform.rotate);

  if (!imgSize || imgSize.width <= 0 || imgSize.height <= 0) {
    return {
      ...transform,
      scale: safeScale,
      rotate: normRotate,
    };
  }

  const swapped = normRotate === 90 || normRotate === 270;
  const effW = swapped ? imgSize.height : imgSize.width;
  const effH = swapped ? imgSize.width : imgSize.height;
  const baseScale = Math.max(frameWidth / effW, frameHeight / effH);
  const visualW = effW * baseScale * safeScale;
  const visualH = effH * baseScale * safeScale;

  const maxTx = Math.abs(visualW - frameWidth) / 2;
  const maxTy = Math.abs(visualH - frameHeight) / 2;

  return {
    scale: safeScale,
    translateX: Math.round(Math.max(-maxTx, Math.min(maxTx, transform.translateX))),
    translateY: Math.round(Math.max(-maxTy, Math.min(maxTy, transform.translateY))),
    rotate: normRotate,
  };
}

/**
 * Compute exact integer crop rect (on the already-rotated bitmap of size imgWidth x imgHeight)
 * and exact normalized placement inside the passport frame (supports zoom < 1.0 cleanly).
 */
export function computePassportCropGeometry(params: {
  imgWidth: number;
  imgHeight: number;
  frameWidth: number;
  frameHeight: number;
  transform: PhotoTransform;
}): {
  cropRect: { originX: number; originY: number; width: number; height: number };
  placement: PassportPlacement;
} {
  const { imgWidth, imgHeight, frameWidth, frameHeight, transform } = params;

  const safeScale = Math.max(MIN_PASSPORT_ZOOM, Math.min(MAX_PASSPORT_ZOOM, transform.scale));
  const baseScale = Math.max(frameWidth / imgWidth, frameHeight / imgHeight);
  const totalScale = baseScale * safeScale;

  const visualW = imgWidth * totalScale;
  const visualH = imgHeight * totalScale;

  const maxTx = Math.abs(visualW - frameWidth) / 2;
  const maxTy = Math.abs(visualH - frameHeight) / 2;
  const tx = Math.max(-maxTx, Math.min(maxTx, transform.translateX));
  const ty = Math.max(-maxTy, Math.min(maxTy, transform.translateY));

  const imgLeft = frameWidth / 2 + tx - visualW / 2;
  const imgTop = frameHeight / 2 + ty - visualH / 2;
  const imgRight = imgLeft + visualW;
  const imgBottom = imgTop + visualH;

  const interLeft = Math.max(0, imgLeft);
  const interTop = Math.max(0, imgTop);
  const interRight = Math.min(frameWidth, imgRight);
  const interBottom = Math.min(frameHeight, imgBottom);

  if (interRight <= interLeft || interBottom <= interTop) {
    return {
      cropRect: { originX: 0, originY: 0, width: imgWidth, height: imgHeight },
      placement: { ...FULL_PASSPORT_PLACEMENT },
    };
  }

  const rawOriginX = (interLeft - imgLeft) / totalScale;
  const rawOriginY = (interTop - imgTop) / totalScale;
  const rawCropW = (interRight - interLeft) / totalScale;
  const rawCropH = (interBottom - interTop) / totalScale;

  const cropW = Math.max(1, Math.min(imgWidth, Math.round(rawCropW)));
  const cropH = Math.max(1, Math.min(imgHeight, Math.round(rawCropH)));
  const originX = Math.max(0, Math.min(imgWidth - cropW, Math.round(rawOriginX)));
  const originY = Math.max(0, Math.min(imgHeight - cropH, Math.round(rawOriginY)));

  const leftPct = Number(((interLeft / frameWidth) * 100).toFixed(3));
  const topPct = Number(((interTop / frameHeight) * 100).toFixed(3));
  const widthPct = Number((((interRight - interLeft) / frameWidth) * 100).toFixed(3));
  const heightPct = Number((((interBottom - interTop) / frameHeight) * 100).toFixed(3));

  const isFullBleed =
    Math.abs(leftPct) < 0.25 &&
    Math.abs(topPct) < 0.25 &&
    Math.abs(widthPct - 100) < 0.25 &&
    Math.abs(heightPct - 100) < 0.25;

  return {
    cropRect: {
      originX,
      originY,
      width: cropW,
      height: cropH,
    },
    placement: isFullBleed
      ? { ...FULL_PASSPORT_PLACEMENT }
      : { leftPct, topPct, widthPct, heightPct },
  };
}

export interface PrintSheetLayout {
  paperSize: PaperSize;
  paperWidthMm: number;
  paperHeightMm: number;
  marginMm: number;
  printableWidthMm: number;
  printableHeightMm: number;
  photoWidthMm: number;
  photoHeightMm: number;
  gapMm: number;
  cols: number;
  rows: number;
  perPage: number;
  pageCount: number;
  pages: number[];
  gridWidthMm: number;
  pagePtsWidth: number;
  pagePtsHeight: number;
  cssPageSize: string;
}

export function computePrintSheetLayout(params: {
  passportSize?: PassportSize;
  paperSize?: PaperSize;
  copies: number;
  gapMm?: number;
}): PrintSheetLayout {
  const {
    passportSize = DEFAULT_PASSPORT_SIZE,
    paperSize = "A4",
    copies,
    gapMm = 2,
  } = params;

  const isA4 = paperSize === "A4";
  const paperWidthMm = isA4 ? 210 : 101.6;
  const paperHeightMm = isA4 ? 297 : 152.4;
  const marginMm = isA4 ? 8 : 4;
  const pagePtsWidth = isA4 ? 595 : 288;
  const pagePtsHeight = isA4 ? 842 : 432;
  const cssPageSize = isA4 ? "210mm 297mm" : "4in 6in";

  const printableWidthMm = paperWidthMm - marginMm * 2;
  const printableHeightMm = paperHeightMm - marginMm * 2;
  const { photoWidthMm, photoHeightMm } = getPassportSizeMm(passportSize);
  const safeGapMm = Math.max(0, gapMm);

  const cols = Math.max(
    1,
    Math.floor((printableWidthMm + safeGapMm + 0.05) / (photoWidthMm + safeGapMm))
  );
  const rows = Math.max(
    1,
    Math.floor((printableHeightMm + safeGapMm + 0.05) / (photoHeightMm + safeGapMm))
  );
  const perPage = cols * rows;

  const safeCopies = Math.max(1, Math.floor(copies));
  const pageCount = Math.max(1, Math.ceil(safeCopies / perPage));
  const pages: number[] = [];
  let remaining = safeCopies;
  for (let i = 0; i < pageCount; i++) {
    const count = Math.min(perPage, remaining);
    pages.push(count);
    remaining -= count;
  }

  const gridWidthMm = cols * photoWidthMm + (cols - 1) * safeGapMm;

  return {
    paperSize,
    paperWidthMm,
    paperHeightMm,
    marginMm,
    printableWidthMm,
    printableHeightMm,
    photoWidthMm,
    photoHeightMm,
    gapMm: safeGapMm,
    cols,
    rows,
    perPage,
    pageCount,
    pages,
    gridWidthMm,
    pagePtsWidth,
    pagePtsHeight,
    cssPageSize,
  };
}

export function parsePlacementParam(raw?: string | null): PassportPlacement {
  if (!raw) return { ...FULL_PASSPORT_PLACEMENT };
  try {
    const parsed = JSON.parse(raw);
    if (
      typeof parsed?.leftPct === "number" &&
      typeof parsed?.topPct === "number" &&
      typeof parsed?.widthPct === "number" &&
      typeof parsed?.heightPct === "number" &&
      parsed.widthPct > 0 &&
      parsed.heightPct > 0
    ) {
      return {
        leftPct: Math.max(0, Math.min(100, parsed.leftPct)),
        topPct: Math.max(0, Math.min(100, parsed.topPct)),
        widthPct: Math.max(1, Math.min(100, parsed.widthPct)),
        heightPct: Math.max(1, Math.min(100, parsed.heightPct)),
      };
    }
  } catch {
    // Ignore malformed query param and fall back to full bleed
  }
  return { ...FULL_PASSPORT_PLACEMENT };
}
