import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import { API_ENDPOINTS, buildApiUrl } from "@/config/api.config";
import { apiClient, ApiResponse } from "@/utils/apiClient";
import { clearLocalUnlockedResumes } from "@/utils/resumeStorage";

export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role?: string;
  authProvider?: string;
}

const ACCESS_TOKEN_KEY = "printpix_access_token";
const REFRESH_TOKEN_KEY = "printpix_refresh_token";
const USER_KEY = "printpix_user_data";
const HISTORY_KEY = "printpix_user_history";

// Cross-platform storage helper
async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === "web") {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      console.warn("Storage warning:", e);
    }
  } else {
    await SecureStore.setItemAsync(key, value);
  }
}

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === "web") {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  } else {
    return await SecureStore.getItemAsync(key);
  }
}

async function removeItem(key: string): Promise<void> {
  if (Platform.OS === "web") {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      console.warn("Storage error:", e);
    }
  } else {
    await SecureStore.deleteItemAsync(key);
  }
}

export const authService = {
  async getAccessToken(): Promise<string | null> {
    return getItem(ACCESS_TOKEN_KEY);
  },

  async isAuthenticated(): Promise<boolean> {
    const token = await getItem(ACCESS_TOKEN_KEY);
    const user = await this.getUser();
    return !!(token && user);
  },

  async getRefreshToken(): Promise<string | null> {
    return getItem(REFRESH_TOKEN_KEY);
  },

  async setTokens(accessToken: string, refreshToken: string): Promise<void> {
    await setItem(ACCESS_TOKEN_KEY, accessToken);
    await setItem(REFRESH_TOKEN_KEY, refreshToken);
  },

  async clearTokens(): Promise<void> {
    await removeItem(ACCESS_TOKEN_KEY);
    await removeItem(REFRESH_TOKEN_KEY);
    await removeItem(USER_KEY);
    await removeItem(HISTORY_KEY);
    await clearLocalUnlockedResumes();
  },

  async getUser(): Promise<User | null> {
    const raw = await getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  },

  async setUser(user: User): Promise<void> {
    await setItem(USER_KEY, JSON.stringify(user));
  },

  /**
   * History Local Persistence Helpers
   */
  async getStoredHistory(): Promise<any[]> {
    const raw = await getItem(HISTORY_KEY);
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  },

  async saveStoredHistory(history: any[]): Promise<void> {
    await setItem(HISTORY_KEY, JSON.stringify(history));
  },

  async deleteHistoryItem(id: string): Promise<any[]> {
    const current = await this.getStoredHistory();
    const updated = current.filter((item: any) => item.id !== id && item._id !== id);
    await this.saveStoredHistory(updated);
    return updated;
  },

  async clearStoredHistory(): Promise<void> {
    await removeItem(HISTORY_KEY);
  },

  /**
   * Refresh Auth Tokens
   */
  async refreshSession(): Promise<string | null> {
    const refreshToken = await this.getRefreshToken();
    if (!refreshToken) {
      await this.clearTokens();
      return null;
    }

    try {
      const response = await fetch(buildApiUrl(API_ENDPOINTS.AUTH.REFRESH), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });

      const json = await response.json();
      if (response.ok && json.accessToken && json.refreshToken) {
        await this.setTokens(json.accessToken, json.refreshToken);
        return json.accessToken;
      }
    } catch (err) {
      console.error("Failed to refresh token:", err);
    }

    await this.clearTokens();
    return null;
  },

  /**
   * User Login
   */
  async login(email: string, password: string): Promise<ApiResponse<{ accessToken: string; refreshToken: string; user: User }>> {
    const res = await apiClient.post(API_ENDPOINTS.AUTH.LOGIN, { email, password });
    if (res.success) {
      const rawRes = res as any;
      const accessToken = rawRes.accessToken || rawRes.data?.accessToken;
      const refreshToken = rawRes.refreshToken || rawRes.data?.refreshToken;
      const user = rawRes.user || rawRes.data?.user;
      if (accessToken && refreshToken) {
        await this.setTokens(accessToken, refreshToken);
      }
      if (user) {
        await this.setUser(user);
      }
    }
    return res;
  },

  /**
   * User Signup
   */
  async signup(name: string, email: string, password: string): Promise<ApiResponse<{ accessToken: string; refreshToken: string; user: User }>> {
    const res = await apiClient.post(API_ENDPOINTS.AUTH.SIGNUP, { name, email, password });
    if (res.success) {
      const rawRes = res as any;
      const accessToken = rawRes.accessToken || rawRes.data?.accessToken;
      const refreshToken = rawRes.refreshToken || rawRes.data?.refreshToken;
      const user = rawRes.user || rawRes.data?.user;
      if (accessToken && refreshToken) {
        await this.setTokens(accessToken, refreshToken);
      }
      if (user) {
        await this.setUser(user);
      }
    }
    return res;
  },

  /**
   * User Logout
   */
  async logout(): Promise<ApiResponse> {
    const refreshToken = await this.getRefreshToken();
    let res: ApiResponse = { success: true };
    if (refreshToken) {
      res = await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT, { refreshToken });
    }
    await this.clearTokens();
    return res;
  },

  /**
   * Forgot Password
   */
  async forgotPassword(email: string): Promise<ApiResponse> {
    return apiClient.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, { email });
  },

  /**
   * Fetch current user profile
   */
  async getMe(): Promise<ApiResponse<User>> {
    const res = await apiClient.get<User>(API_ENDPOINTS.AUTH.ME);
    const user = (res as any).user || res.data;
    if (res.success && user) {
      await this.setUser(user);
    }
    return res;
  },

  /**
   * Fetch user 30-day project history from backend
   */
  async getHistory(): Promise<ApiResponse<any[]>> {
    return apiClient.get<any[]>(API_ENDPOINTS.AUTH.HISTORY);
  },

  /**
   * Delete logged-in user account permanently from backend DB
   */
  async deleteAccount(): Promise<ApiResponse> {
    const res = await apiClient.request(API_ENDPOINTS.AUTH.ME, {
      method: "DELETE",
    });
    await this.clearTokens();
    return res;
  },
};
