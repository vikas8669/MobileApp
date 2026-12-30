import { API_ENDPOINTS, buildApiUrl } from "@/config/api.config";
import { apiClient, ApiResponse } from "./apiClient";

export interface UploadImageData {
  _id: string;
  originalPath: string;
  createdAt?: string;
}

export interface RemoveBgData {
  output: string;
}

/**
 * Check backend health status
 */
export async function checkBackendHealth(): Promise<boolean> {
  const res = await apiClient.get(API_ENDPOINTS.HEALTH, { timeoutMs: 30000 });
  return res.success === true;
}

/**
 * Upload an image file to the backend
 */
export async function uploadImageToBackend(
  fileUri: string
): Promise<ApiResponse<UploadImageData>> {
  return apiClient.upload<UploadImageData>(
    API_ENDPOINTS.IMAGES.UPLOAD,
    fileUri,
    "image"
  );
}

/**
 * Trigger AI Background Removal on backend
 */
export async function removeBackgroundOnBackend(
  imageId: string
): Promise<ApiResponse<RemoveBgData>> {
  return apiClient.post<RemoveBgData>(API_ENDPOINTS.IMAGES.REMOVE_BG, {
    imageId,
  });
}

/**
 * Generate 600 DPI A4 print layout PDF via backend
 */
export async function generateBackendPrintPdf(
  images: string[],
  type: number = 16,
  gapMm: number = 2
): Promise<ApiResponse<null>> {
  const res = await apiClient.post(
    API_ENDPOINTS.PRINT.GENERATE,
    {
      images,
      type,
      gapMm,
    },
    { timeoutMs: 60000 }
  );

  if (res.success && res.downloadUrl) {
    res.downloadUrl = buildApiUrl(res.downloadUrl);
  }

  return res;
}

/**
 * Get full image URL from a path returned by backend
 */
export function getBackendImageUrl(pathOrId: string): string {
  if (!pathOrId) return "";
  const endpoint = API_ENDPOINTS.IMAGES.GET_FILE(pathOrId);
  return buildApiUrl(endpoint);
}

// Re-export central config & client for easy usage anywhere in the app
export { API_CONFIG, API_ENDPOINTS, buildApiUrl } from "@/config/api.config";
export { apiClient } from "./apiClient";
