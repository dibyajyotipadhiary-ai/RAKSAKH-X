/**
 * authService.ts — Production-grade authentication service for RAKSHAK-X.
 * Connects securely to backend FastAPI /auth endpoints, managing JWT tokens and sessions.
 */
import { apiClient } from "./apiClient";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  organisation?: string | null;
  state?: string | null;
  district?: string | null;
  phone?: string | null;
  avatar_url?: string | null;
}

export interface AuthResponseData {
  success: boolean;
  access_token: string;
  token_type: string;
  user: UserProfile;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role?: string;
  organisation?: string;
  state?: string;
  district?: string;
  phone?: string;
}

export const authService = {
  async register(payload: RegisterPayload): Promise<AuthResponseData> {
    const response = await apiClient.post<AuthResponseData>("/auth/register", payload);
    const data = response.data;
    if (data.access_token) {
      localStorage.setItem("ihi_access_token", data.access_token);
      localStorage.setItem("ihi_user_profile", JSON.stringify(data.user));
    }
    return data;
  },

  async login(payload: LoginPayload): Promise<AuthResponseData> {
    const response = await apiClient.post<AuthResponseData>("/auth/login", payload);
    const data = response.data;
    if (data.access_token) {
      localStorage.setItem("ihi_access_token", data.access_token);
      localStorage.setItem("ihi_user_profile", JSON.stringify(data.user));
    }
    return data;
  },

  async getCurrentUser(): Promise<UserProfile | null> {
    const token = localStorage.getItem("ihi_access_token");
    if (!token) return null;

    try {
      const response = await apiClient.get<UserProfile>("/auth/me");
      const user = response.data;
      localStorage.setItem("ihi_user_profile", JSON.stringify(user));
      return user;
    } catch {
      return null;
    }
  },

  logout(): void {
    localStorage.removeItem("ihi_access_token");
    localStorage.removeItem("ihi_user_profile");
    try {
      apiClient.post("/auth/logout").catch(() => {});
    } catch {}
  },

  getStoredUser(): UserProfile | null {
    try {
      const raw = localStorage.getItem("ihi_user_profile");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem("ihi_access_token");
  },
};
