import axios, { type AxiosInstance, type AxiosRequestConfig, type AxiosResponse } from "axios";
import { env } from "@/lib/env";
import type { ApiResponse } from "@/types";

// ─────────────────────────────────────────────────────────────────────────────
// API Error class
// ─────────────────────────────────────────────────────────────────────────────

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: Record<string, string[]>;

  constructor(
    message: string,
    status: number,
    code: string,
    details?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Axios instance factory
// ─────────────────────────────────────────────────────────────────────────────

function createAxiosInstance(): AxiosInstance {
  const instance = axios.create({
    baseURL: env.apiBaseUrl,
    timeout: 15_000,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  });

  // ── Request interceptor: attach auth token ──────────────────────────────
  instance.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem("ihi_access_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error),
  );

  // ── Response interceptor: normalise errors ──────────────────────────────
  instance.interceptors.response.use(
    (response: AxiosResponse) => response,
    (error) => {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status ?? 0;
        const data = error.response?.data as {
          error?: string;
          code?: string;
          details?: Record<string, string[]>;
        } | undefined;

        if (status === 401) {
          // Clear stored auth state on unauthorised
          localStorage.removeItem("ihi_access_token");
        }

        throw new ApiError(
          data?.error ?? error.message,
          status,
          data?.code ?? "UNKNOWN_ERROR",
          data?.details,
        );
      }
      throw error;
    },
  );

  return instance;
}

export const apiClient: AxiosInstance = createAxiosInstance();

// ─────────────────────────────────────────────────────────────────────────────
// Typed HTTP helpers
// ─────────────────────────────────────────────────────────────────────────────

export async function get<T>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<T> {
  const response = await apiClient.get<ApiResponse<T>>(url, config);
  return response.data.data;
}

export async function post<T, D = unknown>(
  url: string,
  data?: D,
  config?: AxiosRequestConfig,
): Promise<T> {
  const response = await apiClient.post<ApiResponse<T>>(url, data, config);
  return response.data.data;
}

export async function put<T, D = unknown>(
  url: string,
  data?: D,
  config?: AxiosRequestConfig,
): Promise<T> {
  const response = await apiClient.put<ApiResponse<T>>(url, data, config);
  return response.data.data;
}

export async function patch<T, D = unknown>(
  url: string,
  data?: D,
  config?: AxiosRequestConfig,
): Promise<T> {
  const response = await apiClient.patch<ApiResponse<T>>(url, data, config);
  return response.data.data;
}

export async function del<T>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<T> {
  const response = await apiClient.delete<ApiResponse<T>>(url, config);
  return response.data.data;
}
