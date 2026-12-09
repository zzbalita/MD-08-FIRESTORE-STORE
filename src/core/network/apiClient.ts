import axios, { type AxiosInstance } from "axios";
import { APP_CONFIG } from "../config/appConfig";
import { tokenStorage } from "../auth/tokenStorage";

function normalizeApiError(err: unknown): Error {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string } | undefined;
    if (data?.message) return new Error(data.message);
  }
  if (err instanceof Error) return err;
  return new Error("Yêu cầu thất bại");
}

export class ApiClient {
  readonly http: AxiosInstance;

  constructor(baseURL = APP_CONFIG.apiUrl) {
    this.http = axios.create({
      baseURL,
      timeout: 20000,
      headers: {
        "Content-Type": "application/json",
        // Free ngrok shows an interstitial unless this header is set.
        "ngrok-skip-browser-warning": "true",
      },
    });

    this.http.interceptors.request.use((config) => {
      const token = tokenStorage.getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  }

  async getJson<T>(path: string, params?: Record<string, unknown>): Promise<T> {
    const { data } = await this.http.get<T>(path, { params });
    return data;
  }

  async postJson<T>(path: string, body?: unknown): Promise<T> {
    try {
      const { data } = await this.http.post<T>(path, body);
      return data;
    } catch (err) {
      throw normalizeApiError(err);
    }
  }

  async putJson<T>(path: string, body?: unknown): Promise<T> {
    const { data } = await this.http.put<T>(path, body);
    return data;
  }

  async deleteJson<T>(path: string): Promise<T> {
    const { data } = await this.http.delete<T>(path);
    return data;
  }
}

export const apiClient = new ApiClient();
