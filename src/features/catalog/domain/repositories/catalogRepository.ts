import type { Category, Product } from "../entities/product";

export interface CatalogRepository {
  listProducts(params?: {
    category?: string;
    featured?: boolean;
  }): Promise<Product[]>;
  getProduct(id: string): Promise<Product>;
  listCategories(): Promise<Category[]>;
  searchProducts(q: string): Promise<Product[]>;
}
