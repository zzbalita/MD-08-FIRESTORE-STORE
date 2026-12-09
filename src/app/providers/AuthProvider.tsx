import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { tokenStorage, type SessionUser } from "../../core/auth/tokenStorage";
import { authRepository } from "../../features/auth/data/authRepositoryImpl";

type AuthContextValue = {
  user: SessionUser | null;
  isAuthenticated: boolean;
  needsPassword: boolean;
  login: (phone: string, password: string) => Promise<void>;
  qrLogin: (input: {
    phone: string;
    password?: string;
    name?: string;
  }) => Promise<{ needsPassword: boolean }>;
  setPassword: (newPassword: string) => Promise<void>;
  register: (full_name: string, phone: string, password: string) => Promise<{
    phone_number: string;
    otp?: string;
  }>;
  verifyOtp: (input: {
    phone: string;
    otp: string;
    full_name: string;
    password: string;
  }) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(() =>
    tokenStorage.getUser()
  );

  const login = useCallback(async (phone: string, password: string) => {
    const session = await authRepository.login({ phone, password });
    setUser(session.user);
  }, []);

  const qrLogin = useCallback(
    async (input: { phone: string; password?: string; name?: string }) => {
      const session = await authRepository.qrLogin(input);
      setUser(session.user);
      return { needsPassword: Boolean(session.needs_password) };
    },
    []
  );

  const setPassword = useCallback(async (newPassword: string) => {
    const session = await authRepository.setPassword(newPassword);
    setUser(session.user);
  }, []);

  const register = useCallback(
    async (full_name: string, phone: string, password: string) => {
      const res = await authRepository.register({ full_name, phone, password });
      return { phone_number: res.phone_number, otp: res.otp };
    },
    []
  );

  const verifyOtp = useCallback(
    async (input: {
      phone: string;
      otp: string;
      full_name: string;
      password: string;
    }) => {
      const session = await authRepository.verifyOtp(input);
      setUser(session.user);
    },
    []
  );

  const logout = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user && tokenStorage.getToken()),
      needsPassword: Boolean(user?.can_set_password),
      login,
      qrLogin,
      setPassword,
      register,
      verifyOtp,
      logout,
    }),
    [user, login, qrLogin, setPassword, register, verifyOtp, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
