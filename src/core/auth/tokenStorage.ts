const TOKEN_KEY = "firestore_customer_token";
const USER_KEY = "firestore_customer_user";

export type SessionUser = {
  id: string;
  full_name: string;
  phone_number: string;
  role?: number;
  password_set?: boolean;
  guest?: boolean;
  can_set_password?: boolean;
};

export const tokenStorage = {
  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },
  setToken(token: string) {
    localStorage.setItem(TOKEN_KEY, token);
  },
  clearToken() {
    localStorage.removeItem(TOKEN_KEY);
  },
  getUser(): SessionUser | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as SessionUser;
    } catch {
      return null;
    }
  },
  setUser(user: SessionUser) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  clearUser() {
    localStorage.removeItem(USER_KEY);
  },
  clear() {
    this.clearToken();
    this.clearUser();
  },
};
