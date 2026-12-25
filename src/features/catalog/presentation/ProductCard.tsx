import { Link } from "react-router-dom";
import type { Product } from "../domain/entities/product";
import { formatVnd } from "../../../shared/lib/format";
import "./ProductCard.css";

type Props = {
  product: Product;
};

export function ProductCard({ product }: Props) {
  return (
    <article className="product-card">
      <Link to={`/products/${product.id}`} className="product-card__link">
        <div className="product-card__media">
          {product.image ? (
            <img src={product.image} alt={product.name} loading="lazy" />
          ) : (
            <div className="product-card__placeholder" aria-hidden />
          )}
        </div>
        <div className="product-card__body">
          <p className="product-card__meta">
            {[product.category, product.origin].filter(Boolean).join(" · ")}
          </p>
          <h3>{product.name}</h3>
          <p className="product-card__price">{formatVnd(product.price)} <span>/ kg</span></p>
          <p className="product-card__status">{product.status}</p>
        </div>
      </Link>
    </article>
  );
}
