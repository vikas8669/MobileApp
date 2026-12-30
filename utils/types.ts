export type Unit = "mm" | "inch";

export interface PassportSize {
  id: string;
  name: string;
  country: string;
  flag: string;
  width: number;
  height: number;
  unit: Unit;
  description?: string;
  recommendedResolution?: string;
}

export interface PhotoTransform {
  scale: number;
  translateX: number;
  translateY: number;
  rotate: number;
}

export interface PassportPlacement {
  leftPct: number;
  topPct: number;
  widthPct: number;
  heightPct: number;
}

export type PaperSize = "A4" | "4x6";

export interface PhotoSettings {
  size: PassportSize;
  copies: number;
  paperSize: PaperSize;
  backgroundColor: string;
  showCutLines: boolean;
  transform: PhotoTransform;
}

export interface ProcessedPassportState {
  originalUri: string;
  processedUri?: string;
  backendImageId?: string;
  settings: PhotoSettings;
}