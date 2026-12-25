import { useEffect, useState } from "react";
import { catalogRepository } from "../data/catalogRepositoryImpl";
import type { Category, Product } from "../domain/entities/product";
import { ProductCard } from "./ProductCard";
import "./HomePage.css";

export function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [category, setCategory] = useState<string>("");
  const [retry, setRetry] = useState(0);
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
        if (alive) setError("Không tải được sản phẩm.");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [category, retry]);

  return (
    <div className="home">
      <header className="home__heading">
        <div>
          <h1>Thịt heo tươi</h1>
          <p>Chọn phần thịt, xem giá theo ký và đặt lượng bạn cần.</p>
        </div>
        <img src="/pork-cuts.svg" width="242" height="136" alt="" />
      </header>

      <section aria-label="Sản phẩm">
        <div className="home__filters" role="group" aria-label="Danh mục">
          <button
            type="button"
            aria-pressed={!category}
            onClick={() => setCategory("")}
          >
            Tất cả
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={category === c.name}
              onClick={() => setCategory(c.name)}
            >
              {c.name}
            </button>
          ))}
        </div>

        {loading && <p role="status">Đang tải…</p>}
        {error && (
          <p role="alert">
            {error}{" "}
            <button type="button" onClick={() => setRetry((n) => n + 1)}>
              Thử lại
            </button>
          </p>
        )}
        {!loading && !error && products.length === 0 && (
          <p role="status">Hiện chưa có sản phẩm trong mục này.</p>
        )}

        <div className="home__grid">
          {!loading && !error && products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
