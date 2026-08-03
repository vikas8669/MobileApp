import { API_CONFIG, buildApiUrl } from "@/app/config/api.config";

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  downloadUrl?: string;
  error?: any;
}

export type RequestOptions = RequestInit;

export const apiClient = {
  /**
   * Generic Request
   */
  async request<T = any>(
    endpoint: string,
    options: RequestOptions = {}
  ): Promise<ApiResponse<T>> {
    const url = buildApiUrl(endpoint);

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          ...API_CONFIG.HEADERS,
          ...(options.headers || {}),
        },
      });

      const json = await response.json().catch(() => ({}));

      if (!response.ok) {
        return {
          success: false,
          message: json.message || `HTTP ${response.status}: Request failed`,
          error: json.error || json,
        };
      }

      return json;
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Network error occurred",
        error,
      };
    }
  },

  /**
   * GET
   */
  async get<T = any>(
    endpoint: string,
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...options,
      method: "GET",
    });
  },

  /**
   * POST
   */
  async post<T = any>(
    endpoint: string,
    body?: any,
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...options,
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
    });
  },

  /**
   * Multipart Upload
   */
  async upload<T = any>(
    endpoint: string,
    fileUri: string,
    fieldName: string = "image",
    extraData?: Record<string, string>
  ): Promise<ApiResponse<T>> {
    const url = buildApiUrl(endpoint);

    const filename = fileUri.split("/").pop() || "upload.jpg";
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : "image/jpeg";

    const formData = new FormData();

    // @ts-ignore
    formData.append(fieldName, {
      uri: fileUri,
      name: filename,
      type,
    });

    if (extraData) {
      Object.entries(extraData).forEach(([key, value]) => {
        formData.append(key, value);
      });
    }

    try {
      const response = await fetch(url, {
        method: "POST",
        body: formData,
        headers: {
          Accept: "application/json",
        },
      });

      const json = await response.json().catch(() => ({}));

      if (!response.ok) {
        return {
          success: false,
          message: json.message || `Upload failed (${response.status})`,
          error: json,
        };
      }

      return json;
    } catch (error: any) {
      console.log("Upload Error:", error);

      return {
        success: false,
        message: error.message || "Upload failed",
        error,
      };
    }
  },
};