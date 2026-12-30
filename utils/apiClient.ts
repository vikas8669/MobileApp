import { API_CONFIG, buildApiUrl } from "@/config/api.config";
import { Platform } from "react-native";

function getAuthService() {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require("@/services/auth.service").authService;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  downloadUrl?: string;
  error?: any;
}

export type RequestOptions = RequestInit & {
  retry401?: boolean;
  timeoutMs?: number;
};

export const apiClient = {
  /**
   * Generic Request with Authorization Header & 401 Token Refresh
   */
  async request<T = any>(
    endpoint: string,
    options: RequestOptions = {}
  ): Promise<ApiResponse<T>> {
    const url = buildApiUrl(endpoint);
    const accessToken = await getAuthService().getAccessToken();

    const headers: Record<string, string> = {
      ...API_CONFIG.HEADERS,
      ...(options.headers as Record<string, string> || {}),
    };

    if (accessToken && !headers["Authorization"]) {
      headers["Authorization"] = `Bearer ${accessToken}`;
    }

    const timeoutMs = options.timeoutMs || API_CONFIG.TIMEOUT_MS;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal,
      });
      clearTimeout(timer);

      const json = await response.json().catch(() => ({}));

      // Auto Refresh 401 Unauthorized Session once
      if (response.status === 401 && !options.retry401) {
        const newAccessToken = await getAuthService().refreshSession();
        if (newAccessToken) {
          return this.request<T>(endpoint, {
            ...options,
            retry401: true,
            headers: {
              ...(options.headers as Record<string, string> || {}),
              Authorization: `Bearer ${newAccessToken}`,
            },
          });
        }
      }

      if (!response.ok) {
        return {
          success: false,
          message: json.message || `HTTP ${response.status}: Request failed`,
          error: json.error || json,
        };
      }

      return json;
    } catch (error: any) {
      clearTimeout(timer);
      const isAbort = error?.name === "AbortError";
      return {
        success: false,
        message: isAbort
          ? "Request timed out. If server is starting up (Render cold start), please retry in a few seconds."
          : error.message || "Network error occurred. Backend server may be offline.",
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
   * PUT
   */
  async put<T = any>(
    endpoint: string,
    body?: any,
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...options,
      method: "PUT",
      body: body ? JSON.stringify(body) : undefined,
    });
  },

  /**
   * DELETE
   */
  async delete<T = any>(
    endpoint: string,
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...options,
      method: "DELETE",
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
    const accessToken = await getAuthService().getAccessToken();

    const cleanUri = fileUri.trim();
    const rawName = cleanUri.split("?")[0].split("#")[0].split("/").pop() || "upload.jpg";
    const filename = /\.\w+$/.test(rawName) ? rawName : `${rawName}.jpg`;
    const match = /\.(\w+)$/.exec(filename);
    const ext = match ? match[1].toLowerCase() : "jpeg";
    const type =
      ext === "png"
        ? "image/png"
        : ext === "webp"
        ? "image/webp"
        : "image/jpeg";

    const formData = new FormData();

    if (Platform.OS === "web") {
      try {
        const response = await fetch(cleanUri);
        const blob = await response.blob();
        formData.append(fieldName, blob, filename);
      } catch (blobError) {
        console.warn("Web blob fetch failed, falling back to file object:", blobError);
        formData.append(fieldName, {
          uri: cleanUri,
          name: filename,
          type,
        } as any);
      }
    } else {
      // React Native Android/iOS FormData requires { uri, name, type } instead of fetch().blob()
      formData.append(fieldName, {
        uri: cleanUri,
        name: filename,
        type,
      } as any);
    }

    if (extraData) {
      Object.entries(extraData).forEach(([key, value]) => {
        formData.append(key, value);
      });
    }

    const headers: Record<string, string> = {
      Accept: "application/json",
    };
    if (accessToken) {
      headers["Authorization"] = `Bearer ${accessToken}`;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 60000);

    try {
      const response = await fetch(url, {
        method: "POST",
        body: formData,
        headers,
        signal: controller.signal,
      });
      clearTimeout(timer);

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
      clearTimeout(timer);
      console.log("Upload Error:", error);

      return {
        success: false,
        message:
          error?.name === "AbortError"
            ? "Upload timed out. Please retry."
            : error.message || "Upload failed",
        error,
      };
    }
  },
};
