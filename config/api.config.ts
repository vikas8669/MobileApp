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
  // In dev mode without EXPO_PUBLIC_API_URL set, use local emulator/localhost
  if (__DEV__) {
    if (Platform.OS === "android") {
      return "http://10.0.2.2:5000";
    }
    return "http://localhost:5000";
  }
  // Standalone production APK default fallback URL
  return "https://printpix.onrender.com";
};

export const API_CONFIG = {
  BASE_URL: getDefaultBaseUrl(),
  TIMEOUT_MS: 45000,
  HEADERS: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
};
console.log("API_CONFIG =", API_CONFIG);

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
    SIGNUP: "/api/auth/signup",
    REFRESH: "/api/auth/refresh",
    LOGOUT: "/api/auth/logout",
    FORGOT_PASSWORD: "/api/auth/forgot-password",
    RESET_PASSWORD: "/api/auth/reset-password",
    CHANGE_PASSWORD: "/api/auth/change-password",
    HISTORY: "/api/auth/history",
    ME: "/api/auth/me",
    GOOGLE: "/api/auth/google",
  },

  // User feedback
  FEEDBACK: {
    BASE: "/api/feedback",
    TOP: "/api/feedback/top",
    AVERAGE: "/api/feedback/average",
    RESOLVED: "/api/feedback/resolved",
    RESOLVE: (id: string) => `/api/feedback/${id}/resolve`,
  },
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
