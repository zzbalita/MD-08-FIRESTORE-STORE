import { Link, NavLink } from "react-router-dom";
import { APP_CONFIG } from "../../core/config/appConfig";
import { useAuth } from "../../app/providers/AuthProvider";
import NotificationBell from "./NotificationBell";
import OrderAlerts from "./OrderAlerts";
import "./StoreShell.css";

export function StoreShell({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, needsPassword, logout } = useAuth();

  return (
    <div className="shell">
      {user && <OrderAlerts key={user.id} userId={user.id} />}
      <header className="shell__header">
        <Link to="/" className="shell__brand">
          {APP_CONFIG.storeName}
        </Link>
        <NotificationBell key={(user?.id || "visitor") + String(user?.password_set)} />
        <nav className="shell__nav">
          <NavLink to="/">Cửa hàng</NavLink>
          <NavLink to="/cart">Giỏ hàng</NavLink>
          <NavLink to="/orders">Đơn hàng</NavLink>
          {isAuthenticated ? (
            <>
              {needsPassword && (
                <NavLink to="/set-password" className="shell__cta">
                  Đặt mật khẩu
                </NavLink>
              )}
              <button type="button" className="shell__ghost" onClick={logout}>
                {user?.full_name?.split(" ").slice(-1)[0] || "Tài khoản"} · Thoát
              </button>
            </>
          ) : (
            <NavLink to="/scan" className="shell__cta">
              Quét QR
            </NavLink>
          )}
        </nav>
      </header>
      <main className="shell__main">{children}</main>
      <footer className="shell__footer">
        <p>{APP_CONFIG.storeName}</p>
        <p>{APP_CONFIG.tagline}</p>
      </footer>
    </div>
  );
}
