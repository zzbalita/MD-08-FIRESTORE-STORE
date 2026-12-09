import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ordersRepository } from "../data/ordersRepositoryImpl";
import type { Order } from "../domain/entities/order";
import { useAuth } from "../../../app/providers/AuthProvider";
import { formatVnd } from "../../../shared/lib/format";
import "./OrdersPage.css";

export function OrdersPage() {
  const { isAuthenticated } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (!isAuthenticated) return;
    ordersRepository.listMyOrders().then(setOrders);
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="orders">
        <p>
          <Link to="/login">Đăng nhập</Link> để xem đơn hàng.
        </p>
      </div>
    );
  }

  return (
    <div className="orders">
      <h1>Đơn hàng của tôi</h1>
      {orders.length === 0 && <p>Chưa có đơn.</p>}
      <ul>
        {orders.map((o) => (
          <li key={o.id}>
            <Link to={`/orders/${o.id}`}>
              <strong>#{o.id.slice(0, 8)}</strong>
              <span>{o.status}</span>
              <span>{formatVnd(o.total_amount)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
