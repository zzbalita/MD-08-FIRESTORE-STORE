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
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState<string | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    full_name: user?.full_name ?? "",
    phone_number: user?.phone_number ?? "",
    street: "",
    ward: "",
    district: "",
    province: "",
  });

  function handleUseCurrentLocation() {
    if (!navigator.geolocation) {
      setLocError("Trình duyệt không hỗ trợ định vị GPS.");
      return;
    }
    setLocating(true);
    setLocError(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setCoords({ lat, lng });

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=vi`
          );
          if (!res.ok) throw new Error("reverse-geocode-failed");
          const data = await res.json();
          const addr = data?.address || {};
          const houseRoad = [addr.house_number, addr.road].filter(Boolean).join(" ");
          const ward = addr.suburb || addr.quarter || addr.village || addr.neighbourhood || "";
          const district = addr.city_district || addr.county || addr.district || addr.town || "";
          const province = addr.city || addr.state || "";
          const streetLine =
            houseRoad ||
            data?.display_name ||
            `${lat.toFixed(6)}, ${lng.toFixed(6)}`;

          setForm((f) => ({
            ...f,
            street: [streetLine, ward, district, province].filter(Boolean).join(", "),
            ward,
            district,
            province,
          }));
        } catch {
          setForm((f) => ({
            ...f,
            street: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
          }));
          setLocError("Đã lấy tọa độ GPS. Bạn có thể bổ sung số nhà/tên đường nếu cần.");
        } finally {
          setLocating(false);
        }
      },
      (err) => {
        setLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setLocError("Bạn đã từ chối quyền vị trí. Vui lòng bật vị trí trong trình duyệt.");
        } else if (err.code === err.TIMEOUT) {
          setLocError("Lấy vị trí quá thời gian. Vui lòng thử lại.");
        } else {
          setLocError("Không thể xác định vị trí hiện tại.");
        }
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
    );
  }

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
          street: coords
            ? `${form.street} (Google Maps: https://maps.google.com/?q=${coords.lat.toFixed(6)},${coords.lng.toFixed(6)})`
            : form.street,
          province: form.province,
          district: form.district,
          ward: form.ward,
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
        <div className="checkout__address-group">
          <div className="checkout__address-head">
            <label htmlFor="checkout-street">Địa chỉ</label>
            <button
              type="button"
              className="checkout__loc-btn"
              onClick={handleUseCurrentLocation}
              disabled={locating}
            >
              {locating ? "Đang lấy vị trí…" : "📍 Lấy vị trí hiện tại"}
            </button>
          </div>
          <input
            id="checkout-street"
            required
            value={form.street}
            onChange={(e) => setForm((f) => ({ ...f, street: e.target.value }))}
            placeholder="Số nhà, đường, khu vực…"
          />
          {coords && (
            <a
              className="checkout__maps-link"
              href={`https://www.google.com/maps?q=${coords.lat},${coords.lng}`}
              target="_blank"
              rel="noreferrer"
            >
              Mở vị trí trên Google Maps ↗
            </a>
          )}
          {locError && <p className="checkout__loc-note">{locError}</p>}
        </div>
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
