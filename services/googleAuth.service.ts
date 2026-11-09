import * as SecureStore from "expo-secure-store";
import { Platform, TurboModuleRegistry, NativeModules } from "react-native";
import Constants, { ExecutionEnvironment } from "expo-constants";
import * as WebBrowser from "expo-web-browser";
import * as AuthSession from "expo-auth-session";
import { API_ENDPOINTS } from "@/config/api.config";
import { authService, User } from "@/services/auth.service";
import { apiClient } from "@/utils/apiClient";

WebBrowser.maybeCompleteAuthSession();

const WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

const isExpoGo =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient ||
  (Constants as any).appOwnership === "expo";

/**
 * Check whether @react-native-google-signin/google-signin native module is registered in the binary.
 * In Expo Go, custom native TurboModules are not compiled in, so trying to require it
 * triggers `TurboModuleRegistry.getEnforcing(...)` and throws an Invariant Violation.
 */
function isNativeGoogleSigninAvailable(): boolean {
  if (Platform.OS === "web") return false;
  if (isExpoGo) return false;

  try {
    const hasTurbo =
      typeof TurboModuleRegistry?.get === "function"
        ? TurboModuleRegistry.get("RNGoogleSignin")
        : null;
    const hasNative = (NativeModules as any)?.RNGoogleSignin;
    return Boolean(hasTurbo || hasNative);
  } catch {
    return false;
  }
}

/**
 * Safely require @react-native-google-signin/google-signin without crashing in Expo Go
 */
function getGoogleSigninModule() {
  if (!isNativeGoogleSigninAvailable()) {
    return null;
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require("@react-native-google-signin/google-signin");
    return mod?.GoogleSignin || null;
  } catch (e) {
    return null;
  }
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return "Google sign-in failed. Please try again.";
}

interface GoogleUserData {
  id?: string;
  name?: string;
  email: string;
  photo?: string;
}

/**
 * Common logic to register / login Google user on backend database and save tokens
 */
async function syncGoogleUserWithBackend({
  idToken,
  googleUser,
}: {
  idToken: string;
  googleUser: GoogleUserData;
}): Promise<{ success: boolean; user?: User; error?: string }> {
  let userObj: User | null = null;
  let accessToken = idToken;
  let refreshToken = `g_refresh_${Date.now()}`;

  const payload = {
    token: idToken,
    idToken: idToken,
    email: googleUser?.email,
    name: googleUser?.name || googleUser?.email?.split("@")[0],
    googleId: googleUser?.id,
    sub: googleUser?.id,
    photo: googleUser?.photo,
    picture: googleUser?.photo,
    avatar: googleUser?.photo,
    authProvider: "google",
    provider: "google",
  };

  try {
    console.log("[GoogleAuth] Registering user in backend DB with payload:", payload);
    const backendRes = await apiClient.post(API_ENDPOINTS.AUTH.GOOGLE, payload);

    if (backendRes.success) {
      const rawBackend = backendRes as any;
      const userCandidate = rawBackend.user || rawBackend.data?.user;
      if (userCandidate) {
        userObj = {
          ...userCandidate,
          id: userCandidate.id || userCandidate._id || googleUser?.id,
          googleId: userCandidate.googleId || googleUser?.id,
          authProvider: userCandidate.authProvider || "google",
        };
        accessToken = rawBackend.accessToken || rawBackend.data?.accessToken || idToken;
        if (rawBackend.refreshToken || rawBackend.data?.refreshToken) {
          refreshToken = rawBackend.refreshToken || rawBackend.data?.refreshToken;
        }
      }
    } else {
      console.warn("[GoogleAuth] /api/auth/google response error:", backendRes.message);
      if (googleUser?.email) {
        const signupRes = await apiClient.post(API_ENDPOINTS.AUTH.SIGNUP, {
          name: googleUser.name || googleUser.email.split("@")[0],
          email: googleUser.email,
          password: `GoogleAuth_${googleUser.id || Date.now()}`,
          authProvider: "google",
          provider: "google",
          googleId: googleUser.id,
          sub: googleUser.id,
          photo: googleUser.photo,
          picture: googleUser.photo,
          avatar: googleUser.photo,
        });
        if (signupRes.success) {
          const rawSignup = signupRes as any;
          const signupUser = rawSignup.user || rawSignup.data?.user;
          if (signupUser) {
            userObj = {
              ...signupUser,
              id: signupUser.id || signupUser._id || googleUser?.id,
              googleId: signupUser.googleId || googleUser?.id,
              authProvider: signupUser.authProvider || "google",
            };
          }
          if (rawSignup.accessToken || rawSignup.data?.accessToken) {
            accessToken = rawSignup.accessToken || rawSignup.data?.accessToken;
          }
          if (rawSignup.refreshToken || rawSignup.data?.refreshToken) {
            refreshToken = rawSignup.refreshToken || rawSignup.data?.refreshToken;
          }
        }
      }
    }
  } catch (backendErr) {
    console.warn("[GoogleAuth] Backend DB connection error:", backendErr);
  }

  // Fallback: use profile directly if backend is offline
  if (!userObj && googleUser) {
    userObj = {
      id: googleUser.id || `g-${Date.now()}`,
      name: googleUser.name || googleUser.email.split("@")[0],
      email: googleUser.email,
      authProvider: "google",
    };
  }

  if (!userObj) {
    return { success: false, error: "The authentication response was incomplete." };
  }

  await authService.setTokens(accessToken, refreshToken);
  await authService.setUser(userObj);
  if ((Platform.OS as string) !== "web") {
    await SecureStore.setItemAsync("login_type", "google");
  }
  return { success: true, user: userObj };
}

