import { API_CONFIG, buildApiUrl } from "@/app/config/api.config";

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  downloadUrl?: string;
  error?: any;
}

export interface RequestOptions extends RequestInit {
  timeoutMs?: number;
}

/**
 * Reusable Centralized HTTP API Client
 */
export const apiClient = {
  /**
   * Generic Fetch wrapper with timeout and standardized response handling
   */
  async request<T = any>(
    endpoint: string,
    options: RequestOptions = {}
  ): Promise<ApiResponse<T>> {
    const { timeoutMs = API_CONFIG.TIMEOUT_MS, ...fetchOptions } = options;
    const url = buildApiUrl(endpoint);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        ...fetchOptions,
        headers: {
          ...API_CONFIG.HEADERS,
          ...(fetchOptions.headers || {}),
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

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
      clearTimeout(timeoutId);
      const isTimeout = error.name === "AbortError";
      return {
        success: false,
        message: isTimeout
          ? "Request timed out. Please check your network connection."
          : error.message || "Network error occurred",
        error,
      };
    }
  },

  /**
   * HTTP GET Request
   */
  async get<T = any>(
    endpoint: string,
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: "GET" });
  },

  /**
   * HTTP POST Request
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
   * Reusable Multipart File Upload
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
    // @ts-ignore - React Native FormData expects uri, name, type object
    formData.append(fieldName, {
      uri: fileUri,
      name: filename,
      type,
    });

    if (extraData) {
      Object.keys(extraData).forEach((key) => {
        formData.append(key, extraData[key]);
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

      const json = await response.json();
      return json;
    } catch (error: any) {
      console.error(`Upload error to ${url}:`, error);
      return {
        success: false,
        message: error?.message || "File upload failed",
        error,
      };
    }
  },
};
