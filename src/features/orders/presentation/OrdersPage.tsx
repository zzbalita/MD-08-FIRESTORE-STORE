import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ordersRepository } from "../data/ordersRepositoryImpl";
import type { Order } from "../domain/entities/order";
import { useAuth } from "../../../app/providers/AuthProvider";
import { formatVnd } from "../../../shared/lib/format";
import "./OrdersPage.css";

const STATUS_LABELS: Record<string, string> = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  delivered: "Đã giao hàng",
  cancelled: "Đã hủy",
};

export function OrdersPage() {
  const { isAuthenticated, user, needsPassword } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const refresh = () => ordersRepository.listMyOrders().then(setOrders);
    refresh();
    window.addEventListener("order-alert-update", refresh);
    return () => window.removeEventListener("order-alert-update", refresh);
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="orders">
        <p className="orders__empty">
          <Link to="/login">Đăng nhập</Link> để xem đơn hàng.
        </p>
      </div>
    );
  }

  return (
    <div className="orders">
      <h1>Đơn hàng của tôi</h1>
      {user?.guest && (
        <p className="orders__guest-note" role="note">
          Bạn chỉ xem được đơn hàng trong lần đăng nhập này.{" "}
          {needsPassword ? (
            <><Link to="/set-password">Đặt mật khẩu ngay</Link> để xem lại lịch sử đơn hàng và thông báo sau khi đăng xuất.</>
          ) : (
            "Vui lòng liên hệ cửa hàng để đặt mật khẩu và xem lại lịch sử đơn hàng và thông báo."
          )}
        </p>
      )}
      {orders.length === 0 && <p className="orders__empty">Bạn chưa có đơn hàng nào.</p>}
      <ul className="orders__list">
        {orders.map((o) => (
          <li key={o.id}>
            <Link to={`/orders/${o.id}`} className="orders__card">
              <div className="orders__id">
                <strong>#{o.id.slice(-6).toUpperCase()}</strong>
              </div>
              <span className={`orders__status orders__status--${o.status}`}>
                {STATUS_LABELS[o.status] || o.status}
              </span>
              <span className="orders__total">{formatVnd(o.total_amount)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