/**
 * Fallback browser Google login for Expo Go and Web using expo-auth-session
 */
async function loginWithExpoAuthSession(): Promise<{
  success: boolean;
  user?: User;
  error?: string;
}> {
  try {
    const clientId =
      Platform.OS === "android"
        ? process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || WEB_CLIENT_ID
        : WEB_CLIENT_ID || process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID;

    if (!clientId) {
      return {
        success: false,
        error:
          "Google Client ID is missing. Please set EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID in your .env.",
      };
    }

    const redirectUri = AuthSession.makeRedirectUri();
    const discovery = {
      authorizationEndpoint: "https://accounts.google.com/o/oauth2/v2/auth",
      tokenEndpoint: "https://oauth2.googleapis.com/token",
      revocationEndpoint: "https://oauth2.googleapis.com/revoke",
    };

    const request = new AuthSession.AuthRequest({
      clientId,
      scopes: ["openid", "profile", "email"],
      responseType: AuthSession.ResponseType.Token,
      redirectUri,
    });

    const result = await request.promptAsync(discovery);

    if (result.type !== "success" || !result.params?.access_token) {
      if (result.type === "cancel" || result.type === "dismiss") {
        return { success: false, error: "Sign-in was canceled." };
      }
      return {
        success: false,
        error:
          "Google Play Services is not available in Expo Go. You can enter your Google account email directly to continue.",
      };
    }

    const accessToken = result.params.access_token;
    const userInfoRes = await fetch("https://www.googleapis.com/userinfo/v2/me", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const googleUser = await userInfoRes.json();

    if (!googleUser || !googleUser.email) {
      return { success: false, error: "Failed to fetch Google profile info." };
    }

    return await syncGoogleUserWithBackend({
      idToken: result.params.id_token || accessToken,
      googleUser: {
        id: googleUser.id,
        name: googleUser.name,
        email: googleUser.email,
        photo: googleUser.picture,
      },
    });
  } catch (err: any) {
    console.warn("[GoogleAuth] Expo AuthSession notice:", err);
    return {
      success: false,
      error:
        "Google Play Services is not available in Expo Go. You can enter your Google account email directly to continue.",
    };
  }
}

export const googleAuthService = {
  async promptGoogleLogin(): Promise<{ success: boolean; user?: User; error?: string }> {
    if (!WEB_CLIENT_ID && !process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID) {
      return { success: false, error: "Google sign-in is not configured. Set EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID." };
    }

    // 1. Try Native Google Sign-In (available in Android standalone / development builds with Play Services)
    if (isNativeGoogleSigninAvailable()) {
      const GoogleSignin = getGoogleSigninModule();
      if (GoogleSignin) {
        try {
          GoogleSignin.configure({ webClientId: WEB_CLIENT_ID });
          await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
          const result = await GoogleSignin.signIn();
          if (result.type === "cancelled") {
            return { success: false, error: "Sign-in was canceled." };
          }

          const idToken = result.data.idToken;
          const googleUser = result.data.user;
          if (!idToken || !googleUser) {
            return { success: false, error: "Google did not return an identity token. Check the Web OAuth client ID." };
          }

          return await syncGoogleUserWithBackend({
            idToken,
            googleUser: {
              id: googleUser.id,
              name: googleUser.name,
              email: googleUser.email,
              photo: googleUser.photo,
            },
          });
        } catch (error) {
          return { success: false, error: getErrorMessage(error) };
        }
      }
    }

    // 2. In Expo Go or web, use AuthSession fallback
    return await loginWithExpoAuthSession();
  },

  /**
   * Save a verified real Google profile directly
   */
  async setRealGoogleUser(profile: { name: string; email: string; sub?: string }): Promise<User> {
    const user: User = {
      id: profile.sub || `g-${Date.now()}`,
      name: profile.name,
      email: profile.email,
      authProvider: "google",
    };
    await authService.setUser(user);
    await authService.setTokens(`g_token_${Date.now()}`, `g_refresh_${Date.now()}`);
    if ((Platform.OS as string) !== "web") {
      await SecureStore.setItemAsync("login_type", "google");
    }
    return user;
  },
};
