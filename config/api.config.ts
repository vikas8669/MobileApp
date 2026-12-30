import { Platform } from "react-native";

/**
 * Determine default Base URL depending on environment and platform
 * - Web / iOS Simulator: http://localhost:5000
 * - Android Emulator: http://10.0.2.2:5000
 * - Physical Device: Set EXPO_PUBLIC_API_URL in .env (e.g. http://192.168.1.100:5000)
 */
// const getDefaultBaseUrl = (): string => {
//   if (process.env.EXPO_PUBLIC_API_URL) {
//     const trimmed = process.env.EXPO_PUBLIC_API_URL.trim();
//     // On physical mobile device or Android, localhost points to the phone (127.0.0.1)
//     // where no server exists. Fallback to production Render backend unless running on web/simulator.
//     if (
//       Platform.OS === "android" &&
//       (trimmed.includes("localhost") || trimmed.includes("127.0.0.1"))
//     ) {
//       return "https://printpix.onrender.com";
//     }
//     return trimmed;
//   }
//   // Standalone production APK default fallback URL
//   return "https://printpix.onrender.com";
// };

// export const API_CONFIG = {
//   BASE_URL: getDefaultBaseUrl(),
//   TIMEOUT_MS: 45000,
//   HEADERS: {
//     Accept: "application/json",
//     "Content-Type": "application/json",
//   },
// };






const getDefaultBaseUrl = (): string => {
  const url = process.env.EXPO_PUBLIC_API_URL?.trim();

  if (!url) {
    throw new Error("EXPO_PUBLIC_API_URL is not configured");
  }

  return url.replace(/\/+$/, "");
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

  // Resume builder & payment endpoints
  RESUMES: {
    BASE: "/api/resumes",
    BY_ID: (id: string) => `/api/resumes/${id}`,
    PAYMENT_STATUS: (id?: string) =>
      id ? `/api/resumes/payment/status?resumeId=${id}` : "/api/resumes/payment/status",
    PAYMENT_ORDER: "/api/resumes/payment/order",
    PAYMENT_ORDER_STATUS: (orderId: string) => `/api/resumes/payment/order/${encodeURIComponent(orderId)}/status`,
    PAYMENT_VERIFY: "/api/resumes/payment/verify",
    CONSUME_CREDIT: "/api/resumes/consume-credit",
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
