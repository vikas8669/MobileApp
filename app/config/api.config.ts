import { Platform } from "react-native";

/**
 * Determine default Base URL depending on environment and platform
 * - Web / iOS Simulator: http://localhost:5000
 * - Android Emulator: http://10.0.2.2:5000
 * - Physical Device: Set EXPO_PUBLIC_API_URL in .env (e.g. http://192.168.1.100:5000)
 */
const getDefaultBaseUrl = (): string => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  if (Platform.OS === "android") {
    return "http://10.0.2.2:5000";
  }
  return "http://localhost:5000";
};

export const API_CONFIG = {
  BASE_URL: getDefaultBaseUrl(),
  TIMEOUT_MS: 15000,
  HEADERS: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
};

/**
 * Centralized API Endpoints Dictionary
 */
export const API_ENDPOINTS = {
  HEALTH: "/health",

  // Image processing endpoints
  IMAGES: {
    UPLOAD: "/api/images/upload",
    PROCESS: "/api/images/process",
    REMOVE_BG: "/api/images/remove-bg",
    GET_FILE: (idOrPath: string) =>
      idOrPath.startsWith("/") ? idOrPath : `/api/images/file/${idOrPath}`,
  },

  // Print sheet grid endpoints
  PRINT: {
    GENERATE: "/api/print/generate",
    DOWNLOAD: (fileId: string) => `/api/print/download/${fileId}`,
  },

  // User auth endpoints
  AUTH: {
    LOGIN: "/api/auth/login",
    REGISTER: "/api/auth/register",
    ME: "/api/auth/me",
  },

  // User feedback
  FEEDBACK: "/api/feedback",
};

/**
 * Helper to construct absolute API URLs
 */
export function buildApiUrl(endpoint: string): string {
  if (!endpoint) return API_CONFIG.BASE_URL;
  if (endpoint.startsWith("http://") || endpoint.startsWith("https://")) {
    return endpoint;
  }
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  return `${API_CONFIG.BASE_URL}${cleanEndpoint}`;
}
