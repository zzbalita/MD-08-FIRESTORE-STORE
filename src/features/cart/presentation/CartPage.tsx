import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { cartRepository } from "../data/cartRepositoryImpl";
import type { Cart, CartItem } from "../domain/entities/cart";
import { useAuth } from "../../../app/providers/AuthProvider";
import { formatVnd } from "../../../shared/lib/format";
import "./CartPage.css";

export function CartPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [cart, setCart] = useState<Cart | { items: CartItem[] }>({ items: [] });
  const [loading, setLoading] = useState(true);

  async function reload() {
    setLoading(true);
    try {
      const data = await cartRepository.getCart();
      setCart(data as Cart);
    } catch {
      setCart({ items: [] });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    reload();
  }, [isAuthenticated]);

  const total = useMemo(
    () =>
      ("items" in cart ? cart.items : []).reduce(
        (s, i) => s + i.price * i.quantity,
        0
      ),
    [cart]
  );

  if (!isAuthenticated) {
    return (
      <div className="cart">
        <h1>Giỏ hàng</h1>
        <p>Đăng nhập để xem giỏ hàng.</p>
        <Link to="/login">Đăng nhập</Link>
      </div>
    );
  }

  const items = "items" in cart ? cart.items : [];

  return (
    <div className="cart">
      <h1>Giỏ hàng</h1>
      {loading && <p>Đang tải…</p>}
      {!loading && items.length === 0 && <p>Giỏ trống.</p>}
      <ul className="cart__list">
        {items.map((item) => (
          <li key={item.id} className="cart__row">
            <div>
              <strong>{item.name}</strong>
              <p>
                {item.package} · {formatVnd(item.price)}
              </p>
            </div>
            <div className="cart__actions">
              <input
                type="number"
                min={1}
                value={item.quantity}
                onChange={async (e) => {
                  await cartRepository.updateItem(
                    item.id,
                    Number(e.target.value)
                  );
                  reload();
                }}
              />
              <button
                type="button"
                onClick={async () => {
                  await cartRepository.removeItem(item.id);
                  reload();
                }}
              >
                Xóa
              </button>
            </div>
          </li>
        ))}
      </ul>
      {items.length > 0 && (
        <div className="cart__footer">
          <p>
            Tạm tính: <strong>{formatVnd(total)}</strong>
          </p>
          <button type="button" onClick={() => navigate("/checkout")}>
            Thanh toán COD
          </button>
        </div>
      )}
    </div>
  );
}
