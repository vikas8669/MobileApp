import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { API_ENDPOINTS } from "@/config/api.config";
import { authService, User } from "@/services/auth.service";
import { apiClient } from "@/utils/apiClient";

const WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

/**
 * Safely require @react-native-google-signin/google-signin without crashing at app load time
 */
function getGoogleSigninModule() {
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

export const googleAuthService = {
  async promptGoogleLogin(): Promise<{ success: boolean; user?: User; error?: string }> {
    if ((Platform.OS as string) === "web") {
      return { success: false, error: "Google sign-in is currently available in the Android app only." };
    }
    if (!WEB_CLIENT_ID) {
      return { success: false, error: "Google sign-in is not configured. Set EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID." };
    }

    const GoogleSignin = getGoogleSigninModule();
    if (!GoogleSignin) {
      return {
        success: false,
        error: "Google Sign-In module is not loaded in this binary. Please build the native app via npx expo run:android.",
      };
    }

    try {
      GoogleSignin.configure({ webClientId: WEB_CLIENT_ID });
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const result = await GoogleSignin.signIn();
      if (result.type === "cancelled") {
        return { success: false, error: "Sign-in was canceled." };
      }

      const idToken = result.data.idToken;
      const googleUser = result.data.user;
      if (!idToken) {
        return { success: false, error: "Google did not return an identity token. Check the Web OAuth client ID." };
      }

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

      // Fallback: use profile directly returned by Google Play Services if backend is completely offline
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
    } catch (error) {
      return { success: false, error: getErrorMessage(error) };
    }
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
