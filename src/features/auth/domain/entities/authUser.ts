export type AuthUser = {
  id: string;
  full_name: string;
  phone_number: string;
  role?: number;
  password_set?: boolean;
  /** Phone-only login: server limits the token to cart, checkout and orders since login. */
  guest?: boolean;
  can_set_password?: boolean;
};

export type AuthSession = {
  token: string;
  user: AuthUser;
  needs_password?: boolean;
};
