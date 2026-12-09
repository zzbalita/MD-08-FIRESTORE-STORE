import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { cartRepository } from "../../cart/data/cartRepositoryImpl";
import type { CartItem } from "../../cart/domain/entities/cart";
import { ordersRepository } from "../data/ordersRepositoryImpl";
import { useAuth } from "../../../app/providers/AuthProvider";
import { APP_CONFIG } from "../../../core/config/appConfig";
import { formatVnd } from "../../../shared/lib/format";
import "./CheckoutPage.css";

export function CheckoutPage() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<CartItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    full_name: user?.full_name ?? "",
    phone_number: user?.phone_number ?? "",
    street: "",
  });

  useEffect(() => {
    if (!isAuthenticated) return;
    cartRepository.getCart().then((c) => {
      setItems("items" in c ? c.items : []);
    });
  }, [isAuthenticated]);

  const subtotal = useMemo(
    () => items.reduce((s, i) => s + i.price * i.quantity, 0),
    [items]
  );
  const shipping = APP_CONFIG.shippingFeeDefault;
  const total = subtotal + shipping;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const order = await ordersRepository.createCashOrder({
        items: items.map((i) => ({
          product_id: i.product_id,
          name: i.name,
          image: i.image,
          package: i.package,
          quantity: i.quantity,
          price: i.price,
        })),
        address: {
          full_name: form.full_name,
          phone_number: form.phone_number,
          street: form.street,
          province: "",
          district: "",
          ward: "",
        },
        shipping_fee: shipping,
        total_amount: total,
      });
      navigate(`/orders/${order.id}`, { replace: true });
    } catch {
      setError("Đặt hàng thất bại. Kiểm tra địa chỉ và đăng nhập.");
    } finally {
      setBusy(false);
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="checkout">
        <p>
          <Link to="/scan">Đăng nhập</Link> để thanh toán.
        </p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="checkout">
        <p>
          Giỏ trống. <Link to="/">Quay lại cửa hàng</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="checkout">
      <h1>Thanh toán COD</h1>
      <form className="checkout__form" onSubmit={onSubmit}>
        <label>
          Họ tên
          <input
            required
            value={form.full_name}
            onChange={(e) =>
              setForm((f) => ({ ...f, full_name: e.target.value }))
            }
          />
        </label>
        <label>
          Số điện thoại
          <input
            required
            value={form.phone_number}
            onChange={(e) =>
              setForm((f) => ({ ...f, phone_number: e.target.value }))
            }
            inputMode="tel"
          />
        </label>
        <label>
          Địa chỉ
          <input
            required
            value={form.street}
            onChange={(e) => setForm((f) => ({ ...f, street: e.target.value }))}
            placeholder="Số nhà, đường, khu vực…"
          />
        </label>
        <div className="checkout__summary">
          <p>Tạm tính: {formatVnd(subtotal)}</p>
          <p>Ship: {formatVnd(shipping)}</p>
          <p>
            <strong>Tổng: {formatVnd(total)}</strong>
          </p>
        </div>
        {error && <p className="checkout__error">{error}</p>}
        <button type="submit" disabled={busy}>
          {busy ? "Đang đặt…" : "Đặt hàng"}
        </button>
      </form>
    </div>
  );
}
