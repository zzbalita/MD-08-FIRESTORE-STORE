import type { AuthSession } from "../entities/authUser";

export interface AuthRepository {
  register(input: {
    full_name: string;
    phone: string;
    password: string;
  }): Promise<{ phone_number: string; otp?: string; message: string }>;
  verifyOtp(input: {
    phone: string;
    otp: string;
    full_name: string;
    password: string;
  }): Promise<AuthSession>;
  login(input: { phone: string; password: string }): Promise<AuthSession>;
  qrLogin(input: {
    phone: string;
    password?: string;
    name?: string;
  }): Promise<AuthSession>;
  setPassword(newPassword: string): Promise<AuthSession>;
}
