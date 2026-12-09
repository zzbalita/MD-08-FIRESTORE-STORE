import { useEffect, useState } from "react";
import { catalogRepository } from "../data/catalogRepositoryImpl";
import type { Category, Product } from "../domain/entities/product";
import { APP_CONFIG } from "../../../core/config/appConfig";
import { ProductCard } from "./ProductCard";
import "./HomePage.css";

export function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [category, setCategory] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const [cats, list] = await Promise.all([
          catalogRepository.listCategories(),
          catalogRepository.listProducts(
            category ? { category } : undefined
          ),
        ]);
        if (!alive) return;
        setCategories(cats.filter((c) => c.status !== "Ẩn"));
        setProducts(list);
      } catch {
        if (alive) setError("Không tải được sản phẩm. Kiểm tra server API.");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [category]);

  return (
    <div className="home">
      <section className="home__hero">
        <div className="home__hero-copy">
          <p className="home__eyebrow">Cửa hàng thịt heo</p>
          <h1>{APP_CONFIG.storeName}</h1>
          <p className="home__lead">{APP_CONFIG.tagline}</p>
          <a className="home__scroll" href="#menu">
            Xem thực đơn hôm nay
          </a>
        </div>
        <div className="home__hero-visual" aria-hidden>
          <div className="home__hero-panel" />
        </div>
      </section>

      <section id="menu" className="home__menu">
        <div className="home__menu-head">
          <h2>Thực đơn</h2>
          <div className="home__filters">
            <button
              type="button"
              className={!category ? "is-active" : ""}
              onClick={() => setCategory("")}
            >
              Tất cả
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                className={category === c.name ? "is-active" : ""}
                onClick={() => setCategory(c.name)}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {loading && <p className="home__muted">Đang tải…</p>}
        {error && <p className="home__error">{error}</p>}
        {!loading && !error && products.length === 0 && (
          <p className="home__muted">Chưa có sản phẩm. Thêm từ admin hoặc API.</p>
        )}

        <div className="home__grid">
          {products.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </section>
    </div>
  );
}
