import { API_ENDPOINTS, buildApiUrl } from "@/config/api.config";
import { apiClient, ApiResponse } from "../utils/apiClient";

interface PrintPdfResponse {
  downloadUrl: string;
}

export async function generatePrintPdf(
  images: string[],
  copies: number,
  gapMm: number = 2
): Promise<ApiResponse<PrintPdfResponse>> {

  const response =
    await apiClient.post<PrintPdfResponse>(
      API_ENDPOINTS.PRINT.GENERATE,
      {
        images,
        type: copies,
        gapMm,
      },
      { timeoutMs: 60000 }
    );

  if (response.success && response.downloadUrl) {
    response.downloadUrl = buildApiUrl(response.downloadUrl);
  }

  return response;
}