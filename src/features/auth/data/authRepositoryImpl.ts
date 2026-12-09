import { apiClient } from "../../../core/network/apiClient";
import { tokenStorage } from "../../../core/auth/tokenStorage";
import type { AuthSession } from "../domain/entities/authUser";
import type { AuthRepository } from "../domain/repositories/authRepository";

function toSession(data: Record<string, unknown>): AuthSession {
  const userRaw = (data.user ?? {}) as Record<string, unknown>;
  const id = String(userRaw.id ?? userRaw._id ?? "");
  const passwordSet =
    typeof userRaw.password_set === "boolean"
      ? userRaw.password_set
      : data.needs_password === true
        ? false
        : true;
  const needsPassword =
    typeof data.needs_password === "boolean"
      ? data.needs_password
      : !passwordSet;
  const session: AuthSession = {
    token: String(data.token ?? ""),
    user: {
      id,
      full_name: String(userRaw.full_name ?? ""),
      phone_number: String(userRaw.phone_number ?? ""),
      role: userRaw.role as number | undefined,
      password_set: passwordSet,
      guest: data.guest === true,
      can_set_password: needsPassword,
    },
    needs_password: needsPassword,
  };
  tokenStorage.setToken(session.token);
  tokenStorage.setUser(session.user);
  return session;
}

export class AuthRepositoryImpl implements AuthRepository {
  async register(input: {
    full_name: string;
    phone: string;
    password: string;
  }) {
    return apiClient.postJson<{
      phone_number: string;
      otp?: string;
      message: string;
    }>("/api/auth/register", input);
  }

  async verifyOtp(input: {
    phone: string;
    otp: string;
    full_name: string;
    password: string;
  }): Promise<AuthSession> {
    const data = await apiClient.postJson<Record<string, unknown>>(
      "/api/auth/verify-otp",
      input
    );
    return toSession(data);
  }

  async login(input: {
    phone: string;
    password: string;
  }): Promise<AuthSession> {
    const data = await apiClient.postJson<Record<string, unknown>>(
      "/api/auth/login",
      input
    );
    return toSession(data);
  }

  async qrLogin(input: {
    phone: string;
    password?: string;
    name?: string;
  }): Promise<AuthSession> {
    const data = await apiClient.postJson<Record<string, unknown>>(
      "/api/auth/qr-login",
      {
        phone: input.phone,
        ...(input.password ? { password: input.password } : {}),
        ...(input.name ? { name: input.name } : {}),
      }
    );
    return toSession(data);
  }

  async setPassword(newPassword: string): Promise<AuthSession> {
    const data = await apiClient.postJson<Record<string, unknown>>(
      "/api/user/set-password",
      { newPassword }
    );
    return toSession(data);
  }
}

export const authRepository = new AuthRepositoryImpl();
