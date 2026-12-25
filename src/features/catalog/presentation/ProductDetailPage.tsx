import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { catalogRepository } from "../data/catalogRepositoryImpl";
import type { Product } from "../domain/entities/product";
import { cartRepository } from "../../cart/data/cartRepositoryImpl";
import { useAuth } from "../../../app/providers/AuthProvider";
import { formatVnd } from "../../../shared/lib/format";
import "./ProductDetailPage.css";

export function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [pkg, setPkg] = useState("");
  const [qty, setQty] = useState(1);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    catalogRepository.getProduct(id).then((p) => {
      setProduct(p);
      setPkg(p.variations[0]?.package ?? "");
    });
  }, [id]);

  const stock = useMemo(() => {
    if (!product) return 0;
    const v = product.variations.find((x) => x.package === pkg);
    return v?.quantity ?? product.quantity;
  }, [product, pkg]);

  const packPrice = product?.variations.find(v => v.package === pkg)?.price;

  async function onAdd(e: FormEvent) {
    e.preventDefault();
    if (!product) return;
    if (!isAuthenticated) {
      navigate("/login", { state: { from: `/products/${product.id}` } });
      return;
    }
    if (!pkg) {
      setMessage("Chọn khối lượng.");
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      await cartRepository.addItem({
        product_id: product.id,
        name: product.name,
        image: product.image,
        package: pkg,
        quantity: qty,
        price: packPrice ?? product.price,
      });
      setMessage("Đã thêm vào giỏ.");
    } catch {
      setMessage("Không thêm được. Thử lại.");
    } finally {
      setBusy(false);
    }
  }

  if (!product) {
    return <p className="detail__muted">Đang tải…</p>;
  }

  return (
    <div className="detail">
      <Link to="/" className="detail__back">
        ← Thực đơn
      </Link>
      <div className="detail__grid">
        <div className="detail__media">
          {product.image ? (
            <img src={product.image} alt={product.name} />
          ) : (
            <div className="detail__placeholder" />
          )}
        </div>
        <div className="detail__info">
          <p className="detail__meta">
            {[product.category, product.origin].filter(Boolean).join(" · ")}
          </p>
          <h1>{product.name}</h1>
          <p className="detail__price">{formatVnd(product.price)}/kg</p>
          <p className="detail__status">{product.status}</p>

          {product.description.length > 0 && (
            <dl className="detail__desc">
              {product.description.map((d) => (
                <div key={d.field}>
                  <dt>{d.field}</dt>
                  <dd>{d.value}</dd>
                </div>
              ))}
            </dl>
          )}

          <form className="detail__form" onSubmit={onAdd}>
            <label>
              Khối lượng
              <select value={pkg} onChange={(e) => setPkg(e.target.value)}>
                {product.variations.map((v) => (
                  <option key={v.package} value={v.package}>
                    {v.package} — còn {v.quantity}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Số lượng
              <input
                type="number"
                min={1}
                max={Math.max(stock, 1)}
                value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
              />
            </label>
            {packPrice != null && <p aria-live="polite">
              {qty} × {pkg} · <strong>{formatVnd(packPrice * qty)}</strong>
            </p>}
            <button type="submit" disabled={busy || stock <= 0}>
              {stock <= 0 ? "Hết hàng" : busy ? "Đang thêm…" : "Thêm vào giỏ"}
            </button>
          </form>
          {message && <p className="detail__msg">{message}</p>}
        </div>
      </div>
    </div>
  );
}
